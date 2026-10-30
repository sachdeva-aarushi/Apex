"""Talent check scoring service for candidate readiness and culture fit evaluation."""

import asyncio
import logging
import math
logger = logging.getLogger(__name__)
from typing import Any, Optional
from app.models.contract import (
    CulturePreferences,
    RadarCategoryScore,
    SkillGapItem,
    TalentCheckResult,
)
from app.utils.category_mapper import aggregate_radix_levels

RADIX_CATEGORIES: list[str] = [
    "COD",
    "DSA",
    "OOD",
    "APTI",
    "COMM",
    "AI",
    "CLOUD",
    "SQL",
    "SWE",
    "SYSD",
    "NETW",
    "OS",
]

COMPANY_BENCHMARKS: dict[str, dict[str, Any]] = {
    "google": {
        "company_id": "google",
        "company_name": "Google LLC",
        "required_levels": {
            "COD": 8,
            "DSA": 9,
            "OOD": 7,
            "APTI": 8,
            "COMM": 6,
            "AI": 7,
            "CLOUD": 6,
            "SQL": 6,
            "SWE": 8,
            "SYSD": 8,
            "NETW": 5,
            "OS": 6,
        },
        "culture_vector": {
            "burnout_risk_score": 7,
            "remote_friendliness": 6,
            "work_pace": 9,
            "team_size_score": 9,
            "learning_culture_score": 9,
            "work_life_balance_score": 5,
        },
    },
    "microsoft": {
        "company_id": "microsoft",
        "company_name": "Microsoft Corporation",
        "required_levels": {
            "COD": 8,
            "DSA": 8,
            "OOD": 8,
            "APTI": 7,
            "COMM": 8,
            "AI": 7,
            "CLOUD": 9,
            "SQL": 7,
            "SWE": 8,
            "SYSD": 8,
            "NETW": 6,
            "OS": 7,
        },
        "culture_vector": {
            "burnout_risk_score": 6,
            "remote_friendliness": 7,
            "work_pace": 7,
            "team_size_score": 9,
            "learning_culture_score": 8,
            "work_life_balance_score": 7,
        },
    },
    "oracle": {
        "company_id": "oracle",
        "company_name": "Oracle Corporation",
        "required_levels": {
            "COD": 7,
            "DSA": 7,
            "OOD": 8,
            "APTI": 6,
            "COMM": 6,
            "AI": 6,
            "CLOUD": 8,
            "SQL": 9,
            "SWE": 8,
            "SYSD": 8,
            "NETW": 6,
            "OS": 7,
        },
        "culture_vector": {
            "burnout_risk_score": 6,
            "remote_friendliness": 6,
            "work_pace": 7,
            "team_size_score": 8,
            "learning_culture_score": 7,
            "work_life_balance_score": 7,
        },
    },
    "amazon": {
        "company_id": "amazon",
        "company_name": "Amazon.com, Inc.",
        "required_levels": {
            "COD": 8,
            "DSA": 8,
            "OOD": 8,
            "APTI": 8,
            "COMM": 7,
            "AI": 6,
            "CLOUD": 9,
            "SQL": 7,
            "SWE": 9,
            "SYSD": 9,
            "NETW": 7,
            "OS": 7,
        },
        "culture_vector": {
            "burnout_risk_score": 9,
            "remote_friendliness": 4,
            "work_pace": 10,
            "team_size_score": 8,
            "learning_culture_score": 8,
            "work_life_balance_score": 4,
        },
    },
    "meta": {
        "company_id": "meta",
        "company_name": "Meta Platforms, Inc.",
        "required_levels": {
            "COD": 9,
            "DSA": 9,
            "OOD": 8,
            "APTI": 8,
            "COMM": 7,
            "AI": 8,
            "CLOUD": 7,
            "SQL": 7,
            "SWE": 8,
            "SYSD": 9,
            "NETW": 6,
            "OS": 7,
        },
        "culture_vector": {
            "burnout_risk_score": 8,
            "remote_friendliness": 6,
            "work_pace": 9,
            "team_size_score": 8,
            "learning_culture_score": 8,
            "work_life_balance_score": 5,
        },
    },
}


def compute_skill_readiness(
    candidate_levels: dict[str, float],
    required_levels: dict[str, int],
) -> tuple[float, list[SkillGapItem]]:
    """Computes candidate skill readiness score and per-category gap items.

    Args:
        candidate_levels: Mapping of RADIX category codes to candidate proficiency levels.
        required_levels: Mapping of RADIX category codes to company benchmark levels.

    Returns:
        A tuple of (skill_readiness_score, list_of_gap_items).
    """
    category_scores: list[float] = []
    gap_items: list[SkillGapItem] = []

    for cat in RADIX_CATEGORIES:
        cand_level_raw = candidate_levels.get(cat, 0.0)
        req_level = required_levels.get(cat, 0)

        cand_level_int = int(round(cand_level_raw))

        if req_level == 0:
            cat_score = 1.0
        else:
            cat_score = min(cand_level_raw / req_level, 1.0)
        category_scores.append(cat_score)

        if cand_level_raw < req_level:
            is_gap = True
            magnitude = req_level - cand_level_int
            delta = cand_level_int - req_level
        else:
            is_gap = False
            magnitude = 0
            delta = cand_level_int - req_level

        gap_items.append(

            SkillGapItem(

                category=cat,

                required_level=req_level,

                current_level=cand_level_int,

                gap_delta=delta,

            )

        )


    mean_score = sum(category_scores) / len(category_scores) if category_scores else 0.0
    readiness_score = round(mean_score * 100.0, 2)
    return readiness_score, gap_items


def compute_culture_fit(
    preferences: CulturePreferences,
    culture_vector: dict[str, int],
) -> float:
    """Computes candidate culture fit percentage against company culture vector.

    Args:
        preferences: Candidate's CulturePreferences instance.
        culture_vector: Dict containing company culture dimension scores.

    Returns:
        Culture fit percentage rounded to 2 decimal places.
    """
    cand_vec = [
        float(getattr(preferences, "burnout_tolerance", 5)),
        float(getattr(preferences, "remote_preference", 5)),
        float(getattr(preferences, "pace_preference", 5)),
        float(getattr(preferences, "team_size_preference", 5)),
        float(getattr(preferences, "learning_culture_importance", 8)),
        float(getattr(preferences, "work_life_balance_priority", 7)),
    ]

    comp_vec = [
        float(culture_vector.get("burnout_risk_score", 5)),
        float(culture_vector.get("remote_friendliness", 5)),
        float(culture_vector.get("work_pace", 5)),
        float(culture_vector.get("team_size_score", 5)),
        float(culture_vector.get("learning_culture_score", 5)),
        float(culture_vector.get("work_life_balance_score", 5)),
    ]

    dot_product = sum(a * b for a, b in zip(cand_vec, comp_vec))
    norm_a = math.sqrt(sum(a * a for a in cand_vec))
    norm_b = math.sqrt(sum(b * b for b in comp_vec))

    if norm_a == 0.0 or norm_b == 0.0:
        return 50.0

    similarity = dot_product / (norm_a * norm_b)
    fit_score = max(0.0, min(1.0, similarity)) * 100.0
    return round(fit_score, 2)


def get_readiness_label(overall_score: float) -> str:
    """Returns human-readable readiness label corresponding to overall readiness score.

    Args:
        overall_score: Combined readiness score on a 0-100 scale.

    Returns:
        Human-readable match classification string.
    """
    if overall_score >= 85.0:
        return "Strong Match"
    if overall_score >= 70.0:
        return "Good Match"
    if overall_score >= 55.0:
        return "Partial Match"
    if overall_score >= 40.0:
        return "Needs Work"
    return "Not Ready Yet"


async def run_talent_check(
    profile_id: str,
    company_id: str,
    candidate_skills: list[dict],
    culture_preferences: CulturePreferences,
    db_client: Optional[Any] = None,
) -> TalentCheckResult:
    """Executes talent check analysis comparing candidate skills and culture to target company.

    Args:
        profile_id: Identifier of the candidate profile.
        company_id: Target company identifier.
        candidate_skills: List of candidate skill dictionaries.
        culture_preferences: Candidate's CulturePreferences instance.
        db_client: Optional Supabase database client.

    Returns:
        TalentCheckResult containing skill readiness, culture fit, overall score,
        and gap breakdowns.
    """
    try:
        candidate_levels = aggregate_radix_levels(candidate_skills)

        benchmark: Optional[dict[str, Any]] = None
        if db_client is not None:
            try:
                res = (
                    db_client.table("company_benchmarks")
                    .select("*")
                    .eq("company_id", company_id)
                    .execute()
                )
                if res.data and len(res.data) > 0:
                    benchmark = res.data[0]
            except Exception:
                benchmark = None

        if not benchmark:
            benchmark = COMPANY_BENCHMARKS.get(company_id)

        if not benchmark:
            benchmark = COMPANY_BENCHMARKS.get("google", {})

        company_name = benchmark.get("company_name", company_id.title())
        required_levels = benchmark.get("required_levels", {})
        culture_vector = benchmark.get("culture_vector", {})

        skill_readiness, gap_items = compute_skill_readiness(
            candidate_levels, required_levels
        )

        radar_data = [

            RadarCategoryScore(

                category_id=item.category,

                category_name=item.category,

                candidate_score=float(item.current_level),

                company_benchmark=float(item.required_level),

                gap=float(item.current_level - item.required_level),

            )

            for item in gap_items

        ]


        culture_fit = compute_culture_fit(culture_preferences, culture_vector)

        overall_readiness = round(
            (0.65 * skill_readiness) + (0.35 * culture_fit), 2
        )

        gaps_only = [g for g in gap_items if g.current_level < g.required_level]

        gaps_only.sort(key=lambda item: item.required_level - item.current_level, reverse=True)

        top_gaps = [g.category for g in gaps_only[:3]]


        readiness_label = get_readiness_label(overall_readiness)

        return TalentCheckResult(
            company_id=company_id,
            company_name=company_name,
            skill_readiness_score=skill_readiness,
            culture_fit_score=culture_fit,
            overall_readiness_score=overall_readiness,
            readiness_label=readiness_label,
            radar_data=radar_data,
            gaps=gap_items,
        )
    except Exception:
        return TalentCheckResult(
            company_id=company_id,
            company_name=company_id.title(),
            skill_readiness_score=0.0,
            culture_fit_score=0.0,
            overall_readiness_score=0.0,
            readiness_label="Error computing result",
            gaps=[],
        )


evaluate_talent_readiness = run_talent_check


if __name__ == "__main__":
    import asyncio

    mock_skills = [
        {"name": "Python", "category": "COD", "confidence": 0.95, "level": 8},
        {"name": "FastAPI", "category": "SWE", "confidence": 0.9, "level": 8},
        {"name": "PostgreSQL", "category": "SQL", "confidence": 0.85, "level": 7},
        {"name": "Docker", "category": "CLOUD", "confidence": 0.8, "level": 6},
    ]

    mock_culture = CulturePreferences(
        burnout_tolerance=7,
        remote_preference=6,
        pace_preference=8,
        team_size_preference=8,
        learning_culture_importance=9,
        work_life_balance_priority=6,
    )

    result = asyncio.run(
        run_talent_check(
            profile_id="prof-123",
            company_id="google",
            candidate_skills=mock_skills,
            culture_preferences=mock_culture,
        )
    )

    print(result.model_dump_json(indent=2))


async def run_company_discovery(
    candidate_skills: list[dict],
    culture_preferences: CulturePreferences,
    db_client: Optional[Any] = None,
) -> list[dict]:
    """
    Runs talent check against ALL companies in COMPANY_BENCHMARKS 
    concurrently and returns a ranked list.
    
    For each company:
      - Call run_talent_check with that company_id
      - Extract company_id, company_name, skill_readiness_score,
        culture_fit_score, overall_readiness_score, readiness_label,
        top_gap_categories
    
    Sort results by overall_readiness_score descending.
    Assign rank starting from 1.
    
    Returns list of dicts with these keys:
      rank, company_id, company_name, overall_readiness_score,
      skill_readiness_score, culture_fit_score, readiness_label,
      top_gap_categories
    
    Uses asyncio.gather for concurrency.
    Never raises — on any company failure, skip that company.
    """
    async def _evaluate_company(company_id: str) -> Optional[dict]:
        try:
            res: TalentCheckResult = await run_talent_check(
                profile_id=company_id,
                company_id=company_id,
                candidate_skills=candidate_skills,
                culture_preferences=culture_preferences,
                db_client=db_client,
            )
            gaps_only = [g for g in getattr(res, "gaps", []) if getattr(g, "current_level", 0) < getattr(g, "required_level", 0)]
            gaps_only.sort(key=lambda item: getattr(item, "required_level", 0) - getattr(item, "current_level", 0), reverse=True)
            top_gaps = [getattr(g, "category", "") for g in gaps_only[:3]]

            return {
                "company_id": res.company_id,
                "company_name": res.company_name,
                "overall_readiness_score": res.overall_readiness_score,
                "skill_readiness_score": res.skill_readiness_score,
                "culture_fit_score": res.culture_fit_score,
                "readiness_label": res.readiness_label or "",
                "top_gap_categories": top_gaps,
            }
        except Exception as exc:
            logger.warning("Error evaluating company discovery for %s: %s", company_id, exc)
            return None

    tasks = [_evaluate_company(c_id) for c_id in COMPANY_BENCHMARKS.keys()]
    raw_results = await asyncio.gather(*tasks, return_exceptions=True)

    valid_results: list[dict] = []
    for item in raw_results:
        if isinstance(item, dict) and item:
            valid_results.append(item)

    # Sort results by overall_readiness_score descending
    valid_results.sort(key=lambda x: x.get("overall_readiness_score", 0.0), reverse=True)

    # Assign rank starting from 1
    ranked_list: list[dict] = []
    for rank, comp in enumerate(valid_results, start=1):
        ranked_list.append(
            {
                "rank": rank,
                "company_id": comp["company_id"],
                "company_name": comp["company_name"],
                "overall_readiness_score": comp["overall_readiness_score"],
                "skill_readiness_score": comp["skill_readiness_score"],
                "culture_fit_score": comp["culture_fit_score"],
                "readiness_label": comp["readiness_label"],
                "top_gap_categories": comp["top_gap_categories"],
            }
        )

    return ranked_list
