"""
Talent Check Scoring Service.
Evaluates candidate profile readiness against target company benchmarks across 12 categories,
computes culture fit cosine similarity, and enriches deficits with curated study topics.
"""

from typing import Any, Dict, List
from ..models.contract import RadarCategoryScore, SkillGapItem, TalentCheckResult
from ..utils.scoring import cosine_similarity_scores

# 12 Core Technical and Cultural Categories
RADAR_CATEGORIES = [
    ("frontend", "Frontend Development"),
    ("backend", "Backend Architecture"),
    ("cloud_devops", "Cloud & DevOps"),
    ("database", "Database Systems"),
    ("ml_ai", "Machine Learning & AI"),
    ("data_engineering", "Data Engineering"),
    ("system_design", "System Design & Scalability"),
    ("security", "Security & Authentication"),
    ("testing_qa", "Testing & QA"),
    ("algorithms", "Algorithms & Data Structures"),
    ("leadership", "Leadership & Collaboration"),
    ("product_thinking", "Product & Business Thinking"),
]

DEFAULT_STUDY_TOPICS: Dict[str, List[str]] = {
    "frontend": ["Modern React Patterns", "Core Web Vitals Optimization", "State Machine Architecture"],
    "backend": ["Distributed Concurrency", "Event-Driven Microservices", "gRPC Protocol Design"],
    "cloud_devops": ["Kubernetes Deployment Strategies", "Terraform Infrastructure as Code", "GitOps & CI/CD"],
    "database": ["Index Selection & Query Plans", "Distributed Transactions (2PC & Sagas)", "Database Sharding"],
    "ml_ai": ["Transformer Architectures", "Vector Embeddings & RAG", "Model Serving Optimization"],
    "data_engineering": ["Apache Spark Streaming", "Data Lakehouse Table Formats", "Idempotent Data Pipelines"],
    "system_design": ["Consistent Hashing", "Distributed Caching Strategies", "Rate Limiting Algorithms"],
    "security": ["OAuth 2.0 & OIDC Implementations", "Zero-Trust Architecture", "Application Threat Modeling"],
    "testing_qa": ["Contract Testing with Pact", "End-to-End Automation", "Chaos Engineering"],
    "algorithms": ["Dynamic Programming", "Graph Traversal & Shortest Path", "Trie & String Algorithms"],
    "leadership": ["Cross-functional Team Alignment", "Technical RFC Writing", "Engineering Mentorship"],
    "product_thinking": ["Hypothesis-Driven Development", "North Star Metrics", "Customer Problem Validation"],
}


def evaluate_talent_readiness(
    profile_skills: Dict[str, int],
    profile_culture: Dict[str, Any],
    company_id: str,
    company_name: str,
    company_benchmarks: Dict[str, int],
    company_culture: Dict[str, int],
) -> TalentCheckResult:
    """
    Computes candidate readiness across 12 categories against target company.
    """
    radar_data: List[RadarCategoryScore] = []
    gaps: List[SkillGapItem] = []
    total_candidate_pts = 0.0
    total_benchmark_pts = 0.0

    for cat_id, cat_name in RADAR_CATEGORIES:
        cand_level = float(profile_skills.get(cat_id, 5))
        bench_level = float(company_benchmarks.get(cat_id, 7))
        gap_delta = cand_level - bench_level

        radar_data.append(RadarCategoryScore(
            category_id=cat_id,
            category_name=cat_name,
            candidate_score=cand_level,
            company_benchmark=bench_level,
            gap=gap_delta
        ))

        total_candidate_pts += min(cand_level, bench_level)
        total_benchmark_pts += bench_level

        # Record gap if candidate is below benchmark
        if gap_delta < 0:
            topics = DEFAULT_STUDY_TOPICS.get(cat_id, ["Advanced Technical Foundations"])
            gaps.append(SkillGapItem(
                category=cat_name,
                required_level=int(bench_level),
                current_level=int(cand_level),
                gap_delta=int(abs(gap_delta)),
                study_topics=topics
            ))

    # Calculate skill readiness score (0-100)
    skill_readiness_score = (
        round((total_candidate_pts / total_benchmark_pts) * 100.0, 1)
        if total_benchmark_pts > 0 else 0.0
    )

    # Compute culture fit score using cosine similarity
    cand_culture_vec = [
        float(profile_culture.get("burnout_tolerance", 5)),
        float(profile_culture.get("remote_preference", 7)),
        float(profile_culture.get("collaboration_level", 8)),
        float(profile_culture.get("pace_of_work", 7)),
        float(profile_culture.get("innovation_appetite", 8)),
    ]
    comp_culture_vec = [
        float(company_culture.get("burnout_tolerance", 6)),
        float(company_culture.get("remote_preference", 6)),
        float(company_culture.get("collaboration_level", 8)),
        float(company_culture.get("pace_of_work", 8)),
        float(company_culture.get("innovation_appetite", 8)),
    ]
    culture_fit_score = cosine_similarity_scores(cand_culture_vec, comp_culture_vec)

    # Combined overall score: 70% skill readiness, 30% culture fit
    overall_readiness_score = round((0.7 * skill_readiness_score) + (0.3 * culture_fit_score), 1)

    return TalentCheckResult(
        company_id=company_id,
        company_name=company_name,
        overall_readiness_score=overall_readiness_score,
        skill_readiness_score=skill_readiness_score,
        culture_fit_score=culture_fit_score,
        radar_data=radar_data,
        gaps=gaps
    )
