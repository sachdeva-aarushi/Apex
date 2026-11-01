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
NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1"

# Ordered list of NVIDIA NIM free-tier models to try
NIM_MODELS = [
    "meta/llama-3.3-70b-instruct",
    "meta/llama-3.1-8b-instruct",
    "mistralai/mistral-7b-instruct-v0.3",
    "microsoft/phi-3-mini-128k-instruct",
    "google/gemma-3-4b-it",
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


def _chunk_transcript(transcript: List[Dict[str, Any]], max_chars: int = 6000) -> List[str]:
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
                text = text[arr_start: end + 1]
        elif obj_start != -1:
            end = text.rfind("}")
            if end != -1:
                text = text[obj_start: end + 1]
    # Remove trailing commas
    text = re.sub(r",\s*([\}\]])", r"\1", text)
    return text


# ─────────────────────────────────────────────
# NVIDIA NIM LLM call (with model fallback)
# ─────────────────────────────────────────────

async def _call_nim(system_prompt: str, user_prompt: str, max_tokens: int = 2048) -> str:
    """Call NVIDIA NIM with automatic model fallback. Returns raw text."""
    if not NVIDIA_API_KEY:
        raise RuntimeError("NVIDIA_API_KEY not configured")

    payload = {
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "max_tokens": max_tokens,
        "temperature": 0.3,
        "stream": False,
    }

    headers = {
        "Authorization": f"Bearer {NVIDIA_API_KEY}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }

    last_error: Optional[Exception] = None
    async with httpx.AsyncClient(timeout=60.0) as client:
        for model in NIM_MODELS:
            try:
                payload["model"] = model
                r = await client.post(
                    f"{NVIDIA_BASE_URL}/chat/completions",
                    json=payload,
                    headers=headers,
                )
                if r.status_code == 200:
                    data = r.json()
                    text = data["choices"][0]["message"]["content"]
                    logger.info(f"[Helper] NIM call succeeded with model={model}")
                    return text
                else:
                    logger.warning(f"[Helper] NIM model {model} returned {r.status_code}: {r.text[:200]}")
            except Exception as e:
                logger.warning(f"[Helper] NIM model {model} error: {e}")
                last_error = e

    raise RuntimeError(f"All NIM models failed. Last error: {last_error}")


# ─────────────────────────────────────────────
# Core service functions
# ─────────────────────────────────────────────

async def fetch_transcript(video_url: str) -> Dict[str, Any]:
    """
    Fetch the YouTube transcript for the given URL using youtube-transcript-api.
    Returns: {video_id, raw_transcript: [{text, start, duration}], total_segments}
    """
    video_id = _extract_video_id(video_url)
    if not video_id:
        raise ValueError(f"Could not extract a valid YouTube video ID from: {video_url!r}")

    try:
        from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled, NoTranscriptFound
        transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
    except Exception as e:
        raise RuntimeError(f"Failed to fetch transcript for video {video_id}: {e}")

    return {
        "video_id": video_id,
        "raw_transcript": transcript_list,
        "total_segments": len(transcript_list),
    }


async def extract_topics(transcript: List[Dict[str, Any]], video_id: str) -> List[Dict[str, Any]]:
    """
    Send transcript chunks to NVIDIA NIM and extract topics with timestamps.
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

    for i, chunk in enumerate(chunks[:6]):  # cap at 6 chunks to avoid rate limits
        user_prompt = (
            f"Analyze this transcript chunk (chunk {i+1}/{len(chunks)}) and identify all distinct topics discussed. "
            f"Timestamps are in [MM:SS] or [HH:MM:SS] format — convert them to total seconds.\n\n"
            f"Transcript:\n{chunk}"
        )
        try:
            raw = await _call_nim(system_prompt, user_prompt, max_tokens=1500)
            parsed = json.loads(_clean_json(raw))
            if isinstance(parsed, list):
                all_topics.extend(parsed)
        except Exception as e:
            logger.warning(f"[Helper] Topic extraction chunk {i+1} failed: {e}")

    # Deduplicate by topic name (case-insensitive)
    seen: set = set()
    unique_topics: List[Dict[str, Any]] = []
    for t in all_topics:
        key = str(t.get("topic", "")).lower().strip()
        if key and key not in seen:
            seen.add(key)
            unique_topics.append({
                "topic": t.get("topic", "Unknown"),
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
    # Build context string from topics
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
        # Simple keyword overlap check
        topic_words = set(topic_lower.split())
        question_words = set(re.sub(r"[^\w\s]", "", question_lower).split())
        if topic_words & question_words or any(w in topic_lower for w in question_words if len(w) > 3):
            # Grab transcript segments in this topic's time range
            segs = [
                s for s in transcript
                if t["start_seconds"] <= s["start"] <= t["end_seconds"]
            ]
            relevant_transcript += f"\n\n[Topic: {t['topic']}]\n" + " ".join(s["text"] for s in segs[:30])

    if not relevant_transcript:
        # Fall back to first 3000 chars of transcript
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

    try:
        raw = await _call_nim(system_prompt, user_prompt, max_tokens=1200)
        parsed = json.loads(_clean_json(raw))
    except Exception as e:
        logger.error(f"[Helper] answer_question LLM call failed: {e}")
        parsed = {
            "answer": "I had trouble processing your question. Please try again.",
            "timestamps": [],
            "brief": "",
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

