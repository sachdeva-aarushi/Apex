"""
Data Contract Models (Pydantic v2).
Single source of truth for all API responses, domain entities, and data exchange.
"""

from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class Skill(BaseModel):
    """Normalized skill entity with categorization and confidence."""
    name: str = Field(..., description="Normalized canonical skill name")
    category: str = Field(..., description="Skill category (e.g. Frontend, Backend, ML, DevOps)")
    confidence: float = Field(default=1.0, ge=0.0, le=1.0, description="Extraction or match confidence score")
    level: Optional[int] = Field(default=None, ge=1, le=10, description="Candidate or required proficiency level (1-10)")
    is_required: Optional[bool] = Field(default=None, description="Whether skill is mandatory/required vs preferred")

# Backward-compatible alias for any router that imports ExtractedSkill
ExtractedSkill = Skill


class CulturePreferences(BaseModel):
    """Candidate or organization cultural preferences."""
    burnout_tolerance: int = Field(default=5, ge=1, le=10, description="Tolerance for high stress or fast sprint pace")
    remote_preference: int = Field(default=8, ge=1, le=10, description="Preference for remote vs on-site work (10 = fully remote)")
    collaboration_level: int = Field(default=8, ge=1, le=10, description="Team collaboration emphasis vs solo autonomy")
    pace_of_work: int = Field(default=7, ge=1, le=10, description="Preferred sprint velocity and operational speed")
    innovation_appetite: int = Field(default=8, ge=1, le=10, description="Desire for bleeding-edge vs stable mature tech")


class EducationDetail(BaseModel):
    """Detailed education entry extracted from a candidate resume."""
    degree: Optional[str] = Field(default=None, description="Degree or certificate name (e.g. B.Tech, M.S.)")
    institution: Optional[str] = Field(default=None, description="College, university, or institute name")
    graduation_year: Optional[str] = Field(default=None, description="Graduation year or dates attended")
    field_of_study: Optional[str] = Field(default=None, description="Major, discipline, or field of study")


class WorkExperience(BaseModel):
    """Detailed work experience or internship entry."""
    title: Optional[str] = Field(default=None, description="Job or role title")
    company: Optional[str] = Field(default=None, description="Employer or organization")
    start_date: Optional[str] = Field(default=None, description="Start date or period")
    end_date: Optional[str] = Field(default=None, description="End date or 'Present'")
    description: Optional[str] = Field(default=None, description="Summary of responsibilities and achievements")
    technologies: List[str] = Field(default_factory=list, description="Technologies and skills used")
    is_internship: bool = Field(default=False, description="Whether this position was an internship")


class ProjectDetail(BaseModel):
    """Extracted personal or professional project."""
    name: Optional[str] = Field(default=None, description="Project title or name")
    description: Optional[str] = Field(default=None, description="Description of the project")
    technologies: List[str] = Field(default_factory=list, description="Technologies, libraries, and tools used")
    link: Optional[str] = Field(default=None, description="URL or repository link if present")


class JDExtraction(BaseModel):
    """Structured extraction result from a Job Description."""
    job_title: str = Field(..., description="Detected job title")
    company_name: Optional[str] = Field(default=None, description="Hiring organization name")
    experience_years_required: Optional[float] = Field(default=None, description="Years of experience required")
    skills: List[Skill] = Field(default_factory=list, description="Extracted required and preferred technical skills")
    culture_hints: List[str] = Field(default_factory=list, description="Culture signals extracted from JD text")
    raw_summary: Optional[str] = Field(default=None, description="Concise role overview")
    role_description: Optional[str] = Field(default=None, description="Detailed role overview/summary")
    required_skills: List[Skill] = Field(default_factory=list, description="Mandatory/required skills from source")
    preferred_skills: List[Skill] = Field(default_factory=list, description="Preferred/nice-to-have skills from source")
    programming_languages: List[str] = Field(default_factory=list, description="Identified programming languages")
    frameworks_and_libraries: List[str] = Field(default_factory=list, description="Identified frameworks and libraries")
    tools_and_platforms: List[str] = Field(default_factory=list, description="Identified tools, platforms, and databases")
    experience_requirements: List[str] = Field(default_factory=list, description="Extracted experience requirement statements")
    education_requirements: List[str] = Field(default_factory=list, description="Extracted education requirements")
    qualifications: List[str] = Field(default_factory=list, description="List of qualification bullet points")
    responsibilities: List[str] = Field(default_factory=list, description="Key job responsibilities")
    soft_skills: List[str] = Field(default_factory=list, description="Relevant interpersonal and soft skills")
    seniority_level: Optional[str] = Field(default=None, description="Inferred seniority level (e.g. Entry, Mid, Senior, Lead)")
    normalized_skills: List[str] = Field(default_factory=list, description="Canonical names of all extracted skills")
    evidence: Dict[str, Any] = Field(default_factory=dict, description="Source snippets supporting extractions")
    warnings: List[str] = Field(default_factory=list, description="Parsing or extraction warnings")


class JDAnalyzeRequest(BaseModel):
    """Request payload for text-based JD analysis."""
    text: Optional[str] = Field(default=None, description="Raw job description text")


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
    education_details: List[EducationDetail] = Field(default_factory=list, description="Structured education records")
    work_experience: List[WorkExperience] = Field(default_factory=list, description="Work experience timeline")
    internships: List[WorkExperience] = Field(default_factory=list, description="Internships timeline")
    projects: List[ProjectDetail] = Field(default_factory=list, description="Projects portfolio")
    programming_languages: List[str] = Field(default_factory=list, description="Extracted programming languages")
    frameworks_and_libraries: List[str] = Field(default_factory=list, description="Extracted frameworks and libraries")
    tools_and_platforms: List[str] = Field(default_factory=list, description="Extracted tools, cloud platforms, and databases")
    certifications: List[str] = Field(default_factory=list, description="Extracted certifications and credentials")
    achievements: List[str] = Field(default_factory=list, description="Extracted awards, honors, and achievements")
    raw_sections: Dict[str, str] = Field(default_factory=dict)
    evidence: Dict[str, Any] = Field(default_factory=dict, description="Source text evidence mapping")
    warnings: List[str] = Field(default_factory=list, description="Document processing or extraction warnings")


class CandidateProfile(BaseModel):
    """Comprehensive candidate profile entity with version tracking."""
    id: Optional[str] = None
    candidate_id: Optional[str] = Field(default=None, description="Foreign key or Supabase auth user UUID")
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    summary: Optional[str] = None
    experience_years: Optional[float] = None
    education: List[str] = Field(default_factory=list)
    education_details: List[EducationDetail] = Field(default_factory=list, description="Structured education records")
    work_experience: List[WorkExperience] = Field(default_factory=list, description="Work experience timeline")
    projects: List[ProjectDetail] = Field(default_factory=list, description="Projects portfolio")
    skills: List[Skill] = Field(default_factory=list)
    hackathons: List[str] = Field(default_factory=list)
    internships: List[str] = Field(default_factory=list)
    certifications: List[str] = Field(default_factory=list)
    preferred_roles: List[str] = Field(default_factory=list)
    cv_file: Optional[str] = None
    version: int = Field(default=1, description="Incrementing profile version number")
    profile_version: Optional[int] = Field(default=1, description="Profile version (Supabase column)")
    is_draft: bool = Field(default=False)
    headline: Optional[str] = None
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
    readiness_label: Optional[str] = None
    radar_data: List[RadarCategoryScore] = Field(default_factory=list)
    gaps: List[SkillGapItem] = Field(default_factory=list)


class SkillMatchResult(BaseModel):
    """Match comparison between a candidate profile and a specific JD."""
    jd_id: Optional[str] = None
    match_score: Optional[float] = Field(default=0.0, ge=0, le=100)
    overall_match_score: float = Field(default=0.0, ge=0, le=100)
    matched_skills: List[Skill] = Field(default_factory=list)
    missing_skills: List[Skill] = Field(default_factory=list)
    match_label: Optional[str] = None
    total_jd_skills: Optional[int] = 0
    total_matched: Optional[int] = 0
    study_topics: Dict[str, List[str]] = Field(
        default_factory=dict,
        description="Mapping from missing skill name to recommended learning topics"
    )
    readiness_score: float = Field(default=0.0, ge=0, le=100)
    radar_data: List[RadarCategoryScore] = Field(default_factory=list)
    readiness_label: str = Field(default="")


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


class InterviewType(str, Enum):
    HR = "hr"
    TECHNICAL = "technical"
    SYSTEM_DESIGN = "system_design"
    DATA_ANALYST = "data_analyst"
    ROLE_SPECIFIC = "role_specific"

class InterviewDifficulty(str, Enum):
    FRESHER = "fresher"
    MID = "mid"
    SENIOR = "senior"

class InterviewMessage(BaseModel):
    role: str  # "interviewer" or "candidate"
    content: str
    timestamp: str
    score: Optional[float] = None
    feedback: Optional[str] = None

class InterviewSession(BaseModel):
    session_id: str
    candidate_id: str
    interview_type: InterviewType
    difficulty: InterviewDifficulty
    target_role: str
    target_company: str
    total_questions: int = 5
    messages: List[InterviewMessage] = []
    current_question_index: int = 0
    is_complete: bool = False
    overall_score: Optional[float] = None
    feedback_report: Optional[str] = None
    created_at: str
    system_prompt: str = ""

class StartInterviewRequest(BaseModel):
    interview_type: InterviewType
    difficulty: InterviewDifficulty
    total_questions: int = 5
    candidate_profile: Optional[dict] = None
    jd_extraction: Optional[dict] = None

class StartInterviewResponse(BaseModel):
    session_id: str
    first_question: str
    interviewer_intro: str
    target_role: str
    target_company: str

class RespondRequest(BaseModel):
    session_id: str
    candidate_answer: str
    candidate_id: Optional[str] = None

class RespondResponse(BaseModel):
    next_question: Optional[str] = None
    is_complete: bool = False
    answer_feedback: Optional[str] = None
    session_feedback: Optional[str] = None
    overall_score: Optional[float] = None
    current_question_index: int
    total_questions: int
