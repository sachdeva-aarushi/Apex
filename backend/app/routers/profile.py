import json
"""Profile management router."""

import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from app.db.supabase_client import get_supabase_client
from app.models.contract import CandidateProfile, ResumeExtraction
from app.services.profile_mapping_service import (
    merge_profile_with_form_data,
    resume_to_profile_draft,
)
from app.utils.auth_middleware import get_current_candidate_id

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/profile", tags=["Profile"])

PROFILE_DB_COLUMNS = {
    "candidate_id", "name", "email", "phone", "location",
    "linkedin", "github", "summary", "experience_years",
    "education", "skills", "hackathons", "internships",
    "certifications", "preferred_roles", "culture_preferences",
    "cv_file", "profile_version", "is_draft",
    "created_at", "updated_at"
}

def _pack_profile_payload(profile: CandidateProfile) -> dict:
    """Prepares Supabase payload, packing rich nested fields into cv_file metadata."""
    payload = profile.model_dump()
    extra_meta = {
        "work_experience": payload.get("work_experience", []),
        "education_details": payload.get("education_details", []),
        "projects": payload.get("projects", []),
        "achievements": payload.get("achievements", []),
    }
    # Only store extra_meta if cv_file is not an actual file path
    cv_val = payload.get("cv_file")
    if not cv_val or not cv_val.startswith("http") and not cv_val.endswith(".pdf"):
        payload["cv_file"] = json.dumps(extra_meta)

    return {k: v for k, v in payload.items() if k in PROFILE_DB_COLUMNS}


def _unpack_profile_record(record: dict) -> CandidateProfile:
    """Restores rich nested fields packed into cv_file."""
    cv_val = record.get("cv_file")
    if cv_val and isinstance(cv_val, str) and cv_val.strip().startswith("{"):
        try:
            extra = json.loads(cv_val)
            if isinstance(extra, dict):
                if extra.get("work_experience") and not record.get("work_experience"):
                    record["work_experience"] = extra["work_experience"]
                if extra.get("education_details") and not record.get("education_details"):
                    record["education_details"] = extra["education_details"]
                if extra.get("projects") and not record.get("projects"):
                    record["projects"] = extra["projects"]
                if extra.get("achievements") and not record.get("achievements"):
                    record["achievements"] = extra["achievements"]
        except Exception:
            pass
    return CandidateProfile.model_validate(record)


@router.get("/{candidate_id}", response_model=CandidateProfile)
async def get_candidate_profile(
    candidate_id: str,
    auth_candidate_id: str = Depends(get_current_candidate_id),
) -> CandidateProfile:
    """Fetches candidate profile from Supabase or returns an initialized draft.

    Args:
        candidate_id: Unique candidate profile identifier.
        auth_candidate_id: Authenticated candidate ID from authorization header.

    Returns:
        The fetched CandidateProfile or a default draft if not found.
    """
    try:
        db = get_supabase_client()
        res = (
            db.table("profiles")
            .select("*")
            .eq("candidate_id", candidate_id)
            .execute()
        )
        if res.data and len(res.data) > 0:
            return _unpack_profile_record(res.data[0])
    except Exception as exc:
        logger.warning("Error fetching profile for %s from database: %s", candidate_id, exc)

    return CandidateProfile(candidate_id=candidate_id, is_draft=True)


@router.post("/draft", response_model=CandidateProfile)
async def create_profile_draft(
    resume: ResumeExtraction,
    candidate_id: str = Depends(get_current_candidate_id),
) -> CandidateProfile:
    """Pre-fills a CandidateProfile draft from an uploaded ResumeExtraction.

    Args:
        resume: Extracted resume entity payload.
        candidate_id: Authenticated candidate ID.

    Returns:
        The constructed draft CandidateProfile without persistence.
    """
    try:
        return resume_to_profile_draft(resume, candidate_id=candidate_id)
    except Exception as exc:
        logger.error("Error creating profile draft: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate profile draft: {str(exc)}",
        )


@router.post("", response_model=CandidateProfile)
async def save_profile(
    profile: CandidateProfile,
    candidate_id: str = Depends(get_current_candidate_id),
) -> CandidateProfile:
    """Saves or updates a CandidateProfile record in the database.

    Args:
        profile: CandidateProfile body to store.
        candidate_id: Authenticated candidate ID.

    Returns:
        The saved CandidateProfile instance.
    """
    profile.candidate_id = candidate_id
    payload = _pack_profile_payload(profile)

    try:
        db = get_supabase_client()
        res = (
            db.table("profiles")
            .upsert(payload, on_conflict="candidate_id")
            .execute()
        )
        if not res.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Profile save failed",
            )
        return _unpack_profile_record(res.data[0])
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Profile save failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Profile save failed",
        )


@router.put("/{profile_id}", response_model=CandidateProfile)
async def update_profile(
    profile_id: str,
    new_profile: CandidateProfile,
    candidate_id: str = Depends(get_current_candidate_id),
) -> CandidateProfile:
    """Updates an existing profile by merging new form data and incrementing version.

    Args:
        profile_id: Identifier of the profile to update.
        new_profile: CandidateProfile body with updated values.
        candidate_id: Authenticated candidate ID.

    Returns:
        The merged CandidateProfile instance.
    """
    try:
        existing_profile = CandidateProfile(candidate_id=candidate_id, id=profile_id)
        try:
            db = get_supabase_client()
            res = (
                db.table("profiles")
                .select("*")
                .eq("candidate_id", candidate_id)
                .execute()
            )
            if res.data and len(res.data) > 0:
                existing_profile = CandidateProfile.model_validate(res.data[0])
        except Exception as db_exc:
            logger.warning("Could not retrieve current profile version from DB: %s", db_exc)

        merged = merge_profile_with_form_data(
            draft=existing_profile,
            form_data=new_profile.model_dump(exclude_unset=True),
        )
        merged.candidate_id = candidate_id
        payload = _pack_profile_payload(merged)

        try:
            db = get_supabase_client()
            res = (
                db.table("profiles")
                .upsert(payload, on_conflict="candidate_id")
                .execute()
            )
            if not res.data:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Profile update failed",
                )
            return _unpack_profile_record(res.data[0])
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Profile update failed: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Profile update failed",
            )
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Error updating profile %s: %s", profile_id, exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update profile: {str(exc)}",
        )
