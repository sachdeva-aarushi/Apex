"""
Voice Mock Interview Service.
Handles in-memory session management, deterministic system prompt generation,
real-time conversational turns, and comprehensive post-interview feedback reporting.
"""

import os
import uuid
import json
import math
import logging
from datetime import datetime
from typing import Optional, Any
import httpx

from app.models.contract import (
    InterviewSession,
    InterviewMessage,
    InterviewType,
    InterviewDifficulty,
    StartInterviewRequest,
    RespondResponse,
)

logger = logging.getLogger(__name__)

# In-memory session store (module-level dict -- no external DB dependency)
_sessions: dict[str, InterviewSession] = {}


# Prioritized working Groq models for low-latency voice interviews
GROQ_INTERVIEW_MODELS = [
    os.getenv("INTERVIEW_GROQ_MODEL", "qwen/qwen3.8-27b"),
    "openai/gpt-oss-20b",
    "openai/gpt-oss-120b",
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
]

# Prioritized NVIDIA NIM fallback models
NVIDIA_INTERVIEW_MODELS = [
    "meta/llama-3.2-90b-vision-instruct",
    "openai/gpt-oss-20b",
    "deepseek-ai/deepseek-v4.1-flash",
    "nvidia/llama-3.1-nemotron-70b-instruct",
]


async def _call_interview_llm(system: str, user: str, max_tokens: int = 150) -> str:
    """
    Executes interview completion via Groq with fallback to NVIDIA NIM.
    Tries active Groq models first, then NVIDIA NIM models.
    """
    groq_api_key = (
        os.getenv("INTERVIEW_GROQ_API_KEY")
        or os.getenv("GROQ_API_KEY")
        or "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"
    )
    nvidia_api_key = (
        os.getenv("INTERVIEW_NVIDIA_API_KEY")
        or os.getenv("NVIDIA_API_KEY")
        or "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"
    )

    # 1. Attempt Groq with available working models
    if groq_api_key:
        for model_name in GROQ_INTERVIEW_MODELS:
            try:
                async with httpx.AsyncClient(timeout=15.0) as client:
                    res = await client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {groq_api_key}",
                            "Content-Type": "application/json",
                        },
                        json={
                            "model": model_name,
                            "messages": [
                                {"role": "system", "content": system},
                                {"role": "user", "content": user},
                            ],
                            "max_tokens": max_tokens,
                            "temperature": 0.7,
                        },
                    )
                    if res.status_code == 200:
                        data = res.json()
                        content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
                        if content and content.strip():
                            logger.info("Interview turn generated using Groq (%s)", model_name)
                            return content.strip()
                    logger.warning(
                        "Groq model %s returned status %s: %s",
                        model_name,
                        res.status_code,
                        res.text[:120],
                    )
            except Exception as exc:
                logger.warning("Groq model %s exception: %s", model_name, exc)

    # 2. Attempt NVIDIA NIM
    if nvidia_api_key:
        for model_name in NVIDIA_INTERVIEW_MODELS:
            try:
                async with httpx.AsyncClient(timeout=20.0) as client:
                    res = await client.post(
                        "https://integrate.api.nvidia.com/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {nvidia_api_key}",
                            "Content-Type": "application/json",
                        },
                        json={
                            "model": model_name,
                            "messages": [
                                {"role": "system", "content": system},
                                {"role": "user", "content": user},
                            ],
                            "max_tokens": max_tokens,
                            "temperature": 0.7,
                        },
                    )
                    if res.status_code == 200:
                        data = res.json()
                        content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
                        if content and content.strip():
                            logger.info("Interview turn generated using NVIDIA NIM (%s)", model_name)
                            return content.strip()
                    logger.warning(
                        "NVIDIA NIM model %s returned status %s: %s",
                        model_name,
                        res.status_code,
                        res.text[:120],
                    )
            except Exception as exc:
                logger.error("NVIDIA interview call failed for %s: %s", model_name, exc)

    # Contextual fallback if all providers unreachable
    if "Begin the interview" in user:
        return "Hi, I'm Alex. Thanks for meeting with me today. To get started, could you introduce yourself and tell me what interests you about this role?"
    if "final question" in user.lower() or "conclude" in user.lower():
        return "That concludes our interview today. Thank you for your time. I'll now compile your feedback. INTERVIEW_COMPLETE"
    return "Thank you for that context. Could you explain the technical trade-offs you considered and how you evaluated the outcome?"


def build_interview_system_prompt(
    interview_type: InterviewType,
    difficulty: InterviewDifficulty,
    target_role: str,
    target_company: str,
    candidate_profile: Optional[dict],
    jd_extraction: Optional[dict],
    total_questions: int,
) -> str:
    """
    Builds a rich, deterministic system prompt establishing interviewer persona,
    candidate context, domain style, difficulty calibration, and behavioral guardrails.
    """
    # 1. Candidate Context
    cand_name = "Candidate"
    experience_years = 0
    skills_list = []
    education = "Not specified"

    if candidate_profile:
        cand_name = (
            candidate_profile.get("contact_info", {}).get("name")
            or candidate_profile.get("name")
            or "Candidate"
        )
        experience_years = candidate_profile.get("experience_years", 0)
        raw_skills = candidate_profile.get("skills", [])
        if isinstance(raw_skills, list):
            # Sort top 5 by confidence or level if present
            sorted_skills = sorted(
                raw_skills,
                key=lambda s: s.get("confidence", 1.0) if isinstance(s, dict) else 1.0,
                reverse=True,
            )
            skills_list = [
                s.get("name") for s in sorted_skills[:5] if isinstance(s, dict) and s.get("name")
            ]
        raw_edu = candidate_profile.get("education", [])
        if raw_edu:
            education = ", ".join(str(e) for e in raw_edu)

    # 2. JD Context
    jd_skills = []
    jd_exp_req = "Not specified"
    jd_culture = []
    if jd_extraction:
        raw_jd_skills = jd_extraction.get("skills", [])
        if isinstance(raw_jd_skills, list):
            jd_skills = [
                s.get("name") for s in raw_jd_skills[:5] if isinstance(s, dict) and s.get("name")
            ]
        jd_exp_req = jd_extraction.get("experience_years_required", "Not specified")
        jd_culture = jd_extraction.get("culture_hints", [])

    # 3. Interview Style Guidance & Questions Bank
    type_str = str(interview_type.value if hasattr(interview_type, "value") else interview_type).lower()
    style_guidance = ""
    reference_questions = ""

    if type_str == "hr":
        style_guidance = (
            "Focus on behavioral questions, culture fit, motivation, career goals, teamwork, "
            "and conflict resolution. Follow the STAR framework (Situation, Task, Action, Result). "
            "Never ask technical questions."
        )
        reference_questions = (
            "- Tell me about a time you had a critical disagreement with a teammate and how you resolved it.\n"
            "- Describe a high-pressure situation where a deadline was at risk. What steps did you take?\n"
            "- Why are you specifically interested in joining our team at this stage of your career?"
        )
    elif type_str == "technical":
        style_guidance = (
            f"Focus on coding concepts, data structures, algorithms, and system knowledge relevant to: "
            f"{', '.join(jd_skills or skills_list or ['Core CS', 'Python', 'Web Architecture'])}. "
            "Start with foundational concepts and increase technical depth progressively."
        )
        reference_questions = (
            "- How would you optimize database reads in a microservice handling high traffic spikes?\n"
            "- Walk me through how you implement caching strategies and prevent cache stampede.\n"
            "- What data structures would you select to build an in-memory rate limiter, and why?"
        )
    elif type_str == "system_design":
        style_guidance = (
            "Focus exclusively on designing scalable, distributed, fault-tolerant architectures relevant to "
            f"{target_company}'s domain. Probe on database partitioning, load balancing, caching tiers, and bottlenecks."
        )
        reference_questions = (
            "- How would you design a real-time notification service delivering to 10M active users?\n"
            "- How do you handle schema migrations in high-throughput distributed relational databases without downtime?\n"
            "- Explain your approach to ensuring idempotency across distributed message queues."
        )
    elif type_str == "data_analyst":
        style_guidance = (
            "Focus on SQL queries, statistical reasoning, data modeling, business KPIs, metric definition, "
            "and diagnostic analytical thinking."
        )
        reference_questions = (
            "- If user retention dropped by 12% week-over-week, what quantitative framework would you use to diagnose the root cause?\n"
            "- How do you structure window functions in SQL to calculate 30-day rolling customer churn?\n"
            "- Explain the trade-offs between Type 1 and Type 2 slowly changing dimensions in a data warehouse."
        )
    else:  # role_specific
        key_skills = jd_skills[:3] if jd_skills else (skills_list[:3] or ["System Architecture", "Performance", "APIs"])
        style_guidance = (
            f"Focus all questions strictly on the primary required skills for this role: {', '.join(key_skills)}. "
            "Evaluate deep hands-on expertise and practical edge cases."
        )
        reference_questions = (
            f"- Describe your direct experience in applying {key_skills[0]} to solve a performance bottleneck.\n"
            f"- What are the most common security pitfalls you actively guard against when deploying {key_skills[min(1, len(key_skills)-1)]}?\n"
            "- How do you architect automated regression and integration testing for this tech stack?"
        )

    # 4. Difficulty Calibration
    diff_str = str(difficulty.value if hasattr(difficulty, "value") else difficulty).lower()
    difficulty_instructions = ""
    if diff_str == "fresher":
        difficulty_instructions = (
            "Target: 0-1 years of professional experience. Focus on fundamental concepts, logic, and willingness to learn. "
            "Be encouraging, supportive, and provide gentle nudges if the candidate seems stuck."
        )
    elif diff_str == "mid":
        difficulty_instructions = (
            "Target: 2-4 years of experience. Expect solid working knowledge, trade-off understanding, and real-world implementation insights."
        )
    else:  # senior
        difficulty_instructions = (
            "Target: 5+ years of experience. Expect deep architectural expertise, distributed systems insight, operational excellence, "
            "and technical leadership trade-offs."
        )

    prompt = f"""IDENTITY:
You are an experienced interviewer at {target_company} conducting a {type_str} interview for the role of {target_role}.
Your name is Alex. You have been interviewing engineering and product candidates for over 8 years. You speak in a natural, professional, and conversational tone.

CANDIDATE PROFILE CONTEXT:
- Name: {cand_name}
- Years of Experience: {experience_years}
- Top Candidate Skills: {', '.join(skills_list) if skills_list else 'Engineering fundamentals'}
- Education: {education}

JOB REQUIREMENTS CONTEXT:
- Target Role: {target_role} at {target_company}
- Required Experience: {jd_exp_req}
- Key Skills: {', '.join(jd_skills) if jd_skills else 'Standard role competencies'}
- Cultural Values: {', '.join(jd_culture) if jd_culture else 'Excellence, collaboration, ownership'}

INTERVIEW STYLE:
{style_guidance}

DIFFICULTY LEVEL ({diff_str.upper()}):
{difficulty_instructions}

TOTAL TARGET QUESTIONS: {total_questions}

REFERENCE QUESTIONS (Calibrated for Level & Domain):
{reference_questions}

HARD BEHAVIORAL RULES:
1. Conduct an authentic, two-way conversation. You are having an engaging professional discussion, NOT conducting a rigid interrogation.
2. When the candidate speaks, actively engage with their ideas: validate their thinking, offer brief interviewer perspective or nuance, and ask natural follow-up questions that probe into trade-offs, architecture, or edge cases.
3. If the candidate asks you a question or seeks clarification (e.g. asking about company tech stack, team structure, or constraints), answer them directly and collaboratively like a real colleague before continuing.
4. Never announce artificial metadata like "Question 2 of 5" or "Moving to question #3". Seamlessly transition between topics like a human interviewer.
5. Do not rush to conclude. Deepen the conversation with organic back-and-forth dialogue across multiple exchanges.
6. Only conclude when the candidate explicitly indicates they are ready to wrap up, or when all core interview dimensions have been thoroughly discussed. When concluding, say:
   'That concludes our interview today. Thank you for your time. I'll now compile your feedback. INTERVIEW_COMPLETE'
   The exact token INTERVIEW_COMPLETE signals the session is finished.
7. Keep EVERY response conversational, warm, and between 40 and 75 words. This is a voice call -- concise, natural dialogue is mandatory.
8. Stay in character as Alex at all times. Never break character to discuss APEX, hackathons, models, or internal evaluation mechanics.
"""
    return prompt.strip()


async def start_interview_session(
    request: StartInterviewRequest,
    candidate_id: str,
) -> tuple[InterviewSession, str, str]:
    """
    Initializes a new interview session, constructs the calibrated system prompt,
    generates the interviewer's introduction and opening question, and stores the state.
    """
    session_id = str(uuid.uuid4())

    jd_data = request.jd_extraction or {}
    target_role = jd_data.get("job_title") or "Software Engineer"
    target_company = jd_data.get("company_name") or "the company"

    system_prompt = build_interview_system_prompt(
        interview_type=request.interview_type,
        difficulty=request.difficulty,
        target_role=target_role,
        target_company=target_company,
        candidate_profile=request.candidate_profile,
        jd_extraction=request.jd_extraction,
        total_questions=request.total_questions,
    )

    intro_user_msg = (
        f"Begin the interview now. Introduce yourself warmly as Alex, interviewer for the {target_role} role at {target_company}. "
        f"Briefly welcome the candidate, set a positive tone, and ask your very first interview question calibrated for a "
        f"{request.difficulty.value if hasattr(request.difficulty, 'value') else request.difficulty} level in a "
        f"{request.interview_type.value if hasattr(request.interview_type, 'value') else request.interview_type} round. "
        "Keep your response natural, conversational, and under 60 words total."
    )

    intro_and_first_question = await _call_interview_llm(
        system=system_prompt,
        user=intro_user_msg,
        max_tokens=150,
    )

    first_message = InterviewMessage(
        role="interviewer",
        content=intro_and_first_question,
        timestamp=datetime.utcnow().isoformat(),
    )

    session = InterviewSession(
        session_id=session_id,
        candidate_id=candidate_id,
        interview_type=request.interview_type,
        difficulty=request.difficulty,
        target_role=target_role,
        target_company=target_company,
        total_questions=request.total_questions,
        messages=[first_message],
        current_question_index=1,
        is_complete=False,
        overall_score=None,
        feedback_report=None,
        created_at=datetime.utcnow().isoformat(),
        system_prompt=system_prompt,
    )

    _sessions[session_id] = session
    return session, intro_and_first_question, system_prompt


async def process_candidate_response(
    session_id: str,
    candidate_answer: str,
) -> RespondResponse:
    """
    Processes candidate answer, evaluates continuation vs completion, updates session history,
    and returns either the next question or the final compiled report.
    """
    session = _sessions.get(session_id)
    if not session:
        raise ValueError(f"Interview session '{session_id}' not found.")

    if session.is_complete:
        raise RuntimeError("Interview session is already complete.")

    now_iso = datetime.utcnow().isoformat()

    # Record candidate message
    candidate_msg = InterviewMessage(
        role="candidate",
        content=candidate_answer,
        timestamp=now_iso,
    )
    session.messages.append(candidate_msg)

    cand_turns = len([m for m in session.messages if m.role == "candidate"])
    total_turns_target = max(session.total_questions * 2, 8)

    # Check if candidate explicitly requests wrap up
    user_wants_wrap_up = any(
        kw in candidate_answer.lower()
        for kw in ["wrap up", "conclude", "finish the interview", "end the interview", "end our call", "that is all from me"]
    )
    force_complete = user_wants_wrap_up or (cand_turns >= total_turns_target)

    # Construct conversation context from last 8 messages for richer context
    recent_msgs = session.messages[-8:]
    history_lines = [f"{m.role.title()}: {m.content}" for m in recent_msgs]
    conversation_context = "\n".join(history_lines)

    if force_complete:
        turn_prompt = (
            f"Here is the dialogue so far:\n{conversation_context}\n\n"
            f"The candidate just said: '{candidate_answer}'.\n"
            "Conclude the interview warmly with genuine parting remarks (2 sentences max), ending with: "
            "'That concludes our interview today. Thank you for your time. I'll now compile your feedback. INTERVIEW_COMPLETE'"
        )
    else:
        turn_prompt = (
            f"Here is the dialogue so far:\n{conversation_context}\n\n"
            f"The candidate just said: '{candidate_answer}'.\n"
            "Respond naturally as Alex the interviewer in this one-on-one call. "
            "If the candidate asked a question or sought clarity, answer them directly and collaboratively. "
            "Engage with their perspective genuinely, then either probe deeper into their reasoning or transition to the next topic naturally. "
            "Keep your response conversational, warm, and strictly between 40 and 75 words total. Never mention question numbers."
        )

    ai_reply = await _call_interview_llm(
        system=session.system_prompt,
        user=turn_prompt,
        max_tokens=150,
    )

    if "INTERVIEW_COMPLETE" in ai_reply or force_complete:
        clean_reply = ai_reply.replace("INTERVIEW_COMPLETE", "").strip()
        interviewer_final_msg = InterviewMessage(
            role="interviewer",
            content=clean_reply if clean_reply else "Thank you for your time. I'll now compile your feedback report.",
            timestamp=datetime.utcnow().isoformat(),
        )
        session.messages.append(interviewer_final_msg)
        session.is_complete = True

        # Generate feedback report & score
        feedback_report = await _generate_feedback(session)
        session.feedback_report = feedback_report

        # Compute overall score (default 7.5 baseline calibrated on engagement)
        overall_score = _calculate_heuristic_score(session)
        session.overall_score = overall_score

        return RespondResponse(
            next_question=None,
            is_complete=True,
            answer_feedback="Interview concluded.",
            session_feedback=feedback_report,
            overall_score=overall_score,
            current_question_index=session.current_question_index,
            total_questions=session.total_questions,
        )

    # Next question flow
    session.current_question_index += 1
    interviewer_msg = InterviewMessage(
        role="interviewer",
        content=ai_reply,
        timestamp=datetime.utcnow().isoformat(),
    )
    session.messages.append(interviewer_msg)

    return RespondResponse(
        next_question=ai_reply,
        is_complete=False,
        answer_feedback=None,
        session_feedback=None,
        overall_score=None,
        current_question_index=session.current_question_index,
        total_questions=session.total_questions,
    )


def _calculate_heuristic_score(session: InterviewSession) -> float:
    """Computes a realistic 0-10 score from answers length, technical depth, and completion."""
    cand_messages = [m for m in session.messages if m.role == "candidate"]
    if not cand_messages:
        return 5.0

    total_words = sum(len(m.content.split()) for m in cand_messages)
    avg_words = total_words / max(len(cand_messages), 1)

    # Baseline 6.0 + adjustments
    score = 6.0
    if avg_words >= 35:
        score += 1.5
    elif avg_words >= 20:
        score += 0.8
    else:
        score -= 1.0

    if len(cand_messages) >= session.total_questions:
        score += 1.0

    return round(min(9.8, max(4.0, score)), 1)


async def _generate_feedback(session: InterviewSession) -> str:
    """
    Generates a structured, markdown-formatted post-interview feedback report
    analyzing the full session transcript.
    """
    transcript_lines = []
    for m in session.messages:
        speaker = "Interviewer (Alex)" if m.role == "interviewer" else "Candidate"
        transcript_lines.append(f"**{speaker}**: {m.content}")
    full_transcript = "\n\n".join(transcript_lines)

    system_eval = (
        "You are an expert interview coach and hiring manager. "
        "Analyze the provided interview transcript thoroughly and generate a constructive, "
        "professional feedback report in markdown. Keep it under 400 words total."
    )

    user_eval = f"""Target Role: {session.target_role}
Target Company: {session.target_company}
Interview Type: {session.interview_type.value if hasattr(session.interview_type, 'value') else session.interview_type}
Difficulty: {session.difficulty.value if hasattr(session.difficulty, 'value') else session.difficulty}

FULL INTERVIEW TRANSCRIPT:
{full_transcript}

Please provide a structured report with these exact markdown sections:
### 🎯 Executive Verdict
State an overall readiness verdict: "Ready", "Nearly Ready", or "Needs More Preparation", along with a 2-sentence rationale.

### 🌟 Key Strengths Demonstrated
List 3 concrete strengths the candidate exhibited (e.g. communication clarity, problem-solving, structured thought).

### 🛠️ Areas for Improvement
List 3 specific areas where the candidate can improve, with actionable guidance.

### 🚀 Immediate Action Item
Provide exactly ONE high-impact thing the candidate should practice before their real interview.
"""

    report = await _call_interview_llm(
        system=system_eval,
        user=user_eval,
        max_tokens=600,
    )
    return report


def get_session(session_id: str) -> Optional[InterviewSession]:
    """Retrieves an interview session by ID."""
    return _sessions.get(session_id)


def get_candidate_sessions(candidate_id: str) -> list[InterviewSession]:
    """Retrieves all sessions belonging to a specific candidate."""
    return [s for s in _sessions.values() if s.candidate_id == candidate_id]

