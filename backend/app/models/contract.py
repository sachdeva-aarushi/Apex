"""
Data Contract Models (Pydantic v2).
Single source of truth for all API responses, domain entities, and data exchange.
"""

from datetime import datetime
from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class Skill(BaseModel):
    """Normalized skill entity with categorization and confidence."""
    name: str = Field(..., description="Normalized canonical skill name")
    category: str = Field(..., description="Skill category (e.g. Frontend, Backend, ML, DevOps)")
    confidence: float = Field(default=1.0, ge=0.0, le=1.0, description="Extraction or match confidence score")
    level: Optional[int] = Field(default=None, ge=1, le=10, description="Candidate or required proficiency level (1-10)")


class CulturePreferences(BaseModel):
    """Candidate or organization cultural preferences."""
    burnout_tolerance: int = Field(default=5, ge=1, le=10, description="Tolerance for high stress or fast sprint pace")
    remote_preference: int = Field(default=8, ge=1, le=10, description="Preference for remote vs on-site work (10 = fully remote)")
    collaboration_level: int = Field(default=8, ge=1, le=10, description="Team collaboration emphasis vs solo autonomy")
    pace_of_work: int = Field(default=7, ge=1, le=10, description="Preferred sprint velocity and operational speed")
    innovation_appetite: int = Field(default=8, ge=1, le=10, description="Desire for bleeding-edge vs stable mature tech")


class JDExtraction(BaseModel):
    """Structured extraction result from a Job Description."""
    job_title: str = Field(..., description="Detected job title")
    company_name: Optional[str] = Field(default=None, description="Hiring organization name")
    experience_years_required: Optional[float] = Field(default=None, description="Years of experience required")
    skills: List[Skill] = Field(default_factory=list, description="Extracted required and preferred technical skills")
    culture_hints: List[str] = Field(default_factory=list, description="Culture signals extracted from JD text")
    raw_summary: Optional[str] = Field(default=None, description="Concise role overview")


class ResumeContact(BaseModel):
    """Contact details extracted from a resume."""
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None


class ResumeExtraction(BaseModel):
    """Structured extraction result from a candidate resume."""
    contact_info: ResumeContact = Field(default_factory=ResumeContact)
    summary: Optional[str] = None
    skills: List[Skill] = Field(default_factory=list)
    experience_years: Optional[float] = None
    education: List[str] = Field(default_factory=list)
    raw_sections: Dict[str, str] = Field(default_factory=dict)


class CandidateProfile(BaseModel):
    """Comprehensive candidate profile entity with version tracking."""
    id: Optional[str] = None
    candidate_id: str = Field(..., description="Foreign key or Supabase auth user UUID")
    version: int = Field(default=1, description="Incrementing profile version number")
    headline: Optional[str] = None
    summary: Optional[str] = None
    skill_levels: Dict[str, int] = Field(
        default_factory=dict,
        description="Candidate rating across the 12 core categories (1-10 scale)"
    )
    culture_preferences: CulturePreferences = Field(default_factory=CulturePreferences)
    achievements: List[str] = Field(default_factory=list)
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class RadarCategoryScore(BaseModel):
    """Category breakdown for the 12-axis readiness radar."""
    category_id: str
    category_name: str
    candidate_score: float = Field(..., ge=0, le=10)
    company_benchmark: float = Field(..., ge=0, le=10)
    gap: float = Field(..., description="candidate_score - company_benchmark")


class SkillGapItem(BaseModel):
    """Identified deficit in a specific technical area."""
    category: str
    required_level: int
    current_level: int
    gap_delta: int
    study_topics: List[str] = Field(default_factory=list)


class TalentCheckResult(BaseModel):
    """Result of running readiness and culture fit against a target company."""
    company_id: str
    company_name: str
    overall_readiness_score: float = Field(..., ge=0, le=100)
    skill_readiness_score: float = Field(..., ge=0, le=100)
    culture_fit_score: float = Field(..., ge=0, le=100)
    radar_data: List[RadarCategoryScore] = Field(default_factory=list)
    gaps: List[SkillGapItem] = Field(default_factory=list)


class SkillMatchResult(BaseModel):
    """Match comparison between a candidate profile and a specific JD."""
    jd_id: Optional[str] = None
    overall_match_score: float = Field(..., ge=0, le=100)
    matched_skills: List[Skill] = Field(default_factory=list)
    missing_skills: List[Skill] = Field(default_factory=list)
    study_topics: Dict[str, List[str]] = Field(
        default_factory=dict,
        description="Mapping from missing skill name to recommended learning topics"
    )


class BestFitRanking(BaseModel):
    """Ranked company match based on global candidate profile."""
    company_id: str
    company_name: str
    rank: int
    overall_fit_score: float = Field(..., ge=0, le=100)
    skill_score: float = Field(..., ge=0, le=100)
    culture_score: float = Field(..., ge=0, le=100)
    top_strengths: List[str] = Field(default_factory=list)
    top_gaps: List[str] = Field(default_factory=list)


class ChatMessage(BaseModel):
    """AI Career Advisor chat message."""
    role: str = Field(..., description="'user', 'assistant', or 'system'")
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
