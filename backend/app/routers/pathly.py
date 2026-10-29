"""
Pathly Career Planner Router.
Provides:
- GET /pathly/context/{candidate_id}
- POST /pathly/plan
- POST /pathly/chat (SSE)
"""

from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field

from app.models.contract import Skill
from app.services.pathly_agent import (
    generate_pathly_chat_stream,
    generate_pathly_plan_with_sections,
)
from app.services.pathly_planner_service import build_pathly_plan
from app.utils.auth_middleware import get_current_candidate_id

router = APIRouter(prefix="/pathly", tags=["Pathly Career Planner"])


class PathlyPlanRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    candidate_id: Optional[str] = Field(default=None, alias="candidateId")
    company_ids: List[str] = Field(default_factory=list, alias="companyIds")
    weeks_available: int = Field(default=8, alias="weeksAvailable", ge=1, le=52)
    hours_per_week: float = Field(default=10.0, alias="hoursPerWeek", ge=1.0, le=80.0)
    jd_skills: Optional[List[Skill]] = Field(default=None, alias="jdSkills")
    target_role: Optional[str] = Field(default=None, alias="targetRole")
    target_company: Optional[str] = Field(default=None, alias="targetCompany")
    candidate_profile: Optional[dict] = Field(default=None, alias="candidateProfile")


class PathlyChatRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    message: str = Field(..., description="Candidate user message")
    candidate_id: Optional[str] = Field(default=None, alias="candidateId")
    company_ids: Optional[List[str]] = Field(default=None, alias="companyIds")
    session_id: Optional[str] = Field(default=None, alias="sessionId")
    weeks_available: int = Field(default=8, alias="weeksAvailable", ge=1, le=52)
    hours_per_week: float = Field(default=10.0, alias="hoursPerWeek", ge=1.0, le=80.0)
    jd_skills: Optional[List[Skill]] = Field(default=None, alias="jdSkills")
    target_role: Optional[str] = Field(default=None, alias="targetRole")
    target_company: Optional[str] = Field(default=None, alias="targetCompany")
    candidate_profile: Optional[dict] = Field(default=None, alias="candidateProfile")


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


@router.post("/plan")
async def create_pathly_plan(
    payload: PathlyPlanRequest,
    auth_candidate_id: str = Depends(get_current_candidate_id),
):
    """
    Build context + planner outputs, then generate 8 sections with separate LLM calls
    (asyncio.gather, semaphore 2, one retry on 429).
    Assembles final markdown with narrative, deterministic tables, checklists, and Mermaid blocks.
    Returns {plan_json: {stats, gaps, schedule, checklists, mermaid}, markdown}.
    """
    candidate_id = payload.candidate_id or auth_candidate_id
    if candidate_id.lower() in {"demo", "default", "me", ""}:
        candidate_id = auth_candidate_id

    try:
        result = await generate_pathly_plan_with_sections(
            candidate_id=candidate_id,
            company_ids=payload.company_ids if payload.company_ids else None,
            weeks_available=payload.weeks_available,
            hours_per_week=payload.hours_per_week,
            jd_skills=payload.jd_skills,
            target_role=payload.target_role,
            target_company=payload.target_company,
            candidate_profile=payload.candidate_profile,
        )
        return result
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate Pathly plan: {str(exc)}",
        ) from exc


@router.post("/chat")
async def chat_pathly(
    payload: PathlyChatRequest,
    auth_candidate_id: str = Depends(get_current_candidate_id),
) -> StreamingResponse:
    """
    SSE conversational endpoint for Pathly:
    - Routes intent with router model (plan | gap_advice | schedule | interview | compare | general).
    - If intent == plan: emits {"action": "generate_plan"}.
    - Otherwise: streams context-grounded answer, then a final {"type": "diagram", "code": ...} event when relevant.
    """
    candidate_id = payload.candidate_id or auth_candidate_id
    if candidate_id.lower() in {"demo", "default", "me", ""}:
        candidate_id = auth_candidate_id

    async def event_generator():
        async for sse_chunk in generate_pathly_chat_stream(
            message=payload.message,
            candidate_id=candidate_id,
            company_ids=payload.company_ids,
            weeks=payload.weeks_available,
            hours_per_week=payload.hours_per_week,
            target_role=payload.target_role,
            target_company=payload.target_company,
            jd_skills=payload.jd_skills,
            candidate_profile=payload.candidate_profile,
        ):
            yield sse_chunk

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
