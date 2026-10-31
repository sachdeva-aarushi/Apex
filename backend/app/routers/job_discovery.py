"""
Job Discovery & Match Improvement Router.
Exposes endpoints to discover authentic tech jobs, evaluate candidate profile matches,
run what-if simulations, and generate actionable improvement plans.
Now enhanced with live web crawler diagnostics and multi-source parsing.
"""

import logging
from typing import List, Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from app.models.contract import Skill
from app.services.job_discovery_service import (
    JobListing,
    JobMatchEvaluation,
    WhatIfSimulationRequest,
    WhatIfSimulationResult,
    ActionableImprovementPlan,
    DiscoveryResponsePayload,
    discover_and_rank_jobs,
    simulate_skill_improvement,
    generate_actionable_improvement_plan,
    AUTHENTIC_JOB_CATALOG,
)
from app.services.job_crawler_service import CrawlAuditReport

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/jobs", tags=["Job Discovery & Matching Agent"])


class JobDiscoveryRequest(BaseModel):
    """Payload schema for discovering and ranking active jobs."""
    candidate_skills: List[Skill] = Field(default_factory=list, description="Candidate skills from APEX profile")
    min_score: float = Field(default=0.0, ge=0.0, le=100.0, description="Minimum match percentage threshold")
    filter_company: Optional[str] = Field(default=None, description="Filter jobs by specific company name/id")
    filter_category: Optional[str] = Field(default=None, description="Filter jobs by primary RADIX category")
    crawl_live: bool = Field(default=True, description="Whether to crawl live web job platforms (RemoteOK, Arbeitnow, Jobicy)")


class AdviceRequest(BaseModel):
    """Payload schema for generating personalized improvement advice for a job."""
    job_id: str = Field(..., description="Target job identifier")
    candidate_skills: List[Skill] = Field(default_factory=list, description="Candidate skills from APEX profile")


@router.get("/catalog", response_model=List[JobListing])
async def list_job_catalog() -> List[JobListing]:
    """Returns the catalog of authentic, active tech jobs."""
    return AUTHENTIC_JOB_CATALOG


@router.post("/discover", response_model=List[JobMatchEvaluation])
async def discover_jobs(body: JobDiscoveryRequest) -> List[JobMatchEvaluation]:
    """
    Discovers authentic active jobs and ranks them by match score against candidate profile.
    Automatically crawls live web platforms (RemoteOK, Arbeitnow, Jobicy) with BeautifulSoup4
    and matches against the candidate's actual skills.
    Returns matched skills, missing skills, impact weights, and improvement potentials.
    """
    try:
        evaluations, _ = await discover_and_rank_jobs(
            candidate_skills=body.candidate_skills,
            min_score=body.min_score,
            filter_company=body.filter_company,
            filter_category=body.filter_category,
            crawl_live_web=body.crawl_live,
        )
        return evaluations
    except Exception as exc:
        logger.error("Job discovery error: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to discover and rank jobs: {str(exc)}",
        )


@router.post("/crawl", response_model=DiscoveryResponsePayload)
async def crawl_live_and_match(body: JobDiscoveryRequest) -> DiscoveryResponsePayload:
    """
    Explicitly runs the live web crawler across job boards (RemoteOK, Arbeitnow, Jobicy),
    parses HTML descriptions with BeautifulSoup4, extracts RADIX competencies,
    ranks matches for the candidate, and returns full crawler diagnostic audit metrics.
    """
    try:
        evaluations, audit = await discover_and_rank_jobs(
            candidate_skills=body.candidate_skills,
            min_score=body.min_score,
            filter_company=body.filter_company,
            filter_category=body.filter_category,
            crawl_live_web=True,
        )
        live_count = sum(1 for e in evaluations if e.is_live_crawled)
        catalog_count = sum(1 for e in evaluations if not e.is_live_crawled)

        return DiscoveryResponsePayload(
            evaluations=evaluations,
            crawl_audit=audit,
            total_matches=len(evaluations),
            live_crawled_count=live_count,
            catalog_count=catalog_count,
        )
    except Exception as exc:
        logger.error("Crawler execution error: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Live job crawler failed: {str(exc)}",
        )


@router.post("/simulate", response_model=WhatIfSimulationResult)
async def simulate_improvement(body: WhatIfSimulationRequest) -> WhatIfSimulationResult:
    """
    Simulates projected match score if candidate acquires or improves hypothetical skills.
    Shows the score delta (+X%), newly satisfied skills, and remaining gaps.
    Works for both catalog and live-crawled jobs.
    """
    try:
        result = simulate_skill_improvement(
            job_id=body.job_id,
            candidate_skills=body.candidate_skills,
            hypothetical_skills=body.hypothetical_skills,
        )
        return result
    except ValueError as val_err:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(val_err))
    except Exception as exc:
        logger.error("Simulation error: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to simulate skill improvement: {str(exc)}",
        )


@router.post("/plan", response_model=ActionableImprovementPlan)
async def get_improvement_plan(body: AdviceRequest) -> ActionableImprovementPlan:
    """
    Generates an evidence-based, actionable learning roadmap to close missing skill gaps
    for a specific job, including tailored project blueprints, RADIX study topics, and timelines.
    """
    try:
        plan = generate_actionable_improvement_plan(
            job_id=body.job_id,
            candidate_skills=body.candidate_skills,
        )
        return plan
    except ValueError as val_err:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(val_err))
    except Exception as exc:
        logger.error("Improvement plan error: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate improvement plan: {str(exc)}",
        )
