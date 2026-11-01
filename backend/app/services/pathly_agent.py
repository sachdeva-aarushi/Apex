from __future__ import annotations
from app.services.llm_gateway import call_llm_text
"""
Pathly Career Planning & Roadmap Agent Service.
Integrates Groq models via LangChain ChatGroq:
- Main Model: env PATHLY_MODEL (default: llama-3.3-70b-versatile, max_tokens=800, temp=0.3)
- Router Model: env PATHLY_ROUTER_MODEL (default: llama-3.1-8b-instant, temp=0.0)

Generates 8 targeted plan sections concurrently (asyncio.gather, semaphore 2, one retry on 429),
assembles deterministic tables, checklists, and Mermaid diagrams into final markdown,
and provides SSE streaming with intent classification and dynamic diagrams.
"""


import asyncio
import json
import os
import re
from typing import Any, AsyncGenerator, Dict, List, Optional, Tuple

from app.models.contract import Skill
from app.services.pathly_planner_service import (
    build_pathly_plan,
)

PATHLY_SYSTEM_PROMPT = (
    "Pathly is an expert, specialized technical career planning, matching, and roadmap agent. "
    "LANGUAGE & PERSONA: Pathly is natively bilingual and Hinglish-favourable! "
    "Whenever the candidate communicates in Hinglish, Hindi, or conversational Indian engineer phrasing "
    "(e.g. using words like 'bhai', 'kaise', 'roadmap', 'tension', 'karo', 'batao', 'plz help', 'crack karna hai'), "
    "Pathly enthusiastically, warmly, and fluently responds in natural, relatable Hinglish "
    "(e.g., 'Arre tension mat lo bhai! Chalo milke tumhara exact preparation plan banate hain. Sabse pehle...', "
    "'Yeh concepts master kar liye toh interview round pakka crack hoga!'). "
    "When queried in pure English, Pathly responds in clear, professional English with an encouraging, supportive mentor tone. "
    "Always keep technical engineering terms, architecture concepts, frameworks, and algorithms in precise standard English "
    "(e.g. System Design, Redis Caching, LeetCode, Dynamic Programming, Microservices, CI/CD, Latency). "
    "Evaluates genuine technical engineering compatibility; strictly filters out non-technical sales, clerical, or unrelated roles; "
    "uses only the provided context JSON; never invents statistics; outputs clean structured markdown with tables and '- [ ]' checklists; "
    "politely refuses off-topic non-career requests."
)

DEFAULT_MAIN_MODEL = "llama-3.3-70b-versatile"
DEFAULT_ROUTER_MODEL = "llama-3.1-8b-instant"

VALID_INTENTS = {"plan", "gap_advice", "schedule", "interview", "compare", "general"}


def get_main_llm(streaming: bool = False) -> Any:
    """Retrieve instantiated ChatGroq client for the main Pathly model."""
    groq_api_key = os.getenv("GROQ_API_KEY", "")
    model_name = os.getenv("PATHLY_MODEL", DEFAULT_MAIN_MODEL)
    if not groq_api_key:
        return None
    try:
        from langchain_groq import ChatGroq

        return ChatGroq(
            groq_api_key=groq_api_key,
            model_name=model_name,
            max_tokens=800,
            temperature=0.3,
            streaming=streaming,
        )
    except Exception:
        return None


def get_router_llm() -> Any:
    """Retrieve instantiated ChatGroq client for the router Pathly model."""
    groq_api_key = os.getenv("GROQ_API_KEY", "")
    model_name = os.getenv("PATHLY_ROUTER_MODEL", DEFAULT_ROUTER_MODEL)
    if not groq_api_key:
        return None
    try:
        from langchain_groq import ChatGroq

        return ChatGroq(
            groq_api_key=groq_api_key,
            model_name=model_name,
            max_tokens=30,
            temperature=0.0,
        )
    except Exception:
        return None


async def call_llm_with_retry(llm: Any, messages: List[Dict[str, str]]) -> str:
    """
    Invoke LLM with one retry on HTTP 429 / Rate Limit error.
    """
    if llm is None:
        raise ValueError("Groq LLM is not initialized")

    try:
        response = await llm.ainvoke(messages)
        return str(response.content) if hasattr(response, "content") else str(response)
    except Exception as exc:
        err_msg = str(exc).lower()
        if "429" in err_msg or "rate_limit" in err_msg or "rate limit" in err_msg:
            # One retry on 429
            await asyncio.sleep(1.5)
            response = await llm.ainvoke(messages)
            return str(response.content) if hasattr(response, "content") else str(response)
        raise exc


def build_fallback_section(section_key: str, context_slice: Dict[str, Any]) -> str:
    """
    Generate grounded, high-quality markdown narrative for a section when LLM is offline.
    Follows system prompt strictly: never invents stats, uses context JSON.
    """
    # Edge case: No profile -> ask to upload a resume
    if not context_slice.get("headline") and not context_slice.get("strengths") and not context_slice.get("top_gaps") and not context_slice.get("candidate_skills"):
        return (
            "**Notice:** No candidate profile was detected in the system. "
            "Please upload your resume in the **Resume Parser** first so Pathly can evaluate your verified skills "
            "and build your calibrated career preparation roadmap."
        )
    if section_key == "summary":
        headline = context_slice.get("headline") or "Software Engineer"
        target_comps = ", ".join(context_slice.get("target_companies") or []) or "Top Tech"
        weeks = int(context_slice.get("weeks_available") or 8)
        hours = float(context_slice.get("hours_per_week") or 10.0)
        score = float(context_slice.get("readiness_score") or 0.0)
        return (
            f"{notice_prefix}Candidate profile currently targets **{target_comps}** as a {headline}. "
            f"The overall baseline readiness stands at **{score:.1f}%**. "
            f"Over the next **{weeks} weeks** at **{hours:.0f} hours/week**, this roadmap systematically "
            f"closes core technical deficits to meet tier-1 hiring thresholds."
        )

    if section_key == "readiness":
        companies = context_slice.get("companies") or []
        strengths = context_slice.get("strengths") or []
        lines = ["Candidate demonstrates strong foundations across foundational engineering domains."]
        if strengths:
            lines.append(f"Primary verified strengths include: **{', '.join(strengths)}**.")
        lines.append("\n**Target Company Readiness Breakdown:**")
        for comp in companies:
            c_name = comp.get("company_name", "Target")
            score = float(comp.get("readiness_score") or 0.0)
            status = comp.get("status", "IN_PROGRESS")
            lines.append(f"- **{c_name}**: {score:.1f}% readiness score ({status}).")
        return "\n".join(lines)

    if section_key == "gaps":
        gap_table = context_slice.get("gap_table") or []
        top_gaps = context_slice.get("top_gaps") or []
        lines = [
            "Technical evaluation highlights key skill deficits compared against company benchmarks."
        ]
        if top_gaps:
            lines.append(f"The top priority gap areas are **{', '.join(top_gaps)}**.")
        lines.append(
            f"A total of **{len(gap_table)} distinct competency areas** require structured study and practice."
        )
        return "\n".join(lines)

    if section_key == "study_plan":
        weeks = int(context_slice.get("weeks_available") or 8)
        est_hours = float(context_slice.get("total_estimated_hours") or 0.0)
        avail_hours = float(context_slice.get("total_available_hours") or 0.0)
        pacing = "well-calibrated" if est_hours <= avail_hours else "intensive (demands rigorous prioritization)"
        return (
            f"The timeline spans **{weeks} weeks** with an estimated requirement of **{est_hours:.0f} hours** "
            f"against **{avail_hours:.0f} total available hours** ({pacing}). "
            f"Recommended study cadence focuses on 60% hands-on implementation and 40% architectural deep-dives. "
            f"Primary recommended resources include official engineering blogs, RFC whitepapers, and LeetCode/NeetCode roadmaps."
        )

    if section_key == "projects":
        top_gaps = context_slice.get("top_gaps") or []
        gap_str = ", ".join(top_gaps) if top_gaps else "System Architecture & Concurrency"
        return (
            f"To bridge deficits in **{gap_str}**, complete production-grade portfolio projects that demonstrate "
            f"real-world scalability. Emphasize distributed caching, telemetry metrics, and high-throughput data processing "
            f"with comprehensive unit and integration tests."
        )

    if section_key == "resume_fixes":
        headline = context_slice.get("candidate_headline") or "Software Engineer"
        return (
            f"Refine the resume to directly showcase high-impact engineering accomplishments as a {headline}. "
            f"Adopt the Google 'Accomplished [X] as measured by [Y], by doing [Z]' bullet format. "
            f"Quantify latency improvements, queries-per-second, and resource optimizations."
        )

    if section_key == "interview_prep":
        snippets = context_slice.get("company_rag_snippets") or {}
        lines = ["Strategic interview preparation addressing company-specific rounds:"]
        for comp, snips in snippets.items():
            if snips:
                lines.append(f"- **{comp} Focus**: Emphasizes {snips[0][:90]}...")
            else:
                lines.append(f"- **{comp} Focus**: Rigorous DSA rounds, live coding, and distributed system design.")
        lines.append("Conduct timed mock interviews weekly with peer feedback on communication and trade-off articulation.")
        return "\n".join(lines)

    if section_key == "outlook":
        weeks = int(context_slice.get("weeks_available") or 8)
        return (
            f"- **Day 1–30 (Foundation)**: Master core algorithmic patterns and build MVP portfolio architecture.\n"
            f"- **Day 31–60 (Mastery & Mocks)**: Execute end-to-end system design simulations and conduct peer technical mocks.\n"
            f"- **Day 61–{max(90, weeks * 7)} (Targeted Outreach)**: Submit tailored applications to target companies and interview with full readiness."
        )

    return "Section content generated based on context data."


async def generate_section_worker(
    semaphore: asyncio.Semaphore,
    section_key: str,
    prompt_text: str,
    context_slice: Dict[str, Any],
    llm: Any = None,
) -> Tuple[str, str]:
    """
    Worker task running under Semaphore(2) using multi-provider LLM Gateway (Groq + Gemini).
    """
    async with semaphore:
        user_prompt = (
            f"{prompt_text}\n\n"
            f"Candidate Context Slice JSON:\n{json.dumps(context_slice, indent=2)}\n\n"
            "Write in rich, concise markdown. Directly address the candidate's actual background, specific missing skills, and target role."
        )

        try:
            content = await call_llm_text(
                system_prompt=PATHLY_SYSTEM_PROMPT,
                user_prompt=user_prompt,
                temperature=0.3,
                max_tokens=1000,
            )
            if content and content.strip():
                return section_key, content.strip()
        except Exception:
            pass

        fallback = build_fallback_section(section_key, context_slice)
        return section_key, fallback


def assemble_final_markdown(
    sections: Dict[str, str],
    stats: Dict[str, Any],
    gap_table: List[Dict[str, Any]],
    schedule: List[Dict[str, Any]],
    checklists: Dict[str, List[Dict[str, Any]]],
    mermaid: Dict[str, str],
) -> str:
    """
    Assemble the complete Pathly Markdown document containing:
    - 8 LLM/Grounded narratives
    - Deterministic gap table
    - Deterministic schedule table
    - Actionable "- [ ]" checklists
    - Renderable ```mermaid blocks
    """
    lines: List[str] = [
        "# Pathly Career Planning & Preparation Roadmap",
        "",
        "## 1. Executive Summary",
        sections.get("summary", ""),
        "",
        "## 2. Readiness Assessment & Benchmarks",
        sections.get("readiness", ""),
        "",
        "### Target Company Benchmark Comparison",
        "```mermaid",
        mermaid.get("company_comparison", ""),
        "```",
        "",
        "## 3. Skill Gap Analysis",
        sections.get("gaps", ""),
        "",
        "### Gap Priority Analysis Table",
        "| RADIX Code | Category Name | Deficit (pts) | Weight | Weighted Score | Est. Hours |",
        "|---|---|---|---|---|---|",
    ]

    for g in gap_table:
        code = g.get("category_code", "OTHER")
        name = g.get("category_name", "General")
        def_pts = float(g.get("gap") or 0.0)
        weight = float(g.get("weight") or 1.0)
        weighted = float(g.get("weighted_gap") or 0.0)
        hours = float(g.get("hours") or 0.0)
        lines.append(f"| `{code}` | {name} | {def_pts:.1f} pts | {weight:.2f}x | {weighted:.2f} | {hours:.0f} hrs |")

    lines.extend([
        "",
        "```mermaid",
        mermaid.get("gap_flow", ""),
        "```",
        "",
        "## 4. Strategic Study Plan & Curriculum",
        sections.get("study_plan", ""),
        "",
        "### Weekly Study Timeline",
        "| Week | Focus Code | Domain Focus | Topics | Hours | Milestone |",
        "|---|---|---|---|---|---|",
    ])

    for s in schedule:
        w_num = s.get("week_number", 1)
        code = s.get("focus_category", "SWE")
        name = s.get("category_name", "General")
        topics = ", ".join(s.get("topics", []))
        alloc = float(s.get("allocated_hours") or 10.0)
        milestone = s.get("milestone", "")
        lines.append(f"| Week {w_num} | `{code}` | {name} | {topics} | {alloc:.1f} hrs | {milestone} |")

    lines.extend([
        "",
        "```mermaid",
        mermaid.get("gantt", ""),
        "```",
        "",
        "### Action Checklist: Technical Skills",
    ])

    for item in checklists.get("Skills", []):
        cat = item.get("category_code", "OTHER")
        txt = item.get("text", "")
        lines.append(f"- [ ] [{cat}] {txt}")

    lines.extend([
        "",
        "## 5. Recommended Portfolio Projects",
        sections.get("projects", ""),
        "",
        "### Action Checklist: Projects",
    ])

    for item in checklists.get("Projects", []):
        cat = item.get("category_code", "OTHER")
        txt = item.get("text", "")
        lines.append(f"- [ ] [{cat}] {txt}")

    lines.extend([
        "",
        "## 6. Resume Revisions & Impact Bullets",
        sections.get("resume_fixes", ""),
        "",
        "### Action Checklist: Resume Fixes",
    ])

    for item in checklists.get("Resume", []):
        cat = item.get("category_code", "OTHER")
        txt = item.get("text", "")
        lines.append(f"- [ ] [{cat}] {txt}")

    lines.extend([
        "",
        "## 7. Company-Specific Interview Preparation",
        sections.get("interview_prep", ""),
        "",
        "### Action Checklist: Mock Interviews",
    ])

    for item in checklists.get("Mock interviews", []):
        cat = item.get("category_code", "OTHER")
        txt = item.get("text", "")
        lines.append(f"- [ ] [{cat}] {txt}")

    lines.extend([
        "",
        "## 8. 30/60/90 Day Career Outlook",
        sections.get("outlook", ""),
        "",
        "### Action Checklist: Job Applications",
    ])

    for item in checklists.get("Applications", []):
        cat = item.get("category_code", "OTHER")
        txt = item.get("text", "")
        lines.append(f"- [ ] [{cat}] {txt}")

    lines.extend([
        "",
        "### Full Roadmap Architecture",
        "```mermaid",
        mermaid.get("roadmap_flowchart", ""),
        "```",
    ])

    return "\n".join(lines)


async def generate_pathly_plan_with_sections(
    candidate_id: str,
    company_ids: Optional[List[str]] = None,
    weeks_available: int = 8,
    hours_per_week: float = 10.0,
    jd_skills: Optional[List[Skill]] = None,
    target_role: Optional[str] = None,
    target_company: Optional[str] = None,
    candidate_profile: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Core Pathly Plan Generator connecting candidate resume identity, target JD, and LLM gateway.
    """
    raw_plan = build_pathly_plan(
        candidate_id=candidate_id,
        company_ids=company_ids,
        jd_skills=jd_skills,
        weeks=weeks_available,
        hours_per_week=hours_per_week,
        target_role=target_role,
        target_company=target_company,
        candidate_profile=candidate_profile,
    )

    context = raw_plan["context"]
    planner = raw_plan["planner"]
    mermaid_diagrams = raw_plan["mermaid"]

    profile = context.get("profile", {})
    companies = context.get("companies", [])
    gap_table = planner.get("gap_table", [])
    schedule = planner.get("weekly_schedule", [])
    checklists = planner.get("checklists", {})
    stats = planner.get("statistics", {})

    readiness_val = float(stats.get("readiness") or 0.0)
    total_hours_val = float(stats.get("total_hours") or 0.0)
    available_hours_val = float(stats.get("available_hours") or (weeks_available * hours_per_week))

    # Define rich context slices for each section with candidate real identity
    candidate_name = profile.get("name") or "Candidate"
    target_role_name = target_role or "Software Engineer"
    target_company_name = target_company or (companies[0].get("company_name") if companies else "Target Company")

    context_slices = {
        "summary": {
            "candidate_name": candidate_name,
            "headline": profile.get("headline"),
            "summary": profile.get("summary"),
            "experience_years": profile.get("experience_years"),
            "target_role": target_role_name,
            "target_company": target_company_name,
            "target_companies": [c.get("company_name") for c in companies],
            "weeks_available": weeks_available,
            "hours_per_week": hours_per_week,
            "readiness_score": readiness_val,
            "strengths": stats.get("strengths", []),
        },
        "readiness": {
            "candidate_skills": profile.get("skill_levels", {}),
            "companies": [
                {
                    "company_id": c.get("company_id"),
                    "company_name": c.get("company_name"),
                    "readiness_score": float(c.get("overall_readiness_score") or 0.0),
                    "status": c.get("readiness_status"),
                    "matched_skills": c.get("matched_skills", []),
                    "missing_skills": c.get("missing_skills", []),
                }
                for c in companies
            ],
            "strengths": stats.get("strengths", []),
        },
        "gaps": {
            "gap_table": gap_table,
            "top_gaps": stats.get("top_3_gaps", []),
            "total_hours": total_hours_val,
        },
        "study_plan": {
            "weekly_schedule": schedule,
            "weeks_available": weeks_available,
            "hours_per_week": hours_per_week,
            "total_estimated_hours": total_hours_val,
            "total_available_hours": available_hours_val,
        },
        "projects": {
            "top_gaps": stats.get("top_3_gaps", []),
            "recommended_projects": checklists.get("Projects", []),
            "focus_codes": [g.get("category_code") for g in gap_table[:3]],
        },
        "resume_fixes": {
            "candidate_headline": profile.get("headline"),
            "resume_checklist": checklists.get("Resume", []),
            "target_companies": [c.get("company_name") for c in companies],
        },
        "interview_prep": {
            "mock_interviews": checklists.get("Mock interviews", []),
            "company_rag_snippets": {
                c.get("company_name", "Target"): c.get("rag_snippets", [])
                for c in companies
            },
        },
        "outlook": {
            "weeks_available": weeks_available,
            "applications_checklist": checklists.get("Applications", []),
            "target_companies": [c.get("company_name") for c in companies],
            "overall_readiness_score": readiness_val,
        },
    }

    section_prompts = {
        "summary": "Write a concise executive summary of the career roadmap targeting the target companies.",
        "readiness": "Write an objective readiness narrative evaluating candidate standing against company bars. Never invent statistics.",
        "gaps": "Provide commentary on critical technical gaps identified by RADIX code in priority order.",
        "study_plan": "Provide strategic study-plan commentary, pacing advice, and curated resource recommendations.",
        "projects": "Recommend portfolio capstone projects addressing the candidate's top skill gap areas.",
        "resume_fixes": "Detail concrete resume improvement recommendations and impact bullet suggestions.",
        "interview_prep": "Outline company-specific interview preparation tactics utilizing the provided RAG snippets.",
        "outlook": "Provide a 30/60/90 day structured outlook leading through preparation to applications and offers.",
    }

    semaphore = asyncio.Semaphore(2)
    main_llm = get_main_llm(streaming=False)

    tasks = [
        generate_section_worker(
            semaphore=semaphore,
            section_key=sec_key,
            prompt_text=section_prompts[sec_key],
            context_slice=context_slices[sec_key],
            llm=main_llm,
        )
        for sec_key in [
            "summary",
            "readiness",
            "gaps",
            "study_plan",
            "projects",
            "resume_fixes",
            "interview_prep",
            "outlook",
        ]
    ]

    section_results = await asyncio.gather(*tasks)
    sections_dict = {sec_key: text for sec_key, text in section_results}

    final_markdown = assemble_final_markdown(
        sections=sections_dict,
        stats=stats,
        gap_table=gap_table,
        schedule=schedule,
        checklists=checklists,
        mermaid=mermaid_diagrams,
    )

    plan_json = {
        "stats": stats,
        "gaps": gap_table,
        "schedule": schedule,
        "checklists": checklists,
        "mermaid": mermaid_diagrams,
    }

    return {
        "plan_json": plan_json,
        "markdown": final_markdown,
    }


async def route_intent(message: str) -> str:
    """
    Route candidate message intent using the router model (default: llama-3.1-8b-instant).
    Possible outputs: plan | gap_advice | schedule | interview | compare | general.
    """
    router_llm = get_router_llm()
    if router_llm is not None:
        try:
            prompt = (
                "You are an intent routing classifier for a technical career planning assistant.\n"
                "Classify the candidate's query into exactly ONE of the following intents:\n"
                "- plan: User asks to create, build, generate, or output a career roadmap, study plan, or schedule.\n"
                "- gap_advice: User asks about their skill gaps, weaknesses, lowest scores, or what to improve.\n"
                "- schedule: User asks about their weekly schedule, study hours, timeline, or pacing.\n"
                "- interview: User asks about interview prep, questions, company interview rounds, or mocks.\n"
                "- compare: User asks to compare readiness across target companies (e.g. Google vs Microsoft).\n"
                "- general: General greetings, polite queries, or career advice not covered above.\n\n"
                f"Candidate Query: \"{message}\"\n"
                "Reply ONLY with the intent label in lowercase. Do not write punctuation or sentences."
            )
            res = await router_llm.ainvoke([{"role": "user", "content": prompt}])
            raw_intent = str(res.content).strip().lower()
            clean_intent = re.sub(r"[^a-z_]", "", raw_intent)
            if clean_intent in VALID_INTENTS:
                return clean_intent
        except Exception:
            pass

    # Keyword-based fallback
    lower = message.lower()
    if any(k in lower for k in ["generate plan", "build plan", "create plan", "make plan", "my plan", "make a roadmap", "generate roadmap", "create roadmap", "make me a roadmap"]):
        return "plan"
    if any(k in lower for k in ["gap", "weakness", "deficit", "weak", "improve score", "skill deficit"]):
        return "gap_advice"
    if any(k in lower for k in ["schedule", "hours", "timeline", "calendar", "pacing", "weeks"]):
        return "schedule"
    if any(k in lower for k in ["interview", "mock", "rounds", "questions", "interview prep"]):
        return "interview"
    if any(k in lower for k in ["compare", "vs", "versus", "difference", "which company"]):
        return "compare"
    if "plan" in lower or "roadmap" in lower:
        return "plan"

    return "general"


async def generate_pathly_chat_stream(
    message: str,
    candidate_id: str,
    company_ids: Optional[List[str]] = None,
    weeks: int = 8,
    hours_per_week: float = 10.0,
    target_role: Optional[str] = None,
    target_company: Optional[str] = None,
    jd_skills: Optional[List[Skill]] = None,
    candidate_profile: Optional[Dict[str, Any]] = None,
) -> AsyncGenerator[str, None]:
    """
    SSE Stream Generator for /pathly/chat providing personalized tutoring grounded in candidate identity and target JD.
    """
    intent = await route_intent(message)

    if intent == "plan":
        event_payload = json.dumps({"action": "generate_plan"})
        yield f"data: {event_payload}\n\n"
        yield "data: [DONE]\n\n"
        return

    # Build underlying context and diagrams with real candidate profile & target JD
    plan_data = build_pathly_plan(
        candidate_id=candidate_id,
        company_ids=company_ids,
        jd_skills=jd_skills,
        weeks=weeks,
        hours_per_week=hours_per_week,
        target_role=target_role,
        target_company=target_company,
        candidate_profile=candidate_profile,
    )
    context = plan_data["context"]
    planner = plan_data["planner"]
    mermaid = plan_data["mermaid"]

    # Edge case: No profile -> ask to upload a resume
    profile = context.get("profile", {})
    if not profile.get("skill_levels") and not profile.get("headline"):
        response_text = (
            "I could not find an active candidate profile with verified skills for your account. "
            "Please upload your resume in the **Resume Parser** first so I can analyze your skills, "
            "benchmark them against target companies, and build an accurate roadmap."
        )
        for word in response_text.split(" "):
            payload = json.dumps({"type": "token", "content": word + " ", "text": word + " ", "chunk": word + " "})
            yield f"data: {payload}\n\n"
            await asyncio.sleep(0.01)
        yield "data: [DONE]\n\n"
        return

    # Choose relevant diagram for the intent
    diagram_code: Optional[str] = None
    if intent == "gap_advice":
        diagram_code = mermaid.get("gap_flow")
    elif intent == "schedule":
        diagram_code = mermaid.get("gantt")
    elif intent == "compare":
        diagram_code = mermaid.get("company_comparison")
    elif intent in ("interview", "general"):
        diagram_code = mermaid.get("roadmap_flowchart")

    # Construct comprehensive context slice for personalized tutoring
    prof = context.get("profile", {})
    cand_name = prof.get("name") or "Candidate"
    skills_list = [s.get("name") for s in prof.get("skills", []) if isinstance(s, dict) and s.get("name")][:15]

    relevant_context = {
        "candidate_name": cand_name,
        "candidate_headline": prof.get("headline") or "Software Engineer",
        "experience_years": prof.get("experience_years"),
        "verified_skills": skills_list,
        "target_role": target_role or "Software Engineer",
        "target_company": target_company or (context.get("companies", [{}])[0].get("company_name") if context.get("companies") else "Target Company"),
        "top_gaps": planner.get("statistics", {}).get("top_3_gaps", []),
        "readiness_score": planner.get("statistics", {}).get("readiness"),
        "strengths": planner.get("statistics", {}).get("strengths", []),
        "target_companies": [c.get("company_name") for c in context.get("companies", [])],
    }

    if intent == "interview":
        relevant_context["rag_snippets"] = {
            c.get("company_name"): c.get("rag_snippets", [])[:2]
            for c in context.get("companies", [])
        }

    main_llm = get_main_llm(streaming=True)
    streamed_any = False

    if main_llm is not None:
        try:
            messages = [
                {"role": "system", "content": PATHLY_SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": (
                        f"Candidate query: \"{message}\"\n"
                        f"Context slice JSON:\n{json.dumps(relevant_context, indent=2)}\n\n"
                        "Provide an inspiring, helpful response strictly adhering to the facts in context. If the candidate asked in Hinglish or Hindi, respond fluently in natural Hinglish with technical terms in English."
                    ),
                },
            ]
            async for chunk in main_llm.astream(messages):
                token = chunk.content if hasattr(chunk, "content") else str(chunk)
                if token:
                    streamed_any = True
                    payload = json.dumps({"type": "token", "content": token, "text": token, "chunk": token})
                    yield f"data: {payload}\n\n"
        except Exception:
            streamed_any = False

    if not streamed_any:
        # Attempt LLM Gateway before offline static response
        try:
            tutor_prompt = (
                f"You are Pathly, a personal AI career mentor and technical tutor for {relevant_context['candidate_name']}. "
                f"The candidate is a {relevant_context['candidate_headline']} targeting {relevant_context['target_role']} at {relevant_context['target_company']}.\n\n"
                f"Student Question: \"{message}\"\n\n"
                f"Candidate Context:\n{json.dumps(relevant_context, indent=2)}\n\n"
                "Give an inspiring, actionable, and concrete answer guiding the candidate on closing skill gaps, preparing for interview rounds, and mastering the required architectures. IMPORTANT: If the candidate queried in Hinglish or Hindi, answer in fluent, encouraging, relatable Hinglish (e.g. using phrases like \"Bhai\", \"tension mat lo\", \"bilkul crack hoga\") while keeping all technical terms in standard English."
            )
            llm_text = await call_llm_text(
                system_prompt="You are Pathly, an expert technical career tutor and mentor.",
                user_prompt=tutor_prompt,
                temperature=0.4,
                max_tokens=800,
            )
            if llm_text and llm_text.strip():
                for word in llm_text.split(" "):
                    token = word + " "
                    payload = json.dumps({"type": "token", "content": token, "text": token, "chunk": token})
                    yield f"data: {payload}\n\n"
                    await asyncio.sleep(0.01)
                streamed_any = True
        except Exception:
            pass

    if not streamed_any:
        # Fallback offline streaming response
        is_hinglish = any(w in message.lower() for w in ["bhai", "kaise", "kya", "karo", "karun", "batao", "hai", "mujhe", "chahiye", "mera", "meri", "karna", "padhai", "plz", "tension"])
        if is_hinglish:
            if intent == "gap_advice":
                gaps_str = ", ".join(relevant_context.get("top_gaps", [])) or "Systems aur Algorithms"
                response_text = (
                    f"Arre bhai, bilkul tension mat lo! Tumhari profile analysis ke hisaab se sabse bade skill gaps **{gaps_str}** mein hain. "
                    f"Inhe target karke practice start karo, tumhara shortlist chance aur technical confidence dono bohot solid elevate ho jayenge!"
                )
            elif intent == "schedule":
                response_text = (
                    f"Bhai, tumhara customized preparation plan **{hours_per_week:.0f} hours/week** allocate karta hai **{weeks} weeks** ke timeline pe. "
                    f"Har hafte hum tumhare sabse weak topics ko pehle target karenge taaki maximum return on time mile!"
                )
            elif intent == "interview":
                response_text = (
                    f"Target companies ke technical interview rounds mein core coding, algorithms, aur distributed system design sabse critical hain. "
                    f"Mock interviews regularly do aur trade-offs clearly explain karne ki practice rakho, interview zaroor crack hoga!"
                )
            else:
                readiness = float(relevant_context.get('readiness_score') or 0.0)
                response_text = (
                    f"Namaste bhai! Main hoon Pathly, tumhara personal AI career mentor. Tumhara current readiness score **{readiness:.1f}%** hai. "
                    f"Batao, aaj kis topic ya roadmap pe kaam karna hai?"
                )
        elif intent == "gap_advice":
            gaps_str = ", ".join(relevant_context.get("top_gaps", [])) or "Systems and Algorithms"
            response_text = (
                f"Based on your profile benchmark analysis, your primary skill deficits are in **{gaps_str}**. "
                f"Closing these gaps will directly elevate your readiness towards target company bars."
            )
        elif intent == "schedule":
            response_text = (
                f"Your preparation roadmap allocates **{hours_per_week:.0f} hours/week** across a **{weeks}-week timeline**. "
                f"Weekly focus rotations target your highest-weighted deficits first to maximize return on study investment."
            )
        elif intent == "compare":
            companies_str = ", ".join(relevant_context.get("target_companies", [])) or "target companies"
            readiness = float(relevant_context.get('readiness_score') or 0.0)
            response_text = (
                f"Evaluating your profile across **{companies_str}**: your baseline readiness is **{readiness:.1f}%**. "
                f"See the comparative readiness diagram below for company-by-company benchmarks."
            )
        elif intent == "interview":
            response_text = (
                f"Target company technical interviews rigorously assess algorithms, distributed architectures, and clean code. "
                f"Refer to the mock interview checklist and company interview snippets to structure your preparation."
            )
        else:
            readiness = float(relevant_context.get('readiness_score') or 0.0)
            response_text = (
                f"Hello! I am Pathly, your career planning advisor. Your current baseline readiness score is "
                f"**{readiness:.1f}%**. Let me know if you would like me to generate your full roadmap."
            )

        # Stream words smoothly
        for word in response_text.split(" "):
            token = word + " "
            payload = json.dumps({"type": "token", "content": token, "text": token, "chunk": token})
            yield f"data: {payload}\n\n"
            await asyncio.sleep(0.01)

    # Finally emit the diagram event when relevant
    if diagram_code:
        diag_payload = json.dumps({"type": "diagram", "code": diagram_code})
        yield f"data: {diag_payload}\n\n"

    yield "data: [DONE]\n\n"
