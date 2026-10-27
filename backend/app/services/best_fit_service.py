"""
Best Fit Service.
Iterates through all seeded companies, executes lightweight talent check scoring,
and returns sorted BestFitRanking list.
"""

from typing import Any, Dict, List
from ..models.contract import BestFitRanking
from ..services.talent_check_service import evaluate_talent_readiness

SEEDED_COMPANIES_BENCHMARKS = [
    {
        "id": "google",
        "name": "Google",
        "benchmarks": {
            "frontend": 7, "backend": 9, "cloud_devops": 8, "database": 8,
            "ml_ai": 8, "data_engineering": 8, "system_design": 9, "security": 8,
            "testing_qa": 9, "algorithms": 10, "leadership": 8, "product_thinking": 7
        },
        "culture": {
            "burnout_tolerance": 7, "remote_preference": 5, "collaboration_level": 9,
            "pace_of_work": 8, "innovation_appetite": 9
        }
    },
    {
        "id": "microsoft",
        "name": "Microsoft",
        "benchmarks": {
            "frontend": 8, "backend": 9, "cloud_devops": 9, "database": 8,
            "ml_ai": 8, "data_engineering": 7, "system_design": 8, "security": 9,
            "testing_qa": 8, "algorithms": 8, "leadership": 8, "product_thinking": 8
        },
        "culture": {
            "burnout_tolerance": 6, "remote_preference": 7, "collaboration_level": 9,
            "pace_of_work": 7, "innovation_appetite": 8
        }
    },
    {
        "id": "oracle",
        "name": "Oracle",
        "benchmarks": {
            "frontend": 6, "backend": 8, "cloud_devops": 8, "database": 10,
            "ml_ai": 6, "data_engineering": 8, "system_design": 8, "security": 9,
            "testing_qa": 8, "algorithms": 7, "leadership": 7, "product_thinking": 6
        },
        "culture": {
            "burnout_tolerance": 7, "remote_preference": 6, "collaboration_level": 7,
            "pace_of_work": 7, "innovation_appetite": 7
        }
    },
    {
        "id": "amazon",
        "name": "Amazon",
        "benchmarks": {
            "frontend": 7, "backend": 9, "cloud_devops": 10, "database": 9,
            "ml_ai": 7, "data_engineering": 8, "system_design": 9, "security": 8,
            "testing_qa": 8, "algorithms": 9, "leadership": 10, "product_thinking": 9
        },
        "culture": {
            "burnout_tolerance": 9, "remote_preference": 4, "collaboration_level": 8,
            "pace_of_work": 10, "innovation_appetite": 9
        }
    },
    {
        "id": "meta",
        "name": "Meta",
        "benchmarks": {
            "frontend": 9, "backend": 9, "cloud_devops": 8, "database": 8,
            "ml_ai": 9, "data_engineering": 8, "system_design": 9, "security": 7,
            "testing_qa": 7, "algorithms": 9, "leadership": 8, "product_thinking": 9
        },
        "culture": {
            "burnout_tolerance": 8, "remote_preference": 6, "collaboration_level": 8,
            "pace_of_work": 9, "innovation_appetite": 10
        }
    }
]


def compute_best_fit_rankings(
    profile_skills: Dict[str, int],
    profile_culture: Dict[str, Any]
) -> List[BestFitRanking]:
    """
    Evaluate candidate profile across all seeded companies and return ranked fits.
    """
    rankings: List[BestFitRanking] = []

    for comp in SEEDED_COMPANIES_BENCHMARKS:
        res = evaluate_talent_readiness(
            profile_skills=profile_skills,
            profile_culture=profile_culture,
            company_id=comp["id"],
            company_name=comp["name"],
            company_benchmarks=comp["benchmarks"],
            company_culture=comp["culture"],
        )

        strengths = [g.category_name for g in res.radar_data if g.gap >= 0]
        gaps = [g.category for g in res.gaps]

        rankings.append(BestFitRanking(
            company_id=comp["id"],
            company_name=comp["name"],
            rank=0,  # Assigned after sorting
            overall_fit_score=res.overall_readiness_score,
            skill_score=res.skill_readiness_score,
            culture_score=res.culture_fit_score,
            top_strengths=strengths[:3],
            top_gaps=gaps[:3]
        ))

    # Sort descending by overall_fit_score
    rankings.sort(key=lambda r: r.overall_fit_score, reverse=True)

    # Assign sequential ranks
    for idx, item in enumerate(rankings):
        item.rank = idx + 1

    return rankings
