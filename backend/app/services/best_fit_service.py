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
        **c_data,
        "id": c_data.get("company_id", k),
        "name": c_data.get("company_name", ""),
        "benchmarks": c_data.get("required_levels", {}),
        "culture": c_data.get("culture_vector", {}),
        "required_levels": c_data.get("required_levels", {}),
        "culture_vector": c_data.get("culture_vector", {}),
    }
    for k, c_data in COMPANY_BENCHMARKS.items()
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
        culture_preferences: CulturePreferences model.

    Returns:
        Sorted list of BestFitRanking items (highest match_percentage first).
    """
    tasks = [
        run_talent_check(
            company_id=company_data["company_id"],
            candidate_skills=candidate_skills,
            culture_preferences=culture_preferences,
        )
        for company_data in COMPANY_BENCHMARKS.values()
    ]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    rankings: list[BestFitRanking] = []
    for company_data, result in zip(COMPANY_BENCHMARKS.values(), results):
        if isinstance(result, Exception):
            continue

        rankings.append(
            BestFitRanking(
                company_id=result.company_id,
                company_name=result.company_name,
                overall_fit_score=result.overall_match_score,
                skill_score=result.skill_match_score,
                culture_score=result.culture_fit_score,
                top_strengths=result.top_strengths,
                top_gaps=result.top_gaps,
            )
        )

    # Sort descending by overall_fit_score
    rankings.sort(key=lambda r: r.overall_fit_score, reverse=True)

    # Assign ranks 1..N
    for rank_idx, ranking in enumerate(rankings, start=1):
        ranking.rank = rank_idx

    return rankings
