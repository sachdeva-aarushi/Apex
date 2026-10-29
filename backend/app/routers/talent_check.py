"""Talent check router."""

import logging
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.db.supabase_client import get_supabase_client
from app.models.contract import CulturePreferences, Skill, TalentCheckResult
from app.services.talent_check_service import COMPANY_BENCHMARKS, run_talent_check
from app.utils.auth_middleware import get_current_candidate_id

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/talent-check", tags=["Talent Check"])


class TalentCheckRequest(BaseModel):
    """Payload schema for running talent check against a target company."""

    profile_id: str = Field(..., description="Candidate profile identifier")
    company_id: str = Field(..., description="Target company identifier")
    candidate_skills: list[Skill] = Field(default_factory=list, description="Candidate skill list")
    culture_preferences: CulturePreferences = Field(
        default_factory=CulturePreferences, description="Candidate culture preferences"
    )


@router.post("", response_model=TalentCheckResult)
async def execute_talent_check(
    body: TalentCheckRequest,
    candidate_id: str = Depends(get_current_candidate_id),
) -> TalentCheckResult:
    """Evaluates candidate skill readiness and culture fit against target company benchmarks.

    Args:
        body: TalentCheckRequest payload.
        candidate_id: Authenticated candidate ID.

    Returns:
        TalentCheckResult containing readiness scores and gap breakdowns.
    """
    try:
        try:
            db = get_supabase_client()
        except Exception as db_exc:
            logger.warning("Could not obtain database client: %s", db_exc)
            db = None

        skill_dicts = [s.model_dump() for s in body.candidate_skills]

        return await run_talent_check(
            profile_id=body.profile_id,
            company_id=body.company_id,
            candidate_skills=skill_dicts,
            culture_preferences=body.culture_preferences,
            db_client=db,
        )
    except Exception as exc:
        logger.error("Error running talent check: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to execute talent check: {str(exc)}",
        )


@router.get("/companies")
async def get_available_companies() -> list[dict[str, str]]:
    """Lists all available benchmark company identifiers and human-readable names.

    Returns:
        List of dictionaries with company_id and company_name keys.
    """
    try:
        return [
            {
                "company_id": comp["company_id"],
                "company_name": comp.get("company_name", comp["company_id"].title()),
            }
            for comp in COMPANY_BENCHMARKS.values()
        ]
    except Exception as exc:
        logger.error("Error retrieving benchmark companies: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve company list: {str(exc)}",
        )
