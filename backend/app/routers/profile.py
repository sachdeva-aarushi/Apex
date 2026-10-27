"""
Profile Management Router.
Provides CRUD endpoints for candidate profile builder and versioning.
"""

from datetime import datetime
import uuid
from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from ..db.queries import get_candidate_profile_by_id, upsert_candidate_profile
from ..models.contract import CandidateProfile, CulturePreferences
from ..utils.auth_middleware import get_current_candidate_id

router = APIRouter(prefix="/profile", tags=["Candidate Profile"])


@router.get("/{candidate_id}", response_model=CandidateProfile)
async def get_profile(
    candidate_id: str,
    auth_candidate_id: str = Depends(get_current_candidate_id)
) -> CandidateProfile:
    """Fetch the latest candidate profile version."""
    row = get_candidate_profile_by_id(candidate_id)
    if not row:
        # Return initialized default profile if new candidate
        return CandidateProfile(
            id=str(uuid.uuid4()),
            candidate_id=candidate_id,
            version=1,
            headline="Full Stack Software Engineer",
            summary="Passionate software engineer building resilient modern web applications.",
            skill_levels={
                "frontend": 7, "backend": 8, "cloud_devops": 6, "database": 7,
                "ml_ai": 5, "data_engineering": 6, "system_design": 7, "security": 6,
                "testing_qa": 7, "algorithms": 7, "leadership": 6, "product_thinking": 7
            },
            culture_preferences=CulturePreferences(),
            achievements=["Built scalable microservice handling 10k RPS", "Led migration to Next.js 14"],
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
    return CandidateProfile(**row)


@router.post("", response_model=CandidateProfile, status_code=status.HTTP_201_CREATED)
async def create_profile(
    payload: CandidateProfile,
    auth_candidate_id: str = Depends(get_current_candidate_id)
) -> CandidateProfile:
    """Create a new candidate profile or incremented version."""
    profile_dict: Dict[str, Any] = payload.model_dump()
    if not profile_dict.get("id"):
        profile_dict["id"] = str(uuid.uuid4())
    profile_dict["updated_at"] = datetime.utcnow()
    saved = upsert_candidate_profile(profile_dict)
    return CandidateProfile(**saved)


@router.put("/{profile_id}", response_model=CandidateProfile)
async def update_profile(
    profile_id: str,
    payload: CandidateProfile,
    auth_candidate_id: str = Depends(get_current_candidate_id)
) -> CandidateProfile:
    """Update existing candidate profile record."""
    profile_dict: Dict[str, Any] = payload.model_dump()
    profile_dict["id"] = profile_id
    profile_dict["version"] = profile_dict.get("version", 1) + 1
    profile_dict["updated_at"] = datetime.utcnow()
    saved = upsert_candidate_profile(profile_dict)
    return CandidateProfile(**saved)
