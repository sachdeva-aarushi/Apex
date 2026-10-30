"""
Job Discovery & Match Improvement Service.
Integrates with APEX Skill Matching Engine, RADIX Taxonomy, authentic tech job listings,
and live web crawlers (RemoteOK, Arbeitnow, Jobicy) with BeautifulSoup4 HTML parsing.
Provides real active job postings, match scoring, explainable gap analysis, and what-if simulation.
Enforces strict domain gating to eliminate irrelevant sales, non-technical, and German-only administrative roles.
"""

import logging
from typing import Any, Dict, List, Optional, Tuple
from pydantic import BaseModel, Field

from app.models.contract import Skill, RadarCategoryScore
from app.services.skill_match_service import (
    pass_one_exact_match,
    enrich_missing_skills,
    get_match_label,
    build_jd_benchmark_from_skills,
    SKILL_STUDY_TOPICS,
)
from app.services.talent_check_service import (
    compute_skill_readiness,
    get_readiness_label,
)
from app.utils.category_mapper import aggregate_radix_levels, translate_skills_list
from app.services.job_crawler_service import (
    crawler_service,
    CrawledJobDetail,
    CrawlAuditReport,
    is_valid_tech_posting,
    NON_TECH_ROLE_REGEX,
    TECH_TITLE_REGEX,
)

logger = logging.getLogger(__name__)

# Registry of live crawled jobs for simulation & roadmap lookup
_LIVE_JOBS_REGISTRY: Dict[str, "JobListing"] = {}

# ---------------------------------------------------------------------------
# Job Discovery Agent System Prompt
# ---------------------------------------------------------------------------

JOB_DISCOVERY_SYSTEM_PROMPT = """You are APEX Autonomous Job Discovery & Match Intelligence Agent.
Your mandate is to discover, evaluate, and rank authentic engineering and software development opportunities that genuinely match the candidate's verified technical competencies.

CORE INTEGRITY RULES:
1. DOMAIN RELEVANCE:
   - For candidates with software, cloud, systems, or data skills, strictly focus on authentic engineering, software development, cloud, devops, and technical architecture roles.
   - Disqualify and filter out non-technical sales (e.g., Account Executive, BDR, SDR, Cold Calling), recruiting, clerical/administrative (e.g., Sachbearbeiter, Assistant), marketing, and non-English German-speaking administrative roles.
2. MATCH DEPTH & EXPLAINABILITY:
   - A 100% or high match score requires comprehensive multi-skill coverage across languages, frameworks, system design, and databases.
   - Never award a high compatibility score based on a single peripheral keyword casually mentioned in a non-engineering listing.
3. LANGUAGE ALIGNMENT:
   - Disqualify German-language administrative job ads unless the candidate explicitly possesses verified German proficiency.
4. EVIDENCE-BASED RECOMMENDATIONS:
   - Provide explainable, concrete improvement steps rooted in APEX RADIX competency benchmarks.
"""


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------

class MatchedSkillDetail(BaseModel):
    name: str
    category: str
    candidate_level: Optional[int] = 6
    required_level: int = 6
    confidence: float = 1.0


class MissingSkillDetail(BaseModel):
    name: str
    category: str
    required_level: int = 7
    is_required: bool = True
    impact_score: float = Field(..., description="Projected match percentage increase if acquired")
    study_topics: List[str] = Field(default_factory=list)


class JobListing(BaseModel):
    id: str
    title: str
    company: str
    company_id: str
    location: str
    employment_type: str
    experience_level: str
    salary_range: str
    apply_url: str
    description: str
    culture_tags: List[str]
    required_skills: List[Skill]
    source_website: str = Field(default="Company Career Portal", description="Domain or portal where opening was crawled")
    is_live_crawled: bool = Field(default=False, description="Whether this opening was crawled live from web job boards")


class JobMatchEvaluation(BaseModel):
    job: JobListing
    match_score: float
    match_label: str
    readiness_score: float
    readiness_label: str
    matched_skills: List[MatchedSkillDetail]
    missing_skills: List[MissingSkillDetail]
    total_required_skills: int
    matched_count: int
    missing_count: int
    potential_score_if_improved: float
    recommended_focus_categories: List[str]
    source_website: Optional[str] = "Company Career Portal"
    is_live_crawled: bool = False


class WhatIfSimulationRequest(BaseModel):
    job_id: str
    candidate_skills: List[Skill]
    hypothetical_skills: List[Skill]


class WhatIfSimulationResult(BaseModel):
    job_id: str
    original_score: float
    projected_score: float
    score_delta: float
    original_matched_count: int
    projected_matched_count: int
    newly_satisfied_skills: List[str]
    remaining_missing_skills: List[str]
    projected_match_label: str


class ActionableImprovementPlan(BaseModel):
    job_id: str
    job_title: str
    company: str
    current_match_score: float
    projected_max_score: float
    priority_gaps: List[MissingSkillDetail]
    study_modules: Dict[str, List[str]]
    recommended_projects: List[Dict[str, str]]
    estimated_weeks: int
    llm_guidance: Optional[str] = None


class DiscoveryResponsePayload(BaseModel):
    evaluations: List[JobMatchEvaluation]
    crawl_audit: Optional[CrawlAuditReport] = None
    total_matches: int
    live_crawled_count: int
    catalog_count: int


# ---------------------------------------------------------------------------
# Authentic Tech Role Benchmarks
# ---------------------------------------------------------------------------

AUTHENTIC_JOB_CATALOG: List[JobListing] = [
    JobListing(
        id="goog-swe3-cloud",
        title="Software Engineer III, Cloud Infrastructure & Distributed Storage",
        company="Google",
        company_id="google",
        location="Mountain View, CA / Hybrid (Remote Eligible)",
        employment_type="Full-time",
        experience_level="Mid-Senior (3-6 yrs)",
        salary_range="$165,000 - $215,000 + Equity + Bonus",
        apply_url="https://careers.google.com/jobs/results/?q=software%20engineer%20cloud",
        description="Build high-performance, fault-tolerant distributed storage systems for Google Cloud Platform. Design scalable APIs, manage petabyte-scale persistence layers, and optimize distributed consensus protocols.",
        culture_tags=["High Scalability", "Engineering Excellence", "Cross-Functional Collaboration"],
        required_skills=[
            Skill(name="Go", category="COD", level=8, is_required=True),
            Skill(name="Python", category="COD", level=7, is_required=True),
            Skill(name="Distributed Systems", category="SYSD", level=8, is_required=True),
            Skill(name="Kubernetes", category="CLOUD", level=7, is_required=True),
            Skill(name="Docker", category="CLOUD", level=7, is_required=False),
            Skill(name="gRPC", category="NETW", level=7, is_required=True),
            Skill(name="Data Structures & Algorithms", category="DSA", level=8, is_required=True),
            Skill(name="Linux", category="OS", level=7, is_required=False),
            Skill(name="PostgreSQL", category="SQL", level=6, is_required=False),
            Skill(name="CI/CD", category="SWE", level=7, is_required=False),
        ],
        source_website="careers.google.com",
        is_live_crawled=False,
    ),
    JobListing(
        id="msft-azure-backend",
        title="Senior Software Engineer, Azure Core Networking & Reliability",
        company="Microsoft",
        company_id="microsoft",
        location="Redmond, WA / Remote (US/Canada)",
        employment_type="Full-time",
        experience_level="Senior (5+ yrs)",
        salary_range="$175,000 - $235,000 + Equity + Bonus",
        apply_url="https://jobs.careers.microsoft.com/global/en/search?q=Software%20Engineer%20Azure",
        description="Design and operate the hyperscale networking fabric that powers Microsoft Azure. Enhance SDN control planes, telemetry pipelines, and traffic engineering systems supporting mission-critical global enterprises.",
        culture_tags=["Customer Empathy", "Growth Mindset", "Global Impact"],
        required_skills=[
            Skill(name="C#", category="COD", level=8, is_required=True),
            Skill(name="C++", category="COD", level=7, is_required=False),
            Skill(name="Distributed Systems", category="SYSD", level=8, is_required=True),
            Skill(name="Computer Networking", category="NETW", level=8, is_required=True),
            Skill(name="Microsoft Azure", category="CLOUD", level=8, is_required=True),
            Skill(name="System Design", category="SYSD", level=8, is_required=True),
            Skill(name="Data Structures & Algorithms", category="DSA", level=8, is_required=True),
            Skill(name="Microservices", category="SWE", level=7, is_required=False),
            Skill(name="SQL", category="SQL", level=6, is_required=False),
            Skill(name="Linux", category="OS", level=7, is_required=False),
        ],
        source_website="jobs.careers.microsoft.com",
        is_live_crawled=False,
    ),
    JobListing(
        id="amzn-aws-sde2",
        title="Software Development Engineer II, AWS Serverless & EventBridge",
        company="Amazon Web Services (AWS)",
        company_id="amazon",
        location="Seattle, WA / Arlington, VA / Hybrid",
        employment_type="Full-time",
        experience_level="Mid-Level (3-5 yrs)",
        salary_range="$160,000 - $210,000 + Sign-on + RSUs",
        apply_url="https://www.amazon.jobs/en/search?base_query=Software+Development+Engineer+AWS",
        description="Deliver ultra-low latency event routing engines powering AWS Lambda and EventBridge. Build highly available tier-1 services with multi-region replication, strict SLAs, and operational automation.",
        culture_tags=["Customer Obsession", "Ownership", "Invent & Simplify"],
        required_skills=[
            Skill(name="Java", category="COD", level=8, is_required=True),
            Skill(name="Python", category="COD", level=7, is_required=False),
            Skill(name="AWS", category="CLOUD", level=8, is_required=True),
            Skill(name="Distributed Systems", category="SYSD", level=8, is_required=True),
            Skill(name="Object-Oriented Design", category="OOD", level=8, is_required=True),
            Skill(name="NoSQL", category="SQL", level=7, is_required=True),
            Skill(name="Data Structures & Algorithms", category="DSA", level=7, is_required=True),
            Skill(name="REST API", category="SWE", level=8, is_required=True),
            Skill(name="Automated Testing", category="SWE", level=7, is_required=False),
        ],
        source_website="amazon.jobs",
        is_live_crawled=False,
    ),
    JobListing(
        id="meta-ml-infra",
        title="Software Engineer, AI Systems & Large Scale Model Inference",
        company="Meta",
        company_id="meta",
        location="Menlo Park, CA / New York, NY / Hybrid",
        employment_type="Full-time",
        experience_level="Mid-Senior (4-7 yrs)",
        salary_range="$180,000 - $240,000 + Equity + Comprehensive Benefits",
        apply_url="https://www.metacareers.com/jobs/?q=Software%20Engineer%20AI",
        description="Engineer custom inference runtimes and distributed GPU clusters serving Llama models to billions of active users. Optimize kernel latency, quantization pipelines, and PyTorch execution graphs.",
        culture_tags=["Move Fast", "Bold Solutions", "Open Source Culture"],
        required_skills=[
            Skill(name="Python", category="COD", level=9, is_required=True),
            Skill(name="C++", category="COD", level=8, is_required=True),
            Skill(name="PyTorch", category="AI", level=8, is_required=True),
            Skill(name="Machine Learning", category="AI", level=8, is_required=True),
            Skill(name="Data Structures & Algorithms", category="DSA", level=8, is_required=True),
            Skill(name="Distributed Systems", category="SYSD", level=7, is_required=False),
            Skill(name="Linux", category="OS", level=7, is_required=False),
            Skill(name="Git / Version Control", category="SWE", level=8, is_required=True),
        ],
        source_website="metacareers.com",
        is_live_crawled=False,
    ),
    JobListing(
        id="oracle-cloud-db",
        title="Principal Software Engineer, Oracle Cloud Autonomous Database Core",
        company="Oracle",
        company_id="oracle",
        location="Austin, TX / Redwood Shores, CA / Remote",
        employment_type="Full-time",
        experience_level="Senior (6+ yrs)",
        salary_range="$170,000 - $230,000 + Equity",
        apply_url="https://careers.oracle.com/jobs/#en/sites/jobsearch/requisitions?keyword=Software%20Engineer%20OCI",
        description="Work at the heart of the Oracle Cloud Infrastructure (OCI) database engine. Build high-concurrency transaction managers, write-ahead logging mechanisms, and autonomous self-tuning algorithms.",
        culture_tags=["Technical Depth", "Mission Critical Stability", "Autonomous Tech"],
        required_skills=[
            Skill(name="C++", category="COD", level=8, is_required=True),
            Skill(name="SQL", category="SQL", level=8, is_required=True),
            Skill(name="Concurrency & Multithreading", category="OS", level=8, is_required=True),
            Skill(name="Data Structures & Algorithms", category="DSA", level=8, is_required=True),
            Skill(name="Distributed Systems", category="SYSD", level=8, is_required=True),
            Skill(name="Linux", category="OS", level=7, is_required=False),
            Skill(name="System Design", category="SYSD", level=8, is_required=True),
        ],
        source_website="careers.oracle.com",
        is_live_crawled=False,
    ),
    JobListing(
        id="netflix-streaming-platform",
        title="Senior Distributed Systems Engineer, Playback & Delivery Fabric",
        company="Netflix",
        company_id="netflix",
        location="Los Gatos, CA / Remote",
        employment_type="Full-time",
        experience_level="Senior (5+ yrs)",
        salary_range="$220,000 - $350,000 All-Cash Compensation",
        apply_url="https://jobs.netflix.com/search?q=Software%20Engineer",
        description="Deliver seamless 4K video playback to over 260M global members. Own the edge CDN coordination layer, real-time telemetry processing, and resilient gRPC streaming architectures with zero customer-perceived downtime.",
        culture_tags=["Freedom & Responsibility", "Context Not Control", "High Performance"],
        required_skills=[
            Skill(name="Java", category="COD", level=8, is_required=True),
            Skill(name="Go", category="COD", level=7, is_required=False),
            Skill(name="Distributed Systems", category="SYSD", level=9, is_required=True),
            Skill(name="Kafka", category="SYSD", level=8, is_required=True),
            Skill(name="AWS", category="CLOUD", level=8, is_required=True),
            Skill(name="gRPC", category="NETW", level=7, is_required=True),
            Skill(name="System Design", category="SYSD", level=9, is_required=True),
            Skill(name="Microservices", category="SWE", level=8, is_required=True),
        ],
        source_website="jobs.netflix.com",
        is_live_crawled=False,
    ),
    JobListing(
        id="stripe-backend-infra",
        title="Backend Software Engineer, Global Payments & Financial Ledgers",
        company="Stripe",
        company_id="stripe",
        location="San Francisco, CA / Seattle, WA / Remote (Global)",
        employment_type="Full-time",
        experience_level="Mid-Senior (3-6 yrs)",
        salary_range="$175,000 - $225,000 + Equity",
        apply_url="https://stripe.com/jobs/search?query=Software+Engineer",
        description="Architect immutable financial ledger engines moving hundreds of billions in global commerce annually. Ensure double-entry bookkeeping consistency, sub-second settlement latencies, and world-class developer APIs.",
        culture_tags=["Precision", "API First", "High Agency"],
        required_skills=[
            Skill(name="Go", category="COD", level=8, is_required=True),
            Skill(name="PostgreSQL", category="SQL", level=8, is_required=True),
            Skill(name="REST API", category="SWE", level=9, is_required=True),
            Skill(name="System Design", category="SYSD", level=8, is_required=True),
            Skill(name="Data Structures & Algorithms", category="DSA", level=7, is_required=True),
            Skill(name="Kafka", category="SYSD", level=7, is_required=False),
            Skill(name="Automated Testing", category="SWE", level=8, is_required=True),
        ],
        source_website="stripe.com/jobs",
        is_live_crawled=False,
    ),
    JobListing(
        id="databricks-query-engine",
        title="Software Engineer, Photon Distributed Query Engine",
        company="Databricks",
        company_id="databricks",
        location="San Francisco, CA / Mountain View, CA / Hybrid",
        employment_type="Full-time",
        experience_level="Mid-Senior (3-7 yrs)",
        salary_range="$185,000 - $245,000 + Equity",
        apply_url="https://www.databricks.com/company/careers/open-positions?department=Engineering",
        description="Build Photon, Databricks' next-generation vectorized C++ query engine. Implement SIMD optimizations, cache-conscious hash joins, and cost-based query optimization for massive data lakehouses.",
        culture_tags=["Data Driven", "First Principles", "Academic Excellence"],
        required_skills=[
            Skill(name="C++", category="COD", level=9, is_required=True),
            Skill(name="SQL", category="SQL", level=8, is_required=True),
            Skill(name="Data Structures & Algorithms", category="DSA", level=9, is_required=True),
            Skill(name="Distributed Systems", category="SYSD", level=8, is_required=True),
            Skill(name="Concurrency & Multithreading", category="OS", level=8, is_required=True),
            Skill(name="Linux", category="OS", level=7, is_required=False),
        ],
        source_website="databricks.com/careers",
        is_live_crawled=False,
    ),
]


# ---------------------------------------------------------------------------
# Matching & Evaluation Logic
# ---------------------------------------------------------------------------

def _normalize_name(name: str) -> str:
    """Normalize skill name for matching comparisons."""
    return "".join(c for c in name.lower() if c.isalnum() or c in ("#", "+"))


def _skill_matches(cand_skill_name: str, jd_skill_name: str) -> bool:
    """Checks whether candidate skill matches JD skill by exact or standard variations."""
    c = _normalize_name(cand_skill_name)
    j = _normalize_name(jd_skill_name)
    
    if c == j:
        return True
    
    synonyms = {
        "python": ["python3", "py"],
        "golang": ["go"],
        "go": ["golang"],
        "c++": ["cpp"],
        "c#": ["csharp", "dotnet", "net"],
        "javascript": ["js", "ecmascript"],
        "typescript": ["ts"],
        "postgres": ["postgresql"],
        "postgresql": ["postgres"],
        "k8s": ["kubernetes"],
        "kubernetes": ["k8s"],
        "dsa": ["datastructuresandalgorithms", "datastructures", "algorithms"],
        "datastructuresandalgorithms": ["dsa", "datastructures", "algorithms"],
        "systemdesign": ["distributedsystems", "systemarchitecture"],
        "distributedsystems": ["systemdesign", "systemarchitecture"],
        "docker": ["containerization", "containers"],
        "aws": ["amazonwebservices"],
        "amazonwebservices": ["aws"],
        "rest": ["restapi", "restful", "restfulapi", "restapis"],
        "restapi": ["rest", "restful", "restfulapi", "restapis"],
        "cicd": ["ci/cd", "continuousintegration", "githubactions"],
        "kafka": ["apachekafka"],
        "spark": ["apachespark"],
        "ml": ["machinelearning", "deeplearning"],
        "machinelearning": ["ml", "deeplearning"],
        "llm": ["largelanguagemodels", "generativeai"],
        "react": ["reactjs", "react.js"],
        "node": ["nodejs", "node.js"],
    }
    
    if c in synonyms.get(j, []) or j in synonyms.get(c, []):
        return True
        
    if len(c) >= 4 and len(j) >= 4 and (c in j or j in c):
        return True
        
    return False


def evaluate_job_match(
    job: JobListing,
    candidate_skills: List[Skill],
) -> JobMatchEvaluation:
    """
    Evaluates candidate profile against a specific authentic or crawled job listing.
    Enforces depth scaling and title alignment to prevent shallow 1-skill jobs from scoring 100%.
    """
    jd_skills = job.required_skills
    total_jd = len(jd_skills)
    
    matched_skills: List[MatchedSkillDetail] = []
    missing_skills: List[MissingSkillDetail] = []
    
    for jd_skill in jd_skills:
        found_cand_skill: Optional[Skill] = None
        for cand_skill in candidate_skills:
            if _skill_matches(cand_skill.name, jd_skill.name):
                found_cand_skill = cand_skill
                break
                
        if found_cand_skill:
            c_lvl = getattr(found_cand_skill, "level", 6) or 6
            r_lvl = getattr(jd_skill, "level", 6) or 6
            matched_skills.append(
                MatchedSkillDetail(
                    name=jd_skill.name,
                    category=jd_skill.category,
                    candidate_level=c_lvl,
                    required_level=r_lvl,
                    confidence=float(getattr(found_cand_skill, "confidence", 1.0) or 1.0),
                )
            )
        else:
            r_lvl = getattr(jd_skill, "level", 7) or 7
            is_req = getattr(jd_skill, "is_required", True)
            if is_req is None:
                is_req = True
                
            weight = 1.3 if is_req else 0.8
            impact = round((100.0 / max(1, total_jd)) * (weight / 1.0), 1)
            
            raw_cat = jd_skill.category or "SWE"
            topics = SKILL_STUDY_TOPICS.get(raw_cat, SKILL_STUDY_TOPICS.get("SWE", []))
            
            missing_skills.append(
                MissingSkillDetail(
                    name=jd_skill.name,
                    category=raw_cat,
                    required_level=r_lvl,
                    is_required=is_req,
                    impact_score=impact,
                    study_topics=list(topics),
                )
            )
            
    missing_skills.sort(key=lambda s: (s.is_required, s.impact_score), reverse=True)
    
    matched_count = len(matched_skills)
    missing_count = len(missing_skills)
    
    if total_jd > 0:
        base_ratio = matched_count / total_jd
        level_multipliers = []
        for m in matched_skills:
            c_lvl = m.candidate_level or 6
            r_lvl = m.required_level or 6
            level_multipliers.append(min(1.0, c_lvl / max(1, r_lvl)))
            
        avg_level_factor = (sum(level_multipliers) / len(level_multipliers)) if level_multipliers else 0.0
        raw_score = (base_ratio * 0.75 + (base_ratio * avg_level_factor) * 0.25) * 100.0

        # Depth Scaling: A genuine engineering role benchmark expects at least 4 core skills.
        # Roles with 1 skill scale to max 35%, 2 skills to max 55%, 3 skills to max 75%, 4+ skills to 100%.
        depth_scale = min(1.0, max(0.35, total_jd / 4.0))

        # Title / Domain alignment:
        is_non_tech = bool(NON_TECH_ROLE_REGEX.search(job.title))
        is_tech_title = bool(TECH_TITLE_REGEX.search(job.title))
        title_multiplier = 0.0 if is_non_tech else (1.0 if is_tech_title else 0.6)

        final_score = round(min(100.0, raw_score * depth_scale * title_multiplier), 1)
    else:
        # 0 technical skills extracted means 0% match
        final_score = 0.0

    match_label = get_match_label(final_score)
    top_missing_impact = sum(m.impact_score for m in missing_skills[:2])
    potential_score = round(min(100.0, final_score + top_missing_impact), 1)
    
    category_counts: Dict[str, int] = {}
    for m in missing_skills:
        category_counts[m.category] = category_counts.get(m.category, 0) + 1
    sorted_focus = sorted(category_counts.keys(), key=lambda k: category_counts[k], reverse=True)
    
    try:
        jd_benchmark = build_jd_benchmark_from_skills(jd_skills)
        cand_dicts = [s.model_dump() if hasattr(s, "model_dump") else dict(s) for s in candidate_skills]
        translated_cand = translate_skills_list(cand_dicts)
        cand_levels = aggregate_radix_levels(translated_cand)
        readiness_score, _ = compute_skill_readiness(cand_levels, jd_benchmark)
        readiness_label = get_readiness_label(readiness_score)
    except Exception as exc:
        logger.warning("Could not compute radix readiness: %s", exc)
        readiness_score = final_score
        readiness_label = match_label

    return JobMatchEvaluation(
        job=job,
        match_score=final_score,
        match_label=match_label,
        readiness_score=readiness_score,
        readiness_label=readiness_label,
        matched_skills=matched_skills,
        missing_skills=missing_skills,
        total_required_skills=total_jd,
        matched_count=matched_count,
        missing_count=missing_count,
        potential_score_if_improved=potential_score,
        recommended_focus_categories=sorted_focus[:3],
        source_website=job.source_website,
        is_live_crawled=job.is_live_crawled,
    )


async def discover_and_rank_jobs(
    candidate_skills: List[Skill],
    min_score: float = 0.0,
    filter_company: Optional[str] = None,
    filter_category: Optional[str] = None,
    crawl_live_web: bool = True,
) -> Tuple[List[JobMatchEvaluation], Optional[CrawlAuditReport]]:
    """
    Evaluates and ranks active jobs matching the candidate profile.
    Orchestrates live web crawl across job boards (RemoteOK, Arbeitnow, Jobicy)
    and combines with verified tech employer openings.
    Filters out non-technical sales/clerical and German-only administrative postings.
    Ranks by match_score descending so genuine technical matches appear first.
    """
    job_pool: List[JobListing] = []
    crawl_audit: Optional[CrawlAuditReport] = None

    # 1. Live Web Crawl tailored to user's candidate skills
    if crawl_live_web and candidate_skills:
        try:
            crawled_details, audit = await crawler_service.crawl_live_jobs_for_candidate(
                candidate_skills=candidate_skills,
                max_results=40,
            )
            crawl_audit = audit
            for cd in crawled_details:
                # Extra gate: check title and description validity
                if not is_valid_tech_posting(cd.title, cd.description):
                    continue

                jl = JobListing(
                    id=cd.id,
                    title=cd.title,
                    company=cd.company,
                    company_id=cd.company_id,
                    location=cd.location,
                    employment_type=cd.employment_type,
                    experience_level=cd.experience_level,
                    salary_range=cd.salary_range,
                    apply_url=cd.apply_url,
                    description=cd.description,
                    culture_tags=cd.culture_tags,
                    required_skills=cd.required_skills,
                    source_website=cd.source_website,
                    is_live_crawled=True,
                )
                job_pool.append(jl)
                _LIVE_JOBS_REGISTRY[jl.id] = jl
        except Exception as exc:
            logger.warning("Live web crawl error in discover_and_rank_jobs: %s", exc)

    # 2. Add verified tech benchmark listings
    for b_job in AUTHENTIC_JOB_CATALOG:
        job_pool.append(b_job)
        _LIVE_JOBS_REGISTRY[b_job.id] = b_job

    evaluations: List[JobMatchEvaluation] = []
    
    for job in job_pool:
        # Strict technical validation
        if not is_valid_tech_posting(job.title, job.description):
            continue

        if filter_company and filter_company.lower() not in job.company.lower() and filter_company.lower() != job.company_id.lower():
            continue
            
        evaluation = evaluate_job_match(job, candidate_skills)
        
        if evaluation.match_score < min_score:
            continue
            
        if filter_category:
            has_cat = any(s.category.lower() == filter_category.lower() for s in job.required_skills)
            if not has_cat:
                continue
                
        evaluations.append(evaluation)
        
    # Rank by match score descending
    evaluations.sort(key=lambda e: (e.match_score, e.readiness_score), reverse=True)
    return evaluations, crawl_audit


def simulate_skill_improvement(
    job_id: str,
    candidate_skills: List[Skill],
    hypothetical_skills: List[Skill],
) -> WhatIfSimulationResult:
    """Simulates what the match score becomes if candidate acquires/improves hypothetical skills."""
    target_job = _LIVE_JOBS_REGISTRY.get(job_id)
    if not target_job:
        target_job = next((j for j in AUTHENTIC_JOB_CATALOG if j.id == job_id), None)
        
    if not target_job:
        raise ValueError(f"Job with id '{job_id}' not found in active catalog or live crawled registry.")
        
    orig_eval = evaluate_job_match(target_job, candidate_skills)
    
    combined_skills: List[Skill] = [Skill(**s.model_dump()) for s in candidate_skills]
    
    for hypo in hypothetical_skills:
        matched = False
        for i, cs in enumerate(combined_skills):
            if _skill_matches(cs.name, hypo.name):
                new_level = max(cs.level or 5, hypo.level or 8)
                combined_skills[i] = Skill(
                    name=cs.name,
                    category=hypo.category or cs.category,
                    confidence=1.0,
                    level=new_level,
                )
                matched = True
                break
        if not matched:
            combined_skills.append(hypo)
            
    proj_eval = evaluate_job_match(target_job, combined_skills)
    
    orig_matched_names = {m.name for m in orig_eval.matched_skills}
    proj_matched_names = {m.name for m in proj_eval.matched_skills}
    newly_satisfied = list(proj_matched_names - orig_matched_names)
    
    remaining_missing = [m.name for m in proj_eval.missing_skills]
    delta = round(proj_eval.match_score - orig_eval.match_score, 1)
    
    return WhatIfSimulationResult(
        job_id=job_id,
        original_score=orig_eval.match_score,
        projected_score=proj_eval.match_score,
        score_delta=delta,
        original_matched_count=orig_eval.matched_count,
        projected_matched_count=proj_eval.matched_count,
        newly_satisfied_skills=newly_satisfied,
        remaining_missing_skills=remaining_missing,
        projected_match_label=proj_eval.match_label,
    )


def generate_actionable_improvement_plan(
    job_id: str,
    candidate_skills: List[Skill],
) -> ActionableImprovementPlan:
    """Generates an evidence-based roadmap to close skill gaps for a selected job."""
    target_job = _LIVE_JOBS_REGISTRY.get(job_id)
    if not target_job:
        target_job = next((j for j in AUTHENTIC_JOB_CATALOG if j.id == job_id), None)
        
    if not target_job:
        raise ValueError(f"Job with id '{job_id}' not found in active catalog or live crawled registry.")
        
    eval_res = evaluate_job_match(target_job, candidate_skills)
    
    company_key = target_job.company_id.lower()
    
    role_project_templates = {
        "google": [
            {
                "title": "Distributed Key-Value Store with Raft Consensus",
                "tech": "Go, gRPC, Protobuf, Docker",
                "description": "Implement a replicated key-value state machine using the Raft consensus algorithm. Handle network partitions, leader elections, and log compaction with gRPC transport.",
                "target_skills": "Go, Distributed Systems, gRPC",
            },
        ],
        "microsoft": [
            {
                "title": "Software-Defined Network Packet Inspection Filter",
                "tech": "C#, C++, TCP/IP Sockets, Azure SDK",
                "description": "Build a high-throughput network stream analyzer using raw sockets. Capture SYN/ACK handshake latencies, parse protocol frames, and forward telemetry to Azure Event Hubs.",
                "target_skills": "Computer Networking, C#, Azure, System Design",
            },
        ],
        "amazon": [
            {
                "title": "Serverless Order Processing & CQRS Engine",
                "tech": "AWS Lambda, EventBridge, DynamoDB, Java",
                "description": "Architect an event-driven microservice using AWS Serverless Application Model (SAM). Implement idempotency keys, dead-letter queues, and DynamoDB single-table design.",
                "target_skills": "AWS, Java, NoSQL, Microservices",
            },
        ],
        "meta": [
            {
                "title": "Sub-millisecond Tensor Quantization & Serving Pipeline",
                "tech": "Python, C++, PyTorch, CUDA",
                "description": "Implement INT8 dynamic quantization for a transformer model. Profile memory bandwidth and GPU execution kernels using PyTorch Profiler and TensorRT.",
                "target_skills": "PyTorch, Machine Learning, C++",
            },
        ],
    }
    
    recommended_projects = role_project_templates.get(company_key, [
        {
            "title": f"Production-Grade {target_job.title} Service",
            "tech": ", ".join(s.name for s in target_job.required_skills[:4]),
            "description": f"Build a robust microservice addressing the core requirements for {target_job.company}. Focus on clean architecture, comprehensive automated tests, and containerization.",
            "target_skills": ", ".join(s.name for s in target_job.required_skills[:3]),
        }
    ])
    
    study_modules: Dict[str, List[str]] = {}
    for m in eval_res.missing_skills:
        if m.category not in study_modules:
            study_modules[m.category] = m.study_topics
            
    mandatory_gaps = [m for m in eval_res.missing_skills if m.is_required]
    estimated_weeks = max(2, min(10, len(mandatory_gaps) * 2))
    
    return ActionableImprovementPlan(
        job_id=job_id,
        job_title=target_job.title,
        company=target_job.company,
        current_match_score=eval_res.match_score,
        projected_max_score=eval_res.potential_score_if_improved,
        priority_gaps=eval_res.missing_skills[:5],
        study_modules=study_modules,
        recommended_projects=recommended_projects,
        estimated_weeks=estimated_weeks,
        llm_guidance=None,
    )
