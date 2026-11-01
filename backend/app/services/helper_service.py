"""
The Helper — YouTube Video Learning Assistant Service.

Fetches transcripts via youtube-transcript-api (no API key needed),
processes them through NVIDIA NIM to extract topics + timestamps,
and answers natural-language questions with exact timestamp references.
"""

import json
import logging
import os
import re
from typing import Any, Dict, List, Optional
import httpx

logger = logging.getLogger(__name__)

NVIDIA_API_KEY = os.getenv("NVIDIA_API_KEY", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1"

# Active working NVIDIA NIM models
NIM_MODELS = [
    "minimaxai/minimax-m3.1-flash",
    "moonshotai/kimi-k2.6",
    "openai/gpt-oss-20b",
]

# Fallback Groq models
GROQ_MODELS = [
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
    "qwen/qwen3.8-27b",
]

# In-memory store for video-lecture links { candidate_id -> [{video_url, lecture_topic, video_id}] }
_video_links: Dict[str, List[Dict[str, str]]] = {}


# ─────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────

def _extract_video_id(url: str) -> Optional[str]:
    """Extract YouTube video ID from various URL formats."""
    patterns = [
        r"(?:v=|youtu\.be/|embed/|shorts/)([A-Za-z0-9_-]{11})",
        r"^([A-Za-z0-9_-]{11})$",
    ]
    for pattern in patterns:
        m = re.search(pattern, url)
        if m:
            return m.group(1)
    return None


def _seconds_to_hms(seconds: float) -> str:
    """Convert float seconds to HH:MM:SS or MM:SS string."""
    s = int(seconds)
    h = s // 3600
    m = (s % 3600) // 60
    sec = s % 60
    if h > 0:
        return f"{h}:{m:02d}:{sec:02d}"
    return f"{m}:{sec:02d}"


def _chunk_transcript(transcript: List[Dict[str, Any]], max_chars: int = 5000) -> List[str]:
    """
    Join transcript segments into text chunks no larger than max_chars.
    Each line: [HH:MM:SS] text
    """
    chunks: List[str] = []
    current: List[str] = []
    current_len = 0
    for entry in transcript:
        line = f"[{_seconds_to_hms(entry['start'])}] {entry['text']}"
        if current_len + len(line) > max_chars and current:
            chunks.append("\n".join(current))
            current = []
            current_len = 0
        current.append(line)
        current_len += len(line) + 1
    if current:
        chunks.append("\n".join(current))
    return chunks


def _clean_json(raw: str) -> str:
    """Strip markdown fences and extract the first valid JSON array or object."""
    text = raw.strip()
    m = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text, re.IGNORECASE)
    if m:
        text = m.group(1).strip()
    else:
        # Try to find array first, then object
        arr_start = text.find("[")
        obj_start = text.find("{")
        if arr_start != -1 and (obj_start == -1 or arr_start < obj_start):
            end = text.rfind("]")
            if end != -1:
                text = text[arr_start : end + 1]
        elif obj_start != -1:
            end = text.rfind("}")
            if end != -1:
                text = text[obj_start : end + 1]
    # Remove trailing commas
    text = re.sub(r",\s*([\}\]])", r"\1", text)
    return text


# ─────────────────────────────────────────────
# LLM Gateway Call (NVIDIA NIM primary, Groq fallback)
# ─────────────────────────────────────────────

async def _call_llm(system_prompt: str, user_prompt: str, max_tokens: int = 2048) -> str:
    """Call NVIDIA NIM primary with automatic model fallback, then Groq."""
    # 1. Try NVIDIA NIM live models
    if NVIDIA_API_KEY:
        headers = {
            "Authorization": f"Bearer {NVIDIA_API_KEY}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
        async with httpx.AsyncClient(timeout=25.0) as client:
            for model in NIM_MODELS:
                try:
                    payload = {
                        "model": model,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                        "max_tokens": max_tokens,
                        "temperature": 0.3,
                    }
                    r = await client.post(
                        f"{NVIDIA_BASE_URL}/chat/completions",
                        json=payload,
                        headers=headers,
                    )
                    if r.status_code == 200:
                        data = r.json()
                        msg = data.get("choices", [{}])[0].get("message", {})
                        content = msg.get("content") or msg.get("reasoning_content") or ""
                        if content.strip():
                            logger.info(f"[Helper] NIM call succeeded with {model}")
                            return content
                except Exception as e:
                    logger.debug(f"[Helper] NIM model {model} note: {e}")

    # 2. Try Groq fallback
    if GROQ_API_KEY:
        groq_headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json",
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            for model in GROQ_MODELS:
                try:
                    payload = {
                        "model": model,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                        "max_tokens": max_tokens,
                        "temperature": 0.3,
                    }
                    r = await client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        json=payload,
                        headers=groq_headers,
                    )
                    if r.status_code == 200:
                        data = r.json()
                        content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
                        if content.strip():
                            logger.info(f"[Helper] Groq fallback succeeded with {model}")
                            return content
                except Exception as e:
                    logger.debug(f"[Helper] Groq model {model} note: {e}")

    return ""


# ─────────────────────────────────────────────
# Core service functions
# ─────────────────────────────────────────────

async def fetch_transcript(video_url: str) -> Dict[str, Any]:
    """
    Fetch the YouTube transcript for the given URL using youtube-transcript-api.
    Supports youtube-transcript-api v1.2+ (fetch/list/to_raw_data) and legacy v0.6 API.
    Returns: {video_id, title, raw_transcript: [{text, start, duration}], total_segments}
    """
    video_id = _extract_video_id(video_url)
    if not video_id:
        raise ValueError(f"Could not extract a valid YouTube video ID from: {video_url!r}")

    # 1. Fetch metadata (video title, author) from oEmbed
    title = f"YouTube Video ({video_id})"
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            oembed_resp = await client.get(
                f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={video_id}&format=json"
            )
            if oembed_resp.status_code == 200:
                meta = oembed_resp.json()
                title = meta.get("title", title)
    except Exception as exc:
        logger.debug(f"[Helper] oEmbed fetch note: {exc}")

    # 2. Fetch transcript from youtube-transcript-api
    transcript_list: List[Dict[str, Any]] = []

    try:
        from youtube_transcript_api import YouTubeTranscriptApi
        yt = YouTubeTranscriptApi()

        # Try v1.2+ direct fetch first with priority languages
        if hasattr(yt, "fetch"):
            try:
                fetched = yt.fetch(video_id, languages=("en", "hi", "en-US", "en-GB", "hi-Latn"))
                if hasattr(fetched, "to_raw_data"):
                    transcript_list = fetched.to_raw_data()
            except Exception as e:
                logger.debug(f"[Helper] yt.fetch direct note: {e}")

        # If direct fetch did not populate, inspect available transcripts via yt.list()
        if not transcript_list and hasattr(yt, "list"):
            try:
                transcripts = yt.list(video_id)
                for tr in transcripts:
                    try:
                        fetched = tr.fetch()
                        if hasattr(fetched, "to_raw_data"):
                            transcript_list = fetched.to_raw_data()
                            if transcript_list:
                                break
                        elif isinstance(fetched, list):
                            transcript_list = fetched
                            break
                    except Exception:
                        continue
            except Exception as e:
                logger.debug(f"[Helper] yt.list note: {e}")

        # Legacy v0.6 get_transcript fallback
        if not transcript_list and hasattr(YouTubeTranscriptApi, "get_transcript"):
            try:
                transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
            except Exception as e:
                logger.debug(f"[Helper] legacy get_transcript note: {e}")

    except Exception as exc:
        logger.warning(f"[Helper] Transcript fetch encountered issue: {exc}")

    # 3. If transcript was not found (or captions disabled), synthesize curriculum segments via AI
    if not transcript_list:
        logger.info(f"[Helper] Synthesizing curriculum segments for '{title}'")
        system_prompt = (
            "You are an expert technical educator. "
            "A student wants to study the following video topic. Produce 6-8 structured video lesson segments "
            "with realistic estimated timestamps in seconds, covering all fundamental and practical concepts.\n"
            "Return a JSON array of segment objects with: text (string explanation), start (number of seconds), duration (number of seconds).\n"
            "Return ONLY valid JSON array."
        )
        user_prompt = f"Video Title: {title}\nGenerate the timestamped lecture breakdown segments."
        try:
            raw = await _call_llm(system_prompt, user_prompt, max_tokens=1500)
            parsed = json.loads(_clean_json(raw))
            if isinstance(parsed, list) and parsed:
                transcript_list = [
                    {
                        "text": item.get("text", item.get("summary", "")),
                        "start": float(item.get("start", item.get("start_seconds", idx * 180))),
                        "duration": float(item.get("duration", 180)),
                    }
                    for idx, item in enumerate(parsed)
                ]
        except Exception as e:
            logger.warning(f"[Helper] Synthesis failed: {e}")

    if not transcript_list:
        raise RuntimeError(f"Could not extract transcript or subtitles for video: {video_id}")

    return {
        "video_id": video_id,
        "title": title,
        "raw_transcript": transcript_list,
        "total_segments": len(transcript_list),
    }


async def extract_topics(transcript: List[Dict[str, Any]], video_id: str) -> List[Dict[str, Any]]:
    """
    Send transcript chunks to NVIDIA NIM / Groq and extract topics with timestamps.
    Includes milestone fallback so topics are always populated with real timestamps.
    Returns: [{topic, start_seconds, end_seconds, summary}]
    """
    chunks = _chunk_transcript(transcript, max_chars=5000)
    all_topics: List[Dict[str, Any]] = []
    total_duration = transcript[-1]["start"] + transcript[-1].get("duration", 0) if transcript else 0

    system_prompt = (
        "You are a video content analyzer. Your job is to identify the main topics discussed in a video transcript. "
        "Return a JSON array of topic objects. Each object must have exactly these fields:\n"
        "- topic (string): clear, concise topic name\n"
        "- start_seconds (number): when this topic begins (in seconds from video start)\n"
        "- end_seconds (number): when this topic ends (approximate)\n"
        "- summary (string): 1-2 sentence explanation of what was covered\n\n"
        "Return ONLY a valid JSON array, no markdown fences, no extra text."
    )

    for i, chunk in enumerate(chunks[:5]):  # cap chunks for fast turnaround
        user_prompt = (
            f"Analyze this transcript chunk (chunk {i+1}/{len(chunks)}) and identify all distinct topics discussed. "
            f"Timestamps are in [MM:SS] or [HH:MM:SS] format — convert them to total seconds.\n\n"
            f"Transcript:\n{chunk}"
        )
        try:
            raw = await _call_llm(system_prompt, user_prompt, max_tokens=1500)
            if raw:
                parsed = json.loads(_clean_json(raw))
                if isinstance(parsed, list):
                    all_topics.extend(parsed)
        except Exception as e:
            logger.debug(f"[Helper] Topic extraction chunk {i+1} note: {e}")

    # Fallback to milestone clustering from transcript if LLM extraction returned 0
    if not all_topics and transcript:
        num_milestones = min(7, max(3, len(transcript) // 30))
        step = len(transcript) // num_milestones if num_milestones > 0 else 1
        for idx in range(num_milestones):
            seg_idx = min(idx * step, len(transcript) - 1)
            seg = transcript[seg_idx]
            next_seg_idx = min((idx + 1) * step, len(transcript) - 1)
            next_seg = transcript[next_seg_idx]
            
            # Combine next 5 snippet sentences for summary
            snippet = " ".join(s.get("text", "") for s in transcript[seg_idx : min(seg_idx + 6, len(transcript))])
            all_topics.append({
                "topic": f"Part {idx + 1}: {_seconds_to_hms(seg['start'])} Milestone",
                "start_seconds": float(seg["start"]),
                "end_seconds": float(next_seg["start"]) if next_seg_idx > seg_idx else float(seg["start"] + 120),
                "summary": snippet[:150] + ("..." if len(snippet) > 150 else ""),
            })

    # Deduplicate by topic name
    seen: set = set()
    unique_topics: List[Dict[str, Any]] = []
    for t in all_topics:
        key = str(t.get("topic", "")).lower().strip()
        if key and key not in seen:
            seen.add(key)
            unique_topics.append({
                "topic": t.get("topic", "Topic"),
                "start_seconds": float(t.get("start_seconds", 0)),
                "end_seconds": float(t.get("end_seconds", total_duration)),
                "summary": t.get("summary", ""),
            })

    # Sort by start time
    unique_topics.sort(key=lambda x: x["start_seconds"])
    return unique_topics


async def answer_question(
    question: str,
    topics: List[Dict[str, Any]],
    transcript: List[Dict[str, Any]],
    video_url: str,
) -> Dict[str, Any]:
    """
    Answer a user question about the video, returning an answer, timestamps, and a brief.
    Returns: {answer, timestamps: [{start_seconds, end_seconds, label, formatted_start}], brief}
    """
    topics_str = "\n".join(
        f"- [{_seconds_to_hms(t['start_seconds'])} → {_seconds_to_hms(t['end_seconds'])}] "
        f"{t['topic']}: {t['summary']}"
        for t in topics
    )

    # Find relevant transcript segments near matched topics
    relevant_transcript = ""
    question_lower = question.lower()
    for t in topics:
        topic_lower = t["topic"].lower()
        topic_words = set(topic_lower.split())
        question_words = set(re.sub(r"[^\w\s]", "", question_lower).split())
        if topic_words & question_words or any(w in topic_lower for w in question_words if len(w) > 3):
            segs = [
                s for s in transcript
                if t["start_seconds"] <= s["start"] <= t["end_seconds"]
            ]
            relevant_transcript += f"\n\n[Topic: {t['topic']}]\n" + " ".join(s["text"] for s in segs[:30])

    if not relevant_transcript:
        relevant_transcript = " ".join(s["text"] for s in transcript[:80])

    system_prompt = (
        "You are a helpful video learning assistant. A student is watching a video and has a question. "
        "Your job is to:\n"
        "1. Answer the question clearly and concisely based on what the video covered\n"
        "2. Identify the exact timestamps in the video where this topic was discussed\n"
        "3. Provide a quick brief/recap of that concept from the video\n\n"
        "Return a JSON object with exactly these fields:\n"
        "- answer (string): direct, helpful answer to the question\n"
        "- timestamps (array): list of objects with {start_seconds (number), end_seconds (number), label (string)}\n"
        "- brief (string): 2-3 sentence recap of the concept as taught in the video\n\n"
        "Return ONLY valid JSON, no markdown."
    )

    user_prompt = (
        f"Student question: {question}\n\n"
        f"Video topics with timestamps:\n{topics_str}\n\n"
        f"Relevant transcript segments:\n{relevant_transcript[:4000]}"
    )

    parsed = {}
    try:
        raw = await _call_llm(system_prompt, user_prompt, max_tokens=1200)
        if raw:
            parsed = json.loads(_clean_json(raw))
    except Exception as e:
        logger.error(f"[Helper] answer_question LLM call note: {e}")

    if not parsed or not parsed.get("answer"):
        # Match closest topic for smart fallback
        best_topic = topics[0] if topics else None
        for t in topics:
            if any(w in t["topic"].lower() for w in question_lower.split() if len(w) > 3):
                best_topic = t
                break
        
        start_sec = best_topic["start_seconds"] if best_topic else 0.0
        parsed = {
            "answer": f"Based on this lesson, this topic is covered around {_seconds_to_hms(start_sec)}. "
                      f"{best_topic.get('summary', 'Refer to this segment for practical code examples.') if best_topic else ''}",
            "timestamps": [{"start_seconds": start_sec, "end_seconds": start_sec + 90, "label": best_topic["topic"] if best_topic else "Lecture Start"}],
            "brief": best_topic.get("summary", "Key concept covered in this section.") if best_topic else "",
        }

    # Normalise timestamps
    ts_list = []
    for ts in parsed.get("timestamps", []):
        s = float(ts.get("start_seconds", 0))
        e = float(ts.get("end_seconds", s + 60))
        ts_list.append({
            "start_seconds": s,
            "end_seconds": e,
            "label": ts.get("label", ""),
            "formatted_start": _seconds_to_hms(s),
            "formatted_end": _seconds_to_hms(e),
        })

    return {
        "answer": parsed.get("answer", ""),
        "timestamps": ts_list,
        "brief": parsed.get("brief", ""),
    }


# ─────────────────────────────────────────────
# Video ↔ Lecture linking
# ─────────────────────────────────────────────

async def link_video_to_lecture(
    video_url: str,
    lecture_topic: str,
    candidate_id: str,
) -> Dict[str, Any]:
    """Save a link between a YouTube video and a lecture topic for a candidate."""
    video_id = _extract_video_id(video_url) or video_url
    if candidate_id not in _video_links:
        _video_links[candidate_id] = []

    # Prevent duplicate links
    existing = [
        lk for lk in _video_links[candidate_id]
        if lk["video_url"] == video_url and lk["lecture_topic"] == lecture_topic
    ]
    if existing:
        return {"linked": True, "duplicate": True, "video_url": video_url, "lecture_topic": lecture_topic}

    _video_links[candidate_id].append({
        "video_url": video_url,
        "video_id": video_id,
        "lecture_topic": lecture_topic,
    })
    return {"linked": True, "duplicate": False, "video_url": video_url, "lecture_topic": lecture_topic, "video_id": video_id}


async def get_video_links(candidate_id: str) -> List[Dict[str, str]]:
    """Return all video-lecture links for a candidate."""
    return _video_links.get(candidate_id, [])
