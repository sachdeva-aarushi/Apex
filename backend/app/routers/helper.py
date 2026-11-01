"""
The Helper — YouTube Video Learning Assistant Router.
Endpoints for transcription, topic extraction, Q&A, and video-lecture linking.
"""

import logging
from typing import List, Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from app.services.helper_service import (
    fetch_transcript,
    extract_topics,
    answer_question,
    link_video_to_lecture,
    get_video_links,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/helper", tags=["Helper"])


# ─── Request / Response Models ───────────────────────────────────────────────

class TranscribeRequest(BaseModel):
    video_url: str


class TopicEntry(BaseModel):
    topic: str
    start_seconds: float
    end_seconds: float
    summary: str


class TranscribeResponse(BaseModel):
    video_id: str
    total_segments: int
    topics: List[TopicEntry]
    # Raw transcript returned so the frontend can cache and send back in /ask
    raw_transcript: List[dict]


class AskHelperRequest(BaseModel):
    question: str
    video_url: str
    topics: List[TopicEntry]
    raw_transcript: List[dict]


class TimestampResult(BaseModel):
    start_seconds: float
    end_seconds: float
    label: str
    formatted_start: str
    formatted_end: str


class AskHelperResponse(BaseModel):
    answer: str
    timestamps: List[TimestampResult]
    brief: str


class LinkVideoRequest(BaseModel):
    video_url: str
    lecture_topic: str
    candidate_id: str = "demo-candidate"


class LinkVideoResponse(BaseModel):
    linked: bool
    duplicate: bool = False
    video_url: str
    lecture_topic: str
    video_id: Optional[str] = None


class VideoLink(BaseModel):
    video_url: str
    video_id: str
    lecture_topic: str


# ─── Endpoints ───────────────────────────────────────────────────────────────

@router.post("/transcribe", response_model=TranscribeResponse)
async def transcribe_video(request: TranscribeRequest) -> TranscribeResponse:
    """
    Fetch the YouTube transcript and extract topics + timestamps via NVIDIA NIM.
    This is the first step — call this when the user pastes a video URL.
    """
    try:
        result = await fetch_transcript(request.video_url)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))

    try:
        topics = await extract_topics(result["raw_transcript"], result["video_id"])
    except Exception as e:
        logger.warning(f"[Helper] Topic extraction failed, returning empty topics: {e}")
        topics = []

    return TranscribeResponse(
        video_id=result["video_id"],
        total_segments=result["total_segments"],
        topics=[TopicEntry(**t) for t in topics],
        raw_transcript=result["raw_transcript"],
    )


@router.post("/ask", response_model=AskHelperResponse)
async def ask_about_video(request: AskHelperRequest) -> AskHelperResponse:
    """
    Answer a question about the video using topic index + raw transcript.
    Returns the answer, relevant timestamps, and a brief recap.
    """
    if not request.question.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Question cannot be empty.")

    try:
        result = await answer_question(
            question=request.question,
            topics=[t.model_dump() for t in request.topics],
            transcript=request.raw_transcript,
            video_url=request.video_url,
        )
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))

    return AskHelperResponse(
        answer=result["answer"],
        timestamps=[TimestampResult(**ts) for ts in result["timestamps"]],
        brief=result["brief"],
    )


@router.post("/link", response_model=LinkVideoResponse)
async def link_video(request: LinkVideoRequest) -> LinkVideoResponse:
    """Save a connection between a YouTube video and a lecture/skill topic."""
    result = await link_video_to_lecture(
        video_url=request.video_url,
        lecture_topic=request.lecture_topic,
        candidate_id=request.candidate_id,
    )
    return LinkVideoResponse(**result)


@router.get("/links/{candidate_id}", response_model=List[VideoLink])
async def get_links(candidate_id: str) -> List[VideoLink]:
    """Return all video-lecture links saved for a candidate."""
    links = await get_video_links(candidate_id)
    return [VideoLink(**lk) for lk in links]

