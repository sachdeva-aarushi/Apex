import logging
logger = logging.getLogger(__name__)
"""Skill match service for comparing candidate competencies with job description requirements."""

import math
from typing import Any
from app.models.contract import Skill, SkillMatchResult
from app.services.embedding_service import EmbeddingService
from app.utils.category_mapper import translate_skills_list
from app.utils.text_cleaning import normalize_skill_name

SKILL_STUDY_TOPICS: dict[str, list[str]] = {
    "COD": [
        "Clean Code and Refactoring Techniques",
        "Python and Modern Language Idioms",
        "Functional Programming Patterns",
        "Standard Library Mastery and Profiling",
    ],
    "DSA": [
        "Arrays, Strings, and Hash Maps",
        "Trees, Graphs, and Traversal Algorithms",
        "Dynamic Programming and Memoization",
        "Sorting, Searching, and Binary Search Variants",
    ],
    "OOD": [
        "SOLID Principles and Class Design",
        "Creational and Structural Design Patterns",
        "Behavioral Patterns (Strategy, Observer, Command)",
        "Domain-Driven Design Fundamentals",
    ],
    "APTI": [
        "Quantitative Problem Solving and Modeling",
        "Logical Deduction and Critical Reasoning",
        "Estimation, Fermi Problems, and Trade-off Analysis",
        "Systematic Root-Cause Debugging",
    ],
    "COMM": [
        "Technical RFC Writing and Design Docs",
        "Cross-functional Stakeholder Alignment",
        "Effective Code Reviews and Mentorship",
        "Constructive Technical Presentation Skills",
    ],
    "AI": [
        "Transformer Architectures and Attention Mechanisms",
        "RAG Pipelines and Vector Databases",
        "Prompt Engineering and Agent Orchestration",
        "Model Serving and Fine-tuning Fundamentals",
    ],
    "CLOUD": [
        "Containerization with Docker and Kubernetes",
        "Infrastructure as Code with Terraform",
        "CI/CD Pipeline Automation and GitOps",
        "Cloud Observability (Metrics, Tracing, Logging)",
    ],
    "SQL": [
        "Relational Schema Design and Normalization",
        "Indexing Strategies and Query Execution Plans",
        "ACID Properties and Distributed Transactions",
        "Data Warehousing and Analytical SQL Queries",
    ],
    "SWE": [
        "Unit, Integration, and End-to-End Testing",
        "Test-Driven Development (TDD) Workflows",
        "Continuous Integration and Trunk-Based Development",
        "Software Release Strategies and Feature Flags",
    ],
    "SYSD": [
        "Load Balancing, Caching, and CDN Architectures",
        "Database Sharding and Replication",
        "Event-Driven Architecture and Message Brokers",
        "CAP Theorem, Consistency Models, and Rate Limiting",
    ],
    "NETW": [
        "OSI and TCP/IP Networking Models",
        "HTTP/2, HTTP/3, and WebSocket Protocols",
        "gRPC and Protocol Buffers Communication",
        "DNS, TLS/SSL Certificates, and Network Security",
    ],
    "OS": [
        "Processes, Threads, and Concurrency Primitives",
        "Virtual Memory and Paging Systems",
        "File Systems and Asynchronous I/O Models",
        "Inter-Process Communication (IPC) and Sockets",
    ],
}

SIMILARITY_THRESHOLD: float = 0.72


def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    """Calculates cosine similarity between two float vectors using pure Python.

    Args:
        vec_a: First vector of floats.
        vec_b: Second vector of floats.

    Returns:
        Cosine similarity float between -1.0 and 1.0 (or 0.0 if empty/zero vectors).
    """
    if not vec_a or not vec_b or len(vec_a) != len(vec_b):
        return 0.0

    dot_product = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))

    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0

    return dot_product / (norm_a * norm_b)


def _normalize(skill_name: str) -> str:
    """Lowercases, strips whitespace, and canonicalizes skill name.

    Args:
        skill_name: Raw skill name string.

    Returns:
        Normalized canonical skill string.
    """
    cleaned = skill_name.lower().strip()
    return normalize_skill_name(cleaned).lower().strip()


def pass_one_exact_match(
    jd_skills: list[Skill],
    candidate_skills: list[Skill],
) -> tuple[list[dict], list[Skill], list[Skill]]:
    """Performs exact normalized matching between JD and candidate skills.

    Args:
        jd_skills: List of required skills from the job description.
        candidate_skills: List of candidate skills.

    Returns:
        A tuple of (matched_list, remaining_jd_skills, remaining_candidate_skills).
    """
    matched_list: list[dict] = []
    remaining_jd_skills: list[Skill] = []
    used_candidate_indices: set[int] = set()

    for jd_skill in jd_skills:
        jd_norm = _normalize(jd_skill.name)
        matched = False

        for idx, cand_skill in enumerate(candidate_skills):
            if idx in used_candidate_indices:
                continue
            cand_norm = _normalize(cand_skill.name)

            if jd_norm == cand_norm:
                matched_list.append(
                    {
                        "jd_skill_name": jd_skill.name,
                        "candidate_skill_name": cand_skill.name,
                        "name": cand_skill.name,
                        "category": cand_skill.category,
                        "match_type": "exact",
                        "similarity_score": 1.0,
                        "confidence": float(getattr(cand_skill, "confidence", 1.0)),
                    }
                )
                used_candidate_indices.add(idx)
                matched = True
                break

        if not matched:
            remaining_jd_skills.append(jd_skill)

    remaining_candidate_skills = [
        cand for idx, cand in enumerate(candidate_skills) if idx not in used_candidate_indices
    ]

    return matched_list, remaining_jd_skills, remaining_candidate_skills


async def pass_two_semantic_match(
    remaining_jd_skills: list[Skill],
    remaining_candidate_skills: list[Skill],
    embedding_svc: EmbeddingService,
) -> tuple[list[dict], list[Skill]]:
    """Performs semantic similarity matching using vector embeddings for unmatched skills.

    Args:
        remaining_jd_skills: JD skills remaining after pass one.
        remaining_candidate_skills: Candidate skills remaining after pass one.
        embedding_svc: Service instance used to compute text embeddings.

    Returns:
        A tuple of (semantic_matched_list, still_unmatched_jd_skills).
    """
    if not embedding_svc.is_available():
        return [], remaining_jd_skills

    if not remaining_jd_skills or not remaining_candidate_skills:
        return [], remaining_jd_skills

    try:
        cand_embeddings: list[list[float]] = [
            embedding_svc.encode(skill.name) for skill in remaining_candidate_skills
        ]

        semantic_matched_list: list[dict] = []
        still_unmatched_jd_skills: list[Skill] = []
        used_candidate_indices: set[int] = set()

        for jd_skill in remaining_jd_skills:
            jd_vec = embedding_svc.encode(jd_skill.name)
            best_sim = -1.0
            best_idx = -1

            for c_idx, c_vec in enumerate(cand_embeddings):
                if c_idx in used_candidate_indices:
                    continue
                sim = _cosine_similarity(jd_vec, c_vec)
                if sim > best_sim:
                    best_sim = sim
                    best_idx = c_idx

            if best_sim >= SIMILARITY_THRESHOLD and best_idx != -1:
                cand_skill = remaining_candidate_skills[best_idx]
                semantic_matched_list.append(
                    {
                        "jd_skill_name": jd_skill.name,
                        "candidate_skill_name": cand_skill.name,
                        "name": cand_skill.name,
                        "category": cand_skill.category,
                        "match_type": "semantic",
                        "similarity_score": round(best_sim, 4),
                        "confidence": float(getattr(cand_skill, "confidence", 1.0)),
                    }
                )
                used_candidate_indices.add(best_idx)
            else:
                still_unmatched_jd_skills.append(jd_skill)

        return semantic_matched_list, still_unmatched_jd_skills
    except Exception:
        return [], remaining_jd_skills


def enrich_missing_skills(
    missing_jd_skills: list[Skill],
) -> list[dict]:
    """Translates missing JD skills to RADIX codes and enriches with study topics.

    Args:
        missing_jd_skills: List of JD skills that were not matched.

    Returns:
        List of dictionaries with skill_name, category, and study_topics.
    """
    enriched: list[dict] = []

    for skill in missing_jd_skills:
        raw_category = getattr(skill, "category", "SWE")
        translated = translate_skills_list([{"name": skill.name, "category": raw_category}])
        radix_category = translated[0]["category"] if translated else "SWE"

        topics = SKILL_STUDY_TOPICS.get(radix_category, SKILL_STUDY_TOPICS["SWE"])
        enriched.append(
            {
                "name": skill.name,
                "skill_name": skill.name,
                "category": radix_category,
                "study_topics": list(topics),
            }
        )

    return enriched


def get_match_label(score: float) -> str:
    """Returns human-readable qualitative match label based on score.

    Args:
        score: Match score percentage between 0 and 100.

    Returns:
        Qualitative label string.
    """
    if score >= 85.0:
        return "Excellent Match"
    if score >= 70.0:
        return "Strong Match"
    if score >= 55.0:
        return "Moderate Match"
    if score >= 40.0:
        return "Partial Match"
    return "Low Match"


async def run_skill_match(
    candidate_skills: list[Skill],
    jd_skills: list[Skill],
    embedding_svc: EmbeddingService,
) -> SkillMatchResult:
    """Orchestrates two-pass skill matching against a Job Description.

    Args:
        candidate_skills: Candidate's list of Skill instances.
        jd_skills: Job description required Skill instances.
        embedding_svc: Service instance for vector encoding.

    Returns:
        SkillMatchResult with calculated score, matched, and missing skill breakdowns.
    """
    try:
        total_jd = len(jd_skills)
        if total_jd == 0:
            return SkillMatchResult(
                match_score=100.0,
                overall_match_score=100.0,
                matched_skills=[],
                missing_skills=[],
                match_label="Excellent Match",
                total_jd_skills=0,
                total_matched=0,
            )

        exact_matches, rem_jd, rem_cand = pass_one_exact_match(
            jd_skills, candidate_skills
        )

        semantic_matches, unmatched_jd = await pass_two_semantic_match(
            rem_jd, rem_cand, embedding_svc
        )

        all_matched = exact_matches + semantic_matches
        missing_enriched = enrich_missing_skills(unmatched_jd)

        matched_count = len(all_matched)
        weighted_score = sum(
            float(m.get("confidence", 1.0)) * float(m.get("similarity_score", 1.0))
            for m in all_matched
        )

        raw_score = matched_count / total_jd
        final_score = round(
            (raw_score * 0.7 + (weighted_score / total_jd) * 0.3) * 100.0, 2
        )

        label = get_match_label(final_score)

        study_topics = {
            m["name"]: m.get("study_topics", [])
            for m in missing_enriched
            if "name" in m
        }

        matched_skills_objs = [
            Skill(
                name=m.get("name") or m.get("candidate_skill_name") or m.get("jd_skill_name") or "Unknown",
                category=m.get("category") or "SWE",
                confidence=float(m.get("confidence", 1.0)),
            )
            for m in all_matched
        ]

        missing_skills_objs = [
            Skill(
                name=m.get("name") or m.get("skill_name") or "Unknown",
                category=m.get("category") or "SWE",
                confidence=1.0,
            )
            for m in missing_enriched
        ]

        return SkillMatchResult(
            match_score=final_score,
            overall_match_score=final_score,
            matched_skills=matched_skills_objs,
            missing_skills=missing_skills_objs,
            match_label=label,
            total_jd_skills=total_jd,
            total_matched=matched_count,
            study_topics=study_topics,
        )
    except Exception as exc:
        logger.error("Error computing skill match: %s", exc, exc_info=True)
        return SkillMatchResult(
            match_score=0.0,
            overall_match_score=0.0,
            matched_skills=[],
            missing_skills=[],
            match_label="Error computing match",
            total_jd_skills=len(jd_skills),
            total_matched=0,
        )


match_skills_against_jd = run_skill_match


if __name__ == "__main__":
    import asyncio

    mock_jd = [
        Skill(name="Python", category="backend"),
        Skill(name="Postgres", category="database"),
        Skill(name="Kubernetes", category="cloud_devops"),
    ]

    mock_cand = [
        Skill(name="Python 3", category="backend", confidence=0.95),
        Skill(name="PostgreSQL", category="database", confidence=0.9),
        Skill(name="Docker", category="cloud_devops", confidence=0.85),
        Skill(name="React", category="frontend", confidence=0.9),
    ]

    svc = EmbeddingService()
    res = asyncio.run(run_skill_match(mock_cand, mock_jd, svc))
    print(res.model_dump_json(indent=2))
