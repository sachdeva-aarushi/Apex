"""
Skill Match Service.
Implements two-pass matching:
1. Exact normalized name match.
2. Semantic similarity matching via Sentence-Transformers embeddings for unmatched skills.
"""

from typing import Dict, List, Set
from ..models.contract import Skill, SkillMatchResult
from ..services.embedding_service import get_embedding_service
from ..utils.text_cleaning import normalize_skill_name

SIMILARITY_THRESHOLD = 0.72


def match_skills_against_jd(
    candidate_skills: List[Skill],
    jd_skills: List[Skill],
    jd_id: str = "jd-default"
) -> SkillMatchResult:
    """
    Two-pass matcher comparing candidate competencies against JD requirements.
    """
    matched: List[Skill] = []
    missing: List[Skill] = []
    study_topics: Dict[str, List[str]] = {}

    # Map candidate skills by canonical normalized string
    candidate_map: Dict[str, Skill] = {
        normalize_skill_name(s.name).lower(): s for s in candidate_skills
    }
    matched_cand_keys: Set[str] = set()

    embedding_service = get_embedding_service()

    for req in jd_skills:
        req_norm = normalize_skill_name(req.name).lower()
        
        # Pass 1: Exact normalized match
        if req_norm in candidate_map:
            matched.append(req)
            matched_cand_keys.add(req_norm)
            continue

        # Pass 2: Semantic embedding match
        found_semantic = False
        for cand_key, cand_skill in candidate_map.items():
            if cand_key in matched_cand_keys:
                continue
            sim = embedding_service.similarity(req.name, cand_skill.name)
            if sim >= SIMILARITY_THRESHOLD:
                matched.append(req)
                matched_cand_keys.add(cand_key)
                found_semantic = True
                break

        if not found_semantic:
            missing.append(req)
            study_topics[req.name] = [
                f"Core fundamentals of {req.name}",
                f"{req.name} architecture & production best practices",
                f"Hands-on portfolio project utilizing {req.name}",
            ]

    # Overall match score calculation
    total_reqs = len(jd_skills)
    match_score = (
        round((len(matched) / total_reqs) * 100.0, 1)
        if total_reqs > 0 else 100.0
    )

    return SkillMatchResult(
        jd_id=jd_id,
        overall_match_score=match_score,
        matched_skills=matched,
        missing_skills=missing,
        study_topics=study_topics
    )
