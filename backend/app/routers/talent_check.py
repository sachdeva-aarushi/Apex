"""
Talent Check Router.
Accepts profile_id and company_id, evaluates 12-category readiness, and returns TalentCheckResult.
"""

from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from ..db.queries import get_profile_by_pk, save_talent_check_result
from ..models.contract import TalentCheckResult
from ..services.best_fit_service import SEEDED_COMPANIES_BENCHMARKS
from ..services.talent_check_service import evaluate_talent_readiness
from ..utils.auth_middleware import get_current_candidate_id

router = APIRouter(prefix="/talent-check", tags=["Talent Check"])


class TalentCheckRequest(BaseModel):
    profile_id: str = Field(..., description="Candidate profile ID")
    company_id: str = Field(..., description="Target company identifier (e.g. google, microsoft)")


@router.post("", response_model=TalentCheckResult)
async def run_talent_check(
    request: TalentCheckRequest,
    candidate_id: str = Depends(get_current_candidate_id)
) -> TalentCheckResult:
    """
    Execute talent check readiness evaluation comparing candidate profile to company benchmark.
    """
    # Fetch company benchmark
    company_meta = next((c for c in SEEDED_COMPANIES_BENCHMARKS if c["id"] == request.company_id), None)
    if not company_meta:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Company '{request.company_id}' not found in benchmark records."
        )

    # Fetch candidate profile or use fallback baseline
    profile_skills = {
        "frontend": 7, "backend": 8, "cloud_devops": 7, "database": 7,
        "ml_ai": 6, "data_engineering": 6, "system_design": 7, "security": 6,
        "testing_qa": 7, "algorithms": 8, "leadership": 7, "product_thinking": 7
    }
    profile_culture = {
        "burnout_tolerance": 6, "remote_preference": 7, "collaboration_level": 8,
        "pace_of_work": 7, "innovation_appetite": 8
    }

    profile_row = get_profile_by_pk(request.profile_id)
    if profile_row:
        if "skill_levels" in profile_row and profile_row["skill_levels"]:
            profile_skills = profile_row["skill_levels"]
        if "culture_preferences" in profile_row and profile_row["culture_preferences"]:
            profile_culture = profile_row["culture_preferences"]

    result = evaluate_talent_readiness(
        profile_skills=profile_skills,
        profile_culture=profile_culture,
        company_id=company_meta["id"],
        company_name=company_meta["name"],
        company_benchmarks=company_meta["benchmarks"],
        company_culture=company_meta["culture"]
    )

    # Persist result
    try:
        save_talent_check_result({
            "profile_id": request.profile_id,
            "company_id": request.company_id,
            "overall_readiness": result.overall_readiness_score,
            "skill_readiness": result.skill_readiness_score,
            "culture_fit": result.culture_fit_score,
            "radar_data": [r.model_dump() for r in result.radar_data]
        })
    except Exception:
        pass

    return result
