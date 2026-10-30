import logging
logger = logging.getLogger(__name__)
"""Skill match service for comparing candidate competencies with job description requirements."""

import math
from typing import Any
from app.models.contract import Skill, SkillMatchResult, RadarCategoryScore
from app.services.embedding_service import EmbeddingService
from app.services.talent_check_service import (
    compute_skill_readiness,
    get_readiness_label,
)
from app.utils.category_mapper import aggregate_radix_levels, translate_skills_list
from app.utils.text_cleaning import normalize_skill_name

RADIX_BENCHMARK_CATEGORIES: list[str] = [
    "COD",
    "DSA",
    "OOD",
    "APTI",
    "COMM",
    "AI",
    "CLOUD",
    "SQL",
    "SWE",
    "SYSD",
    "NETW",
    "OS",
]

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
        "Modern Full-Stack Web Architecture",
        "RESTful and GraphQL API Design",
        "Client-Side State Management and Performance",
        "Automated Testing (Unit, Integration, E2E)",
    ],
    "SYSD": [
        "High-Availability and Fault-Tolerant Systems",
        "Horizontal Partitioning and Consistent Hashing",
        "Distributed Caching with Redis and Memcached",
        "Asynchronous Messaging with Kafka and RabbitMQ",
    ],
    "NETW": [
        "TCP/IP, UDP, and Socket Programming",
        "HTTP/1.1, HTTP/2, and HTTP/3 Protocols",
        "DNS Resolution, Routing, and Load Balancing",
        "TLS/SSL Encryption and Network Security",
    ],
    "OS": [
        "Processes, Threads, and Concurrency Primitives",
        "Memory Management, Virtual Memory, and Paging",
        "Linux File Systems and Inode Architecture",
        "Inter-Process Communication (IPC) and Signals",
    ],
}


def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    """Calculates cosine similarity between two numeric vectors.

    Args:
        vec_a: First vector of floating-point values.
        vec_b: Second vector of floating-point values.

    Returns:
        Cosine similarity bounded between 0.0 and 1.0.
    """
    dot_product = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))

    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0

    return max(0.0, min(1.0, dot_product / (norm_a * norm_b)))


def _normalize(skill_name: str) -> str:
    """Normalizes skill name for exact matching by lowercase and strip.

    Args:
        skill_name: Raw skill string.

    Returns:
        Stripped lowercase string.
    """
    return normalize_skill_name(skill_name)


def pass_one_exact_match(
    jd_skills: list[Skill], candidate_skills: list[Skill]
) -> tuple[list[dict], list[Skill], list[Skill]]:
    """Performs case-insensitive exact matching between JD and candidate skills.

    Args:
        jd_skills: List of Skill objects from job description.
        candidate_skills: List of Skill objects from candidate profile.

    Returns:
        A tuple of (matched_pairs, remaining_jd_skills, remaining_candidate_skills).
        Each matched pair is a dict with candidate_skill_name, jd_skill_name,
        confidence, and category.
    """
    matched: list[dict] = []
    rem_cand: list[Skill] = list(candidate_skills)
    rem_jd: list[Skill] = []

    for jd_skill in jd_skills:
        jd_norm = _normalize(jd_skill.name)
        found = False

        for idx, cand_skill in enumerate(rem_cand):
            cand_norm = _normalize(cand_skill.name)
            if jd_norm == cand_norm:
                raw_category = getattr(jd_skill, "category", "SWE")
                translated = translate_skills_list([{"name": jd_skill.name, "category": raw_category}])
                radix_category = translated[0]["category"] if translated else "SWE"

                matched.append(
                    {
                        "candidate_skill_name": cand_skill.name,
                        "jd_skill_name": jd_skill.name,
                        "name": jd_skill.name,
                        "confidence": float(getattr(cand_skill, "confidence", 1.0)),
                        "similarity_score": 1.0,
                        "category": radix_category,
                    }
                )
                rem_cand.pop(idx)
                found = True
                break

        if not found:
            rem_jd.append(jd_skill)

    return matched, rem_jd, rem_cand


async def pass_two_semantic_match(
    remaining_jd_skills: list[Skill],
    remaining_candidate_skills: list[Skill],
    embedding_svc: EmbeddingService,
) -> tuple[list[dict], list[Skill]]:
    """Performs vector-based semantic matching for remaining unmatched skills.

    Uses EmbeddingService to encode skill names and computes cosine similarity.
    Matches are accepted if cosine similarity is >= 0.78.

    Args:
        remaining_jd_skills: Unmatched JD skills from pass one.
        remaining_candidate_skills: Unmatched candidate skills from pass one.
        embedding_svc: Service instance providing text embeddings.

    Returns:
        A tuple of (semantic_matches, unmatched_jd_skills).
    """
    if not remaining_jd_skills or not remaining_candidate_skills or not embedding_svc:
        return [], remaining_jd_skills

    try:
        jd_texts = [s.name for s in remaining_jd_skills]
        cand_texts = [s.name for s in remaining_candidate_skills]

        jd_vectors = embedding_svc.encode_batch(jd_texts)
        cand_vectors = embedding_svc.encode_batch(cand_texts)

        semantic_matches: list[dict] = []
        unmatched_jd: list[Skill] = []
        used_cand_indices: set[int] = set()

        for jd_idx, jd_skill in enumerate(remaining_jd_skills):
            best_score = 0.0
            best_cand_idx = -1

            for cand_idx, cand_skill in enumerate(remaining_candidate_skills):
                if cand_idx in used_cand_indices:
                    continue

                sim = _cosine_similarity(jd_vectors[jd_idx], cand_vectors[cand_idx])
                if sim > best_score:
                    best_score = sim
                    best_cand_idx = cand_idx

            if best_score >= 0.78 and best_cand_idx != -1:
                cand_skill = remaining_candidate_skills[best_cand_idx]
                used_cand_indices.add(best_cand_idx)

                raw_category = getattr(jd_skill, "category", "SWE")
                translated = translate_skills_list([{"name": jd_skill.name, "category": raw_category}])
                radix_category = translated[0]["category"] if translated else "SWE"

                semantic_matches.append(
                    {
                        "candidate_skill_name": cand_skill.name,
                        "jd_skill_name": jd_skill.name,
                        "name": jd_skill.name,
                        "confidence": float(getattr(cand_skill, "confidence", 1.0)),
                        "similarity_score": round(best_score, 4),
                        "category": radix_category,
                    }
                )
            else:
                unmatched_jd.append(jd_skill)

        return semantic_matches, unmatched_jd
    except Exception as exc:
        logger.warning("Semantic skill matching failed: %s", exc)
        return [], remaining_jd_skills


def enrich_missing_skills(missing_jd_skills: list[Skill]) -> list[dict]:
    """Attaches RADIX category and curated study topics to each missing skill.

    Args:
        missing_jd_skills: List of JD Skill objects not matched by the candidate.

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


def build_jd_benchmark_from_skills(jd_skills: list[Skill]) -> dict[str, int]:
    """
    Converts JD skill list into a required_levels dict keyed by 
    RADIX category code.
    
    For each skill in jd_skills:
      - Translate its category to RADIX using translate_skills_list
      - Use the skill's level field if present, else default to 7
        (mid-senior bar — reasonable JD default)
      - For categories with multiple skills, take the max level
    
    Returns a dict with all 12 RADIX codes present.
    Missing categories default to 5 (baseline expectation).
    """
    category_max: dict[str, int] = {}

    for skill in jd_skills:
        raw_name = getattr(skill, "name", "") if not isinstance(skill, dict) else skill.get("name", "")
        raw_cat = getattr(skill, "category", "SWE") if not isinstance(skill, dict) else skill.get("category", "SWE")
        lvl = getattr(skill, "level", None) if not isinstance(skill, dict) else skill.get("level")
        skill_level = int(lvl) if lvl is not None else 7

        skill_dict = [{"name": raw_name, "category": raw_cat, "level": skill_level}]
        translated = translate_skills_list(skill_dict)

        for item in translated:
            code = item.get("category")
            if code:
                category_max[code] = max(category_max.get(code, 0), skill_level)

    benchmark: dict[str, int] = {}
    for code in RADIX_BENCHMARK_CATEGORIES:
        benchmark[code] = category_max.get(code, 5)

    return benchmark


async def run_skill_match(
    candidate_skills: list[Skill],
    jd_skills: list[Skill],
    embedding_svc: Any = None,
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
                readiness_score=0.0,
                radar_data=[],
                readiness_label="",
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

        # Compute readiness score, radar data, and readiness label against JD benchmark
        readiness_score: float = 0.0
        radar_data: list[RadarCategoryScore] = []
        readiness_label: str = ""

        try:
            required_levels = build_jd_benchmark_from_skills(jd_skills)

            cand_dicts = [
                s.model_dump() if hasattr(s, "model_dump") else (dict(s) if isinstance(s, dict) else {"name": getattr(s, "name", ""), "category": getattr(s, "category", "SWE"), "level": getattr(s, "level", 5)})
                for s in candidate_skills
            ]
            translated_cand = translate_skills_list(cand_dicts)
            candidate_levels = aggregate_radix_levels(translated_cand)

            skill_readiness, gap_items = compute_skill_readiness(candidate_levels, required_levels)
            readiness_score = skill_readiness

            for item in gap_items:
                cat_code = getattr(item, "category_code", getattr(item, "category", ""))
                cand_lvl = getattr(item, "candidate_level", getattr(item, "current_level", 0))
                req_lvl = getattr(item, "required_level", 0)
                radar_data.append(
                    RadarCategoryScore(
                        category_id=cat_code,
                        category_name=cat_code,
                        candidate_score=float(cand_lvl),
                        company_benchmark=float(req_lvl),
                        gap=float(cand_lvl - req_lvl),
                    )
                )

            readiness_label = get_readiness_label(skill_readiness)
        except Exception as eval_exc:
            logger.warning("Error computing JD readiness assessment: %s", eval_exc)
            readiness_score = 0.0
            radar_data = []
            readiness_label = ""

        return SkillMatchResult(
            match_score=final_score,
            overall_match_score=final_score,
            matched_skills=matched_skills_objs,
            missing_skills=missing_skills_objs,
            match_label=label,
            total_jd_skills=total_jd,
            total_matched=matched_count,
            study_topics=study_topics,
            readiness_score=readiness_score,
            radar_data=radar_data,
            readiness_label=readiness_label,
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
            readiness_score=0.0,
            radar_data=[],
            readiness_label="",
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
