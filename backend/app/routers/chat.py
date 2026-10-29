"""
Chat Router for AI Career Advisor.
Accepts message, streams conversational responses with candidate context.
"""

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from ..services.chat_service import generate_chat_response_stream
from ..utils.auth_middleware import get_current_candidate_id

router = APIRouter(prefix="/chat", tags=["AI Career Advisor"])


class ChatRequest(BaseModel):
    session_id: str = Field(..., description="Unique chat session or thread UUID")
    message: str = Field(..., description="Candidate user message text")
    candidate_id: str = Field(default="demo-candidate-123", description="Target candidate profile identifier")


@router.post("")
async def send_chat_message(
    payload: ChatRequest,
    auth_candidate_id: str = Depends(get_current_candidate_id)
) -> StreamingResponse:
    """
    Stream conversational AI career guidance tokens back to the frontend.
    """
    effective_candidate_id = payload.candidate_id or auth_candidate_id

    async def event_generator():
        async for chunk in generate_chat_response_stream(
            session_id=payload.session_id,
            message=payload.message,
            candidate_id=effective_candidate_id
        ):
            yield chunk

    return StreamingResponse(event_generator(), media_type="text/plain")
