"""
Best Fit Service.
Iterates through all seeded companies, executes talent check scoring,
and returns sorted BestFitRanking list.
"""

import asyncio
from typing import Any
from app.models.contract import BestFitRanking, CulturePreferences
from app.services.talent_check_service import run_talent_check, COMPANY_BENCHMARKS

SEEDED_COMPANIES_BENCHMARKS = [
    {
        "id": c_data["company_id"],
        "name": c_data["company_name"],
        "company_id": c_data["company_id"],
        "company_name": c_data["company_name"],
        "benchmarks": c_data.get("required_levels", {}),
        "culture": c_data.get("culture_vector", {}),
        "required_levels": c_data.get("required_levels", {}),
        "culture_vector": c_data.get("culture_vector", {}),
    }
    for c_data in COMPANY_BENCHMARKS.values()
]
__all__ = ["compute_best_fit_rankings", "COMPANY_BENCHMARKS", "SEEDED_COMPANIES_BENCHMARKS"]


async def compute_best_fit_rankings(
    candidate_skills: list[dict],
    culture_preferences: CulturePreferences,
) -> list[BestFitRanking]:
    """
    Evaluate candidate profile across all companies and return ranked fits.

    Args:
        candidate_skills: List of candidate skill dicts in RADIX format.
        culture_preferences: Candidate culture preference instance.

    Returns:
        List of BestFitRanking sorted by overall_fit_score descending.
    """
    tasks = [
        run_talent_check(
            profile_id="best-fit",
            company_id=company_id,
            candidate_skills=candidate_skills,
            culture_preferences=culture_preferences,
        )
        for company_id in COMPANY_BENCHMARKS.keys()
    ]

    results = await asyncio.gather(*tasks, return_exceptions=True)

    rankings: list[BestFitRanking] = []

    for result in results:
        if isinstance(result, Exception):
            continue
        rankings.append(
            BestFitRanking(
                company_id=result.company_id,
                company_name=result.company_name,
                rank=0,
                overall_fit_score=result.overall_readiness_score,
                skill_score=result.skill_readiness_score,
                culture_score=result.culture_fit_score,
                top_strengths=[
                    item.category_code
                    for item in result.skillset_gap
                    if not item.gap
                ][:3],
                top_gaps=result.top_gap_categories[:3],
            )
        )

    rankings.sort(key=lambda r: r.overall_fit_score, reverse=True)

    for idx, item in enumerate(rankings):
        item.rank = idx + 1

    return rankings
