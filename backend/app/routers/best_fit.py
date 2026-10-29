"""Best fit ranking router."""

import asyncio
import logging
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.db.supabase_client import get_supabase_client
from app.models.contract import CandidateProfile, CulturePreferences, Skill
from app.services.talent_check_service import COMPANY_BENCHMARKS, run_talent_check
from app.utils.auth_middleware import get_current_candidate_id

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/best-fit", tags=["Best Fit"])


class BestFitRequest(BaseModel):
    """Payload schema for evaluating best fit across all benchmark companies."""

    candidate_skills: list[Skill] = Field(default_factory=list, description="Candidate skills")
    culture_preferences: CulturePreferences = Field(
        default_factory=CulturePreferences, description="Candidate culture preferences"
    )


@router.post("")
async def evaluate_best_fit(
    body: BestFitRequest,
    candidate_id: str = Depends(get_current_candidate_id),
) -> list[dict[str, Any]]:
    """Evaluates candidate fit across all available benchmark companies concurrently.

    Args:
        body: BestFitRequest containing candidate skills and culture preferences.
        candidate_id: Authenticated candidate ID.

    Returns:
        List of ranked company results sorted by overall_readiness_score descending.
    """
    try:
        try:
            db = get_supabase_client()
        except Exception as db_exc:
            logger.warning("Could not obtain database client: %s", db_exc)
            db = None

        skill_dicts = [s.model_dump() for s in body.candidate_skills]

        tasks = [
            run_talent_check(
                profile_id=candidate_id,
                company_id=comp_id,
                candidate_skills=skill_dicts,
                culture_preferences=body.culture_preferences,
                db_client=db,
            )
            for comp_id in COMPANY_BENCHMARKS.keys()
        ]

        results = await asyncio.gather(*tasks, return_exceptions=True)

        ranked: list[dict[str, Any]] = []
        for res in results:
            if isinstance(res, Exception):
                logger.warning("Talent check task failed during best fit evaluation: %s", res)
                continue
            gaps_list = getattr(res, "gaps", []) or []
            gaps_sorted = sorted([g for g in gaps_list if getattr(g, "gap_delta", 0) < 0], key=lambda x: getattr(x, "gap_delta", 0))
            strengths_sorted = sorted([g for g in gaps_list if getattr(g, "gap_delta", 0) >= 0], key=lambda x: getattr(x, "gap_delta", 0), reverse=True)

            top_gaps = [getattr(g, "category", "General") for g in gaps_sorted[:3]] or ["None"]
            top_strengths = [getattr(g, "category", "General") for g in strengths_sorted[:3]] or ["Core Competencies"]

            ranked.append(
                {
                    "company_id": res.company_id,
                    "company_name": res.company_name,
                    "rank": 0,
                    "overall_fit_score": res.overall_readiness_score,
                    "skill_score": res.skill_readiness_score,
                    "culture_score": res.culture_fit_score,
                    "overall_readiness_score": res.overall_readiness_score,
                    "skill_readiness_score": res.skill_readiness_score,
                    "culture_fit_score": res.culture_fit_score,
                    "readiness_label": getattr(res, "readiness_label", "Good Match"),
                    "top_strengths": top_strengths,
                    "top_gaps": top_gaps,
                }
            )

        ranked.sort(key=lambda item: item["overall_fit_score"], reverse=True)
        for idx, item in enumerate(ranked, 1):
            item["rank"] = idx
        return ranked
    except Exception as exc:
        logger.error("Error computing best fit: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to evaluate best fit rankings: {str(exc)}",
        )


@router.get("/{candidate_id}")
async def get_candidate_best_fit(
    candidate_id: str,
    auth_candidate_id: str = Depends(get_current_candidate_id),
) -> list[dict[str, Any]]:
    """Evaluates best fit rankings using an existing stored candidate profile.

    Args:
        candidate_id: Candidate identifier from path parameter.
        auth_candidate_id: Authenticated candidate ID.

    Returns:
        Ranked list of companies suited for the candidate.
    """
    try:
        db = get_supabase_client()
        res = (
            db.table("profiles")
            .select("*")
            .eq("candidate_id", candidate_id)
            .execute()
        )
        if not res.data or len(res.data) == 0:
            # Fall back to demo profile
            res = (
                db.table("profiles")
                .select("*")
                .eq("candidate_id", "demo-candidate-123e4567-e89b")
                .execute()
            )
        if not res.data or len(res.data) == 0:
            profile = CandidateProfile(candidate_id=candidate_id)
        else:
            profile = CandidateProfile.model_validate(res.data[0])
        request_body = BestFitRequest(
            candidate_skills=profile.skills,
            culture_preferences=profile.culture_preferences,
        )
        return await evaluate_best_fit(body=request_body, candidate_id=candidate_id)
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Error fetching best fit for candidate %s: %s", candidate_id, exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve candidate best fit: {str(exc)}",
        )
