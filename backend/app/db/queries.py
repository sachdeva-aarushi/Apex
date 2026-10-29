"""
Typed database query functions for Supabase tables.
Ensures zero raw SQL scattering across services.
"""

from typing import Any, Dict, List, Optional
from ..db.supabase_client import get_supabase_client


def get_candidate_profile_by_id(candidate_id: str) -> Optional[Dict[str, Any]]:
    """Retrieve the latest profile row for a given candidate."""
    client = get_supabase_client()
    res = (
        client.table("profiles")
        .select("*")
        .eq("candidate_id", candidate_id)
        .order("profile_version", desc=True)
        .limit(1)
        .execute()
    )
    if res.data and len(res.data) > 0:
        return res.data[0]
    return None


def get_profile_by_pk(profile_id: str) -> Optional[Dict[str, Any]]:
    """Retrieve profile by its primary key ID."""
    client = get_supabase_client()
    res = client.table("profiles").select("*").eq("id", profile_id).limit(1).execute()
    return res.data[0] if res.data else None


def upsert_candidate_profile(profile_data: Dict[str, Any]) -> Dict[str, Any]:
    """Insert or update a candidate profile version."""
    client = get_supabase_client()
    res = client.table("profiles").upsert(profile_data).execute()
    return res.data[0] if res.data else profile_data


def get_all_companies() -> List[Dict[str, Any]]:
    """Fetch all seeded companies and baseline profiles."""
    client = get_supabase_client()
    res = client.table("companies").select("id, name, description, industry").execute()
    return res.data if res.data else []


def get_company_benchmark(company_id: str) -> Optional[Dict[str, Any]]:
    """Fetch 12-category requirements and culture benchmarks for a company."""
    client = get_supabase_client()
    res = client.table("company_benchmarks").select("*").eq("id", company_id).limit(1).execute()
    return res.data[0] if res.data else None


def get_study_topics_by_category(category_id: str) -> List[str]:
    """Retrieve study topic suggestions for an identified skill deficit."""
    client = get_supabase_client()
    res = (
        client.table("skill_set_topics")
        .select("topic_name")
        .eq("skill_category_id", category_id)
        .execute()
    )
    if res.data:
        return [row["topic_name"] for row in res.data]
    return []


def save_jd_record(jd_payload: Dict[str, Any]) -> Dict[str, Any]:
    """Persist a parsed job description record."""
    client = get_supabase_client()
    res = client.table("job_descriptions").insert(jd_payload).execute()
    return res.data[0] if res.data else jd_payload


def get_jd_by_id(jd_id: str) -> Optional[Dict[str, Any]]:
    """Fetch parsed job description by its ID."""
    client = get_supabase_client()
    res = client.table("job_descriptions").select("*").eq("id", jd_id).limit(1).execute()
    return res.data[0] if res.data else None


def save_talent_check_result(result_payload: Dict[str, Any]) -> Dict[str, Any]:
    """Store generated talent check evaluation."""
    client = get_supabase_client()
    res = client.table("talent_check_results").insert(result_payload).execute()
    return res.data[0] if res.data else result_payload


def save_skill_match_result(match_payload: Dict[str, Any]) -> Dict[str, Any]:
    """Store computed skill match analysis."""
    client = get_supabase_client()
    res = client.table("skill_match_results").insert(match_payload).execute()
    return res.data[0] if res.data else match_payload
