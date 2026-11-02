"""Skill match router."""

import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.models.contract import Skill, SkillMatchResult
from app.services.embedding_service import get_embedding_service
from app.services.skill_match_service import run_skill_match
from app.utils.auth_middleware import get_current_candidate_id

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/skill-match", tags=["Skill Match"])


class SkillMatchRequest(BaseModel):
    """Payload schema for skill match requests."""

    candidate_skills: list[Skill] = Field(..., description="List of candidate skills")
    jd_skills: list[Skill] = Field(..., description="List of JD required skills")
    jd_id: Optional[str] = Field(default=None, description="Optional job description ID")
    candidate_id: Optional[str] = Field(default=None, description="Optional candidate ID")


@router.post("", response_model=SkillMatchResult)
async def match_skills(
    body: SkillMatchRequest,
    candidate_id: str = Depends(get_current_candidate_id),
) -> SkillMatchResult:
    """Matches candidate skills against JD requirements via exact and semantic strategies.

    Args:
        body: SkillMatchRequest payload.
        candidate_id: Authenticated candidate ID.

    Returns:
        SkillMatchResult with computed score and gap recommendations.
    """
    try:
        embedding_svc = get_embedding_service()
        result = await run_skill_match(
            candidate_skills=body.candidate_skills,
            jd_skills=body.jd_skills,
            embedding_svc=embedding_svc,
        )

        if body.jd_id:
            result.jd_id = body.jd_id

        return result
    except Exception as exc:
        logger.error("Error executing skill match: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to execute skill match: {str(exc)}",
        )
