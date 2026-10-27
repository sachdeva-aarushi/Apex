"""
Database Table Schema Models for Supabase / Postgres.
Used for typed insertions, selections, and database mapping.
"""

from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class CandidateDB(BaseModel):
    """Corresponds to public.candidates table."""
    id: str
    email: str
    full_name: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ProfileDB(BaseModel):
    """Corresponds to public.profiles table."""
    id: Optional[str] = None
    candidate_id: str
    version: int = 1
    headline: Optional[str] = None
    summary: Optional[str] = None
    skill_levels: Dict[str, int] = Field(default_factory=dict)
    culture_preferences: Dict[str, Any] = Field(default_factory=dict)
    achievements: List[str] = Field(default_factory=list)
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class JobDescriptionDB(BaseModel):
    """Corresponds to public.job_descriptions table."""
    id: Optional[str] = None
    title: str
    company_name: Optional[str] = None
    raw_text: str
    parsed_skills: List[Dict[str, Any]] = Field(default_factory=list)
    culture_hints: List[str] = Field(default_factory=list)
    created_at: Optional[datetime] = None


class CompanyBenchmarkDB(BaseModel):
    """Corresponds to public.company_benchmarks table."""
    id: str
    company_name: str
    category_requirements: Dict[str, int] = Field(default_factory=dict)
    culture_benchmarks: Dict[str, int] = Field(default_factory=dict)
    metadata: Dict[str, Any] = Field(default_factory=dict)


class TalentCheckResultDB(BaseModel):
    """Corresponds to public.talent_check_results table."""
    id: Optional[str] = None
    profile_id: str
    company_id: str
    overall_readiness: float
    skill_readiness: float
    culture_fit: float
    radar_data: List[Dict[str, Any]]
    created_at: Optional[datetime] = None


class SkillMatchDB(BaseModel):
    """Corresponds to public.skill_match_results table."""
    id: Optional[str] = None
    profile_id: str
    jd_id: str
    match_score: float
    matched_skills: List[Dict[str, Any]]
    missing_skills: List[Dict[str, Any]]
    created_at: Optional[datetime] = None
