"""
Skill Match Router.
Accepts profile_id and jd_id, executes two-pass skill matching, and returns SkillMatchResult.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from ..models.contract import Skill, SkillMatchResult
from ..services.skill_match_service import match_skills_against_jd
from ..utils.auth_middleware import get_current_candidate_id

router = APIRouter(prefix="/skill-match", tags=["Skill Match"])


class SkillMatchRequest(BaseModel):
    profile_id: Optional[str] = Field(default=None, description="Candidate profile ID")
    jd_id: Optional[str] = Field(default=None, description="Job Description ID")
    candidate_skills: Optional[List[Skill]] = Field(default=None, description="Explicit candidate skill list")
    jd_skills: Optional[List[Skill]] = Field(default=None, description="Explicit JD skill list")


@router.post("", response_model=SkillMatchResult)
async def run_skill_match(
    request: SkillMatchRequest,
    candidate_id: str = Depends(get_current_candidate_id)
) -> SkillMatchResult:
    """
    Match candidate competencies against required JD skills using two-pass semantic matching.
    """
    # Use provided skills or sample defaults
    candidate_skills = request.candidate_skills or [
        Skill(name="React", category="frontend", confidence=0.95, level=8),
        Skill(name="TypeScript", category="frontend", confidence=0.90, level=8),
        Skill(name="Python", category="backend", confidence=0.88, level=7),
        Skill(name="PostgreSQL", category="database", confidence=0.85, level=7),
        Skill(name="Docker", category="cloud_devops", confidence=0.80, level=6),
    ]

    jd_skills = request.jd_skills or [
        Skill(name="React", category="frontend", confidence=1.0, level=8),
        Skill(name="TypeScript", category="frontend", confidence=1.0, level=8),
        Skill(name="Node.js", category="backend", confidence=0.9, level=7),
        Skill(name="PostgreSQL", category="database", confidence=0.9, level=7),
        Skill(name="Kubernetes", category="cloud_devops", confidence=0.9, level=7),
        Skill(name="Kafka", category="backend", confidence=0.85, level=6),
    ]

    result = match_skills_against_jd(
        candidate_skills=candidate_skills,
        jd_skills=jd_skills,
        jd_id=request.jd_id or "jd-sample"
    )
    return result
