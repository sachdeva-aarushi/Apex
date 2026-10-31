"""
Voice Mock Interview Router.
Exposes endpoints for starting sessions, streaming conversational turns,
and retrieving candidate session records.
"""

import logging
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.models.contract import (
    InterviewSession,
    StartInterviewRequest,
    StartInterviewResponse,
    RespondRequest,
    RespondResponse,
)
from app.services.interview_service import (
    start_interview_session,
    process_candidate_response,
    get_session,
    get_candidate_sessions,
)
from app.utils.auth_middleware import get_current_candidate_id

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/interview", tags=["Interview"])


@router.post("/start", response_model=StartInterviewResponse)
async def start_interview(
    request: StartInterviewRequest,
    candidate_id: str = Depends(get_current_candidate_id),
) -> StartInterviewResponse:
    """
    Initializes a voice mock interview session with tailored persona and opening question.
    """
    try:
        cid = candidate_id or "demo-candidate-123e4567-e89b"
        session, intro_and_first_q, _ = await start_interview_session(request, cid)
        return StartInterviewResponse(
            session_id=session.session_id,
            first_question=intro_and_first_q,
            interviewer_intro="Hi, I'm Alex. Let's begin your interview.",
            target_role=session.target_role,
            target_company=session.target_company,
        )
    except Exception as exc:
        logger.error("Failed to start interview session: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unable to start interview session: {str(exc)}",
        )


@router.post("/respond", response_model=RespondResponse)
async def respond_to_interview(
    body: RespondRequest,
) -> RespondResponse:
    """
    Submits a candidate's verbal or text answer and retrieves the interviewer's next turn.
    """
    try:
        return await process_candidate_response(
            session_id=body.session_id,
            candidate_answer=body.candidate_answer,
        )
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(val_err),
        )
    except RuntimeError as r_err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(r_err),
        )
    except Exception as exc:
        logger.error("Error processing interview response: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process response: {str(exc)}",
        )


@router.get("/sessions/{candidate_id}", response_model=List[InterviewSession])
async def list_candidate_sessions(
    candidate_id: str,
) -> List[InterviewSession]:
    """
    Retrieves all past interview sessions for a candidate.
    """
    sessions = get_candidate_sessions(candidate_id)
    # Exclude system_prompt from output payload
    sanitized = []
    for s in sessions:
        s_dict = s.model_dump()
        s_dict.pop("system_prompt", None)
        sanitized.append(InterviewSession(**s_dict))
    return sanitized


@router.get("/session/{session_id}", response_model=InterviewSession)
async def get_single_session(
    session_id: str,
) -> InterviewSession:
    """
    Retrieves full details and transcripts for a specific interview session.
    """
    session = get_session(session_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Interview session '{session_id}' not found.",
        )
    s_dict = session.model_dump()
    s_dict.pop("system_prompt", None)
    return InterviewSession(**s_dict)

