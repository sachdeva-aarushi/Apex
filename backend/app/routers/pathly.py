"""
Pathly Career Planner Router.
Provides GET /pathly/context/{candidate_id} for career preparation roadmaps,
deterministic gap analysis, schedules, checklists, and Mermaid visualizations.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.services.pathly_planner_service import build_pathly_plan
from app.utils.auth_middleware import get_current_candidate_id

router = APIRouter(prefix="/pathly", tags=["Pathly Career Planner"])


@router.get("/context/{candidate_id}")
async def get_pathly_context(
    candidate_id: str,
    company_ids: Optional[List[str]] = Query(None, description="Optional target company IDs (e.g. google, microsoft)"),
    weeks: int = Query(default=8, ge=1, le=52, description="Target timeline duration in weeks"),
    hours_per_week: float = Query(default=10.0, ge=1.0, le=80.0, description="Available study hours per week"),
    auth_candidate_id: str = Depends(get_current_candidate_id),
):
    """
    Generate Pathly preparation context, gap table, weekly schedule, grouped checklists,
    and Mermaid diagrams for a candidate.
    Uses fallback demo ID when candidate_id is 'demo' or 'default'.
    """
    effective_candidate_id = candidate_id
    if candidate_id.lower() in {"demo", "default", "me", ""}:
        effective_candidate_id = auth_candidate_id

    try:
        plan_data = build_pathly_plan(
            candidate_id=effective_candidate_id,
            company_ids=company_ids,
            weeks=weeks,
            hours_per_week=hours_per_week,
        )
        return plan_data
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate Pathly context: {str(exc)}",
        ) from exc

