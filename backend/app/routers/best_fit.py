"""
Best Fit Rankings Router.
Returns ranked list of companies suited for candidate profile.
"""

from typing import List
from fastapi import APIRouter, Depends
from ..db.queries import get_candidate_profile_by_id
from ..models.contract import BestFitRanking
from ..services.best_fit_service import compute_best_fit_rankings
from ..utils.auth_middleware import get_current_candidate_id

router = APIRouter(prefix="/best-fit", tags=["Best Fit Intelligence"])


@router.get("/{candidate_id}", response_model=List[BestFitRanking])
async def get_best_fit_rankings(
    candidate_id: str,
    auth_candidate_id: str = Depends(get_current_candidate_id)
) -> List[BestFitRanking]:
    """
    Evaluates candidate profile across all target companies and returns ordered rankings.
    """
    profile = get_candidate_profile_by_id(candidate_id)
    skills = {
        "frontend": 7, "backend": 8, "cloud_devops": 7, "database": 7,
        "ml_ai": 6, "data_engineering": 6, "system_design": 7, "security": 6,
        "testing_qa": 7, "algorithms": 8, "leadership": 7, "product_thinking": 7
    }
    culture = {
        "burnout_tolerance": 6, "remote_preference": 7, "collaboration_level": 8,
        "pace_of_work": 7, "innovation_appetite": 8
    }

    if profile:
        if profile.get("skill_levels"):
            skills = profile["skill_levels"]
        if profile.get("culture_preferences"):
            culture = profile["culture_preferences"]

    rankings = compute_best_fit_rankings(skills, culture)
    return rankings
