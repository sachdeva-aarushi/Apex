"""
Pathly Planner Service.
Additive career-planning and preparation roadmap generator for APEX.
Pure Python implementation (no LLM). Numbers, scores, gaps, and hours are
strictly computed via deterministic math.
"""

from __future__ import annotations

import os
import re
from typing import Any, Dict, List, Optional, Set, Tuple

from app.models.contract import Skill, TalentCheckResult, SkillMatchResult
from app.services.best_fit_service import SEEDED_COMPANIES_BENCHMARKS
from app.services.skill_match_service import match_skills_against_jd
from app.services.talent_check_service import evaluate_talent_readiness

# Strictly allowed RADIX Category Codes
VALID_RADIX_CODES: Tuple[str, ...] = (
    "COD", "DSA", "OOD", "APTI", "COMM", "AI",
    "CLOUD", "SQL", "SWE", "SYSD", "NETW", "OS", "OTHER"
)

RADIX_CATEGORY_WEIGHTS: Dict[str, float] = {
    "COD": 1.25,
    "DSA": 1.30,
    "SYSD": 1.25,
    "SWE": 1.10,
    "CLOUD": 1.15,
    "SQL": 1.10,
    "AI": 1.05,
    "OS": 1.00,
    "NETW": 0.95,
    "OOD": 0.95,
    "APTI": 0.85,
    "COMM": 0.85,
    "OTHER": 0.75,
}

RADIX_CATEGORY_NAMES: Dict[str, str] = {
    "COD": "Coding & Scripting",
    "DSA": "Data Structures & Algorithms",
    "OOD": "Object-Oriented Design & Principles",
    "APTI": "Aptitude & Problem Solving",
    "COMM": "Communication & Collaboration",
    "AI": "Artificial Intelligence & ML",
    "CLOUD": "Cloud Computing & DevOps",
    "SQL": "SQL & Database Systems",
    "SWE": "Software Engineering & Testing",
    "SYSD": "System Design & Architecture",
    "NETW": "Computer Networking",
    "OS": "Operating Systems & Concurrency",
    "OTHER": "General Technical & Professional Skills",
}

# Mapping from radar category keys / taxonomy names to valid RADIX codes
CATEGORY_MAP: Dict[str, str] = {
    "backend": "COD",
    "frontend": "SWE",
    "cloud_devops": "CLOUD",
    "database": "SQL",
    "ml_ai": "AI",
    "data_engineering": "SQL",
    "system_design": "SYSD",
    "security": "SWE",
    "testing_qa": "SWE",
    "algorithms": "DSA",
    "leadership": "COMM",
    "product_thinking": "APTI",
    # Alternative names
    "coding": "COD",
    "programming": "COD",
    "dsa": "DSA",
    "algorithms & data structures": "DSA",
    "ood": "OOD",
    "object-oriented": "OOD",
    "apti": "APTI",
    "aptitude": "APTI",
    "problem solving": "APTI",
    "comm": "COMM",
    "communication": "COMM",
    "leadership & collaboration": "COMM",
    "ai": "AI",
    "ml": "AI",
    "machine learning": "AI",
    "cloud": "CLOUD",
    "devops": "CLOUD",
    "sql": "SQL",
    "database systems": "SQL",
    "swe": "SWE",
    "software engineering": "SWE",
    "testing": "SWE",
    "qa": "SWE",
    "sysd": "SYSD",
    "system design": "SYSD",
    "netw": "NETW",
    "networking": "NETW",
    "protocols": "NETW",
    "os": "OS",
    "operating systems": "OS",
}

# Seeded company benchmarks dictionary
COMPANY_BENCHMARKS: Dict[str, Dict[str, Any]] = {
    c["id"]: c for c in SEEDED_COMPANIES_BENCHMARKS
}

# Whitelist of candidate profile fields for Supabase operations
PROFILE_WHITELISTED_FIELDS: Set[str] = {
    "candidate_id", "version", "headline", "summary",
    "skill_levels", "culture_preferences", "achievements",
    "created_at", "updated_at"
}


def to_radix_code(raw_category: str) -> str:
    """Normalize any category identifier or string into one of the 13 valid RADIX codes."""
    if not raw_category:
        return "OTHER"
    upper = str(raw_category).strip().upper()
    if upper in VALID_RADIX_CODES:
        return upper
    clean = str(raw_category).strip().lower()
    return CATEGORY_MAP.get(clean, "OTHER")


def sanitize_label(text: str, max_chars: int = 40) -> str:
    """Strip quotes, brackets, colons, and special characters; enforces max length."""
    if not text:
        return ""
    # Strip quotes, brackets, colons, semicolons, backticks, pipes
    cleaned = re.sub(r"[\"'`\[\]\(\)\{\}:;|]", " ", str(text))
    # Replace multiple spaces with a single space
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    if len(cleaned) > max_chars:
        cleaned = cleaned[:max_chars].rstrip()
    return cleaned


def fetch_candidate_profile_from_db(candidate_id: str) -> Dict[str, Any]:
    """
    Fetch profile from Supabase with whitelisted fields.
    Falls back gracefully to a deterministic baseline profile if DB is unavailable or unconfigured.
    """
    url = os.getenv("SUPABASE_URL", "")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    is_live_supabase = bool(
        url and "your-project" not in url and not url.startswith("http://localhost:54321")
        and key and "default-dev" not in key and "your-" not in key
    )

    if is_live_supabase:
        try:
            from app.db.queries import get_candidate_profile_by_id
            row = get_candidate_profile_by_id(candidate_id)
            if row and isinstance(row, dict):
                # Whitelist fields strictly
                return {k: v for k, v in row.items() if k in PROFILE_WHITELISTED_FIELDS}
        except Exception:
            pass

    # Handle edge case: candidate with no profile / uninitialized
    if candidate_id.lower() in {"no-profile", "uninitialized", "missing-profile", "empty-profile"}:
        return {
            "candidate_id": candidate_id,
            "version": 0,
            "headline": "",
            "summary": "No resume uploaded. Please upload a resume first.",
            "skill_levels": {},
            "culture_preferences": {},
            "achievements": [],
        }

    # Baseline default profile
    return {
        "candidate_id": candidate_id,
        "version": 1,
        "headline": "Full Stack Software Engineer",
        "summary": "Passionate engineer building scalable distributed systems.",
        "skill_levels": {
            "frontend": 7, "backend": 8, "cloud_devops": 6, "database": 7,
            "ml_ai": 5, "data_engineering": 6, "system_design": 7, "security": 6,
            "testing_qa": 7, "algorithms": 7, "leadership": 6, "product_thinking": 7
        },
        "culture_preferences": {
            "burnout_tolerance": 6, "remote_preference": 7, "collaboration_level": 8,
            "pace_of_work": 7, "innovation_appetite": 8
        },
        "achievements": [
            "Built scalable microservices handling high throughput",
            "Optimized database indexing improving latency by 40%"
        ],
    }


def fetch_company_rag_snippets(company_name: str, top_k: int = 4) -> List[str]:
    """Retrieve top-4 RAG snippets for a given company. Safe try/except returning empty list."""
    try:
        from app.services.rag_service import get_rag_service
        rag = get_rag_service()
        if rag.total_chunks == 0:
            return []
        results = rag.search(f"{company_name} technical engineering requirements", top_k=top_k)
        return [r.chunk.text for r in results] if results else []
    except Exception:
        return []


def build_default_jd_skills_for_company(company_id: str) -> List[Skill]:
    """Generate default target skills based on company profile if no JD skills passed."""
    defaults = {
        "google": [
            Skill(name="Go", category="backend"),
            Skill(name="Kubernetes", category="cloud_devops"),
            Skill(name="System Design", category="system_design"),
            Skill(name="Algorithms", category="algorithms"),
            Skill(name="PyTorch", category="ml_ai"),
        ],
        "microsoft": [
            Skill(name="C#", category="backend"),
            Skill(name="Azure", category="cloud_devops"),
            Skill(name="System Design", category="system_design"),
            Skill(name="SQL", category="database"),
            Skill(name="Power BI", category="data_engineering"),
        ],
        "oracle": [
            Skill(name="Java", category="backend"),
            Skill(name="Oracle Database", category="database"),
            Skill(name="SQL", category="database"),
            Skill(name="Cloud Architecture", category="cloud_devops"),
            Skill(name="System Design", category="system_design"),
        ],
    }
    return defaults.get(company_id.lower(), [
        Skill(name="Python", category="backend"),
        Skill(name="SQL", category="database"),
        Skill(name="Docker", category="cloud_devops"),
        Skill(name="System Design", category="system_design"),
        Skill(name="Algorithms", category="algorithms"),
    ])


def build_context(
    candidate_id: str,
    company_ids: Optional[List[str]] = None,
    jd_skills: Optional[List[Skill]] = None,
) -> Dict[str, Any]:
    """
    Build complete planning context:
    1. Candidate profile from Supabase (or baseline fallback).
    2. Per-company benchmark from COMPANY_BENCHMARKS.items().
    3. Direct service evaluation via evaluate_talent_readiness and match_skills_against_jd.
    4. Top-4 RAG snippets per company (safe try/except).
    """
    profile = fetch_candidate_profile_from_db(candidate_id)
    profile_skills = profile.get("skill_levels", {})
    profile_culture = profile.get("culture_preferences", {})

    # Candidate skill list for skill-matching
    candidate_skills: List[Skill] = [
        Skill(name="Python", category="backend"),
        Skill(name="FastAPI", category="backend"),
        Skill(name="Docker", category="cloud_devops"),
        Skill(name="PostgreSQL", category="database"),
        Skill(name="React", category="frontend"),
        Skill(name="Data Structures", category="algorithms"),
        Skill(name="System Design", category="system_design"),
    ]

    selected_companies: List[Dict[str, Any]] = []
    if company_ids:
        c_set = {cid.lower() for cid in company_ids}
        for cid, cdata in COMPANY_BENCHMARKS.items():
            if cid.lower() in c_set:
                selected_companies.append(cdata)
    if not selected_companies:
        selected_companies = [cdata for _, cdata in COMPANY_BENCHMARKS.items()]

    company_evaluations: List[Dict[str, Any]] = []

    for comp in selected_companies:
        c_id = comp["id"]
        c_name = comp["name"]
        c_benchmarks = comp["benchmarks"]
        c_culture = comp["culture"]

        # 1. Talent Check directly
        talent_res: TalentCheckResult = evaluate_talent_readiness(
            profile_skills=profile_skills,
            profile_culture=profile_culture,
            company_id=c_id,
            company_name=c_name,
            company_benchmarks=c_benchmarks,
            company_culture=c_culture,
        )

        # 2. Skill Match directly (skip if no JD provided)
        skill_match_data = None
        if jd_skills and len(jd_skills) > 0:
            skill_res: SkillMatchResult = match_skills_against_jd(
                candidate_skills=candidate_skills,
                jd_skills=jd_skills,
                jd_id=f"jd-{c_id}",
            )
            skill_match_data = skill_res.model_dump()

        # 3. RAG top-4 snippets (safe try/except -> [])
        rag_snippets: List[str] = fetch_company_rag_snippets(c_name, top_k=4)

        company_evaluations.append({
            "company_id": c_id,
            "company_name": c_name,
            "talent_check": talent_res.model_dump(),
            "skill_match": skill_match_data,
            "rag_snippets": rag_snippets,
            "overall_readiness_score": talent_res.overall_readiness_score,
            "skill_readiness_score": talent_res.skill_readiness_score,
            "culture_fit_score": talent_res.culture_fit_score,
        })

    return {
        "candidate_id": candidate_id,
        "profile": profile,
        "companies": company_evaluations,
    }


def compute_gap_table(
    profile_skills: Dict[str, int],
    company_evaluations: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    """
    Compute sorted gap table:
    - RADIX category code
    - gap = benchmark - candidate (positive means deficit)
    - weighted_gap = gap * category_weight
    - hours = gap * 6 (labeled estimate)
    - sorted descending by weighted_gap
    """
    # Aggregate highest benchmark per radar category across evaluated companies
    highest_benchmark: Dict[str, float] = {}
    for comp in company_evaluations:
        tc = comp.get("talent_check", {})
        for item in tc.get("radar_data", []):
            cat_id = item["category_id"]
            bench = float(item["company_benchmark"])
            if bench > highest_benchmark.get(cat_id, 0.0):
                highest_benchmark[cat_id] = bench

    # Also aggregate into RADIX category codes
    radix_gaps: Dict[str, Dict[str, Any]] = {}

    for cat_id, bench_level in highest_benchmark.items():
        radix_code = to_radix_code(cat_id)
        cand_level = float(profile_skills.get(cat_id, 5))
        gap = max(0.0, bench_level - cand_level)

        if gap <= 0.0:
            continue

        weight = RADIX_CATEGORY_WEIGHTS.get(radix_code, 1.0)
        weighted_gap = round(gap * weight, 2)
        hours = round(gap * 6.0, 1)

        # If multiple sub-categories map to the same RADIX code, take the maximum
        if radix_code not in radix_gaps or weighted_gap > radix_gaps[radix_code]["weighted_gap"]:
            radix_gaps[radix_code] = {
                "category_code": radix_code,
                "category_name": RADIX_CATEGORY_NAMES.get(radix_code, "General Skills"),
                "candidate_level": cand_level,
                "required_level": bench_level,
                "gap": gap,
                "weight": weight,
                "weighted_gap": weighted_gap,
                "hours": hours,
                "hours_label": f"{hours} hrs (estimate)",
            }

    # Sort descending by weighted_gap
    gap_table = sorted(radix_gaps.values(), key=lambda x: x["weighted_gap"], reverse=True)
    return gap_table


def compute_weekly_schedule(
    gap_table: List[Dict[str, Any]],
    weeks: int = 8,
    hours_per_week: float = 10.0,
) -> List[Dict[str, Any]]:
    """
    Build a week-by-week schedule allocating top gap areas across the timeline.
    """
    weeks = max(1, weeks)
    hours_per_week = max(1.0, hours_per_week)
    schedule: List[Dict[str, Any]] = []

    if not gap_table:
        # Maintenance schedule if no deficit
        for w in range(1, weeks + 1):
            schedule.append({
                "week_number": w,
                "focus_category": "SWE",
                "category_name": "Software Engineering & Portfolio Polish",
                "allocated_hours": hours_per_week,
                "topics": ["Resume Polish", "System Design Mock", "Target Outreach"],
                "milestone": f"Week {w} Milestone: Advanced portfolio & review",
            })
        return schedule

    # Category study topic library
    study_topic_library: Dict[str, List[str]] = {
        "COD": ["Concurrency in Go & Python", "gRPC Service Architecture", "Clean Architecture & Design Patterns"],
        "DSA": ["Graph Traversal & Shortest Path", "Dynamic Programming Top-Down/Bottom-Up", "Trie & Advanced Heaps"],
        "SYSD": ["Distributed Caching & Eviction", "Rate Limiting & Token Bucket", "Database Sharding & Replication"],
        "SQL": ["Query Execution Plans & B-Trees", "Partitioning & Distributed Transactions", "Connection Pooling & Index Tuning"],
        "CLOUD": ["Kubernetes Multi-Cluster Deployments", "Terraform Modular Infrastructure", "GitOps CI/CD Pipelines"],
        "AI": ["Vector Embeddings & RAG Architectures", "Transformer Self-Attention Foundations", "Model Serving Latency Optimization"],
        "SWE": ["End-to-End Contract Testing", "Chaos Engineering & Resiliency", "Telemetry & Distributed Tracing"],
        "OS": ["Linux Memory Management & Page Faults", "Process Schedulers & Thread Pools", "POSIX Signals & Epoll"],
        "NETW": ["TCP Congestion Control & TLS 1.3", "DNS Anycast Routing & HTTP/3", "VPC Subnetting & CIDR Design"],
        "OOD": ["SOLID Principles & Refactoring", "Event-Driven Domain Models", "Creational & Behavioral Patterns"],
        "APTI": ["Root Cause Analysis & Tradeoff Math", "Production Triage & Postmortems", "Capacity Planning Estimation"],
        "COMM": ["Cross-Functional Stakeholder RFCs", "Technical Interview Communication (STAR)", "Executive Presentation of Tech Debt"],
        "OTHER": ["Professional Engineering Portfolio", "Open Source Contribution", "Interview Preparation"],
    }

    num_gaps = len(gap_table)
    for w in range(1, weeks + 1):
        gap_idx = (w - 1) % num_gaps
        item = gap_table[gap_idx]
        cat_code = item["category_code"]
        cat_name = item["category_name"]
        topics = study_topic_library.get(cat_code, ["Core Principles", "Production Best Practices", "Hands-on Project"])

        schedule.append({
            "week_number": w,
            "focus_category": cat_code,
            "category_name": cat_name,
            "allocated_hours": hours_per_week,
            "topics": topics,
            "milestone": f"Week {w} Milestone: Complete {cat_code} assessment and mini-project",
        })

    return schedule


def build_grouped_checklists(gap_table: List[Dict[str, Any]]) -> Dict[str, List[Dict[str, Any]]]:
    """
    Build checklists grouped strictly into:
    - Skills
    - Projects
    - Resume
    - Mock interviews
    - Applications
    Each item: { "text": str, "category_code": str, "done": False }
    category_code is strictly in VALID_RADIX_CODES.
    """
    top_codes = [g["category_code"] for g in gap_table[:4]] if gap_table else ["COD", "DSA", "SYSD", "SWE"]

    # 1. Skills Checklist
    skills_items: List[Dict[str, Any]] = []
    skill_tasks = {
        "COD": "Deepen backend concurrency, memory model, and production microservices",
        "DSA": "Solve 20 Medium/Hard graph and dynamic programming problems",
        "SYSD": "Design distributed cache and rate limiter handling 100k QPS",
        "SQL": "Analyze query plans, add composite indexes, and understand isolation levels",
        "CLOUD": "Deploy multi-tier containerized app with Kubernetes and Helm",
        "AI": "Build hybrid semantic search using sentence-transformers and pgvector",
        "SWE": "Implement CI/CD pipeline with strict linting, typing, and 85%+ coverage",
        "OS": "Inspect Linux process memory, virtual threads, and socket performance",
        "NETW": "Configure TLS 1.3, analyze TCP dumps, and model CDN routing",
        "OOD": "Refactor monolithic domain model using clean architecture & patterns",
        "APTI": "Practice Fermi estimation and back-of-the-envelope capacity planning",
        "COMM": "Draft technical RFC proposing distributed architecture migration",
        "OTHER": "Review core computer science fundamentals and industry whitepapers",
    }
    for code in top_codes:
        skills_items.append({
            "text": skill_tasks.get(code, f"Review and master {code} core competencies"),
            "category_code": code,
            "done": False,
        })

    # 2. Projects Checklist
    project_code = top_codes[0] if top_codes else "COD"
    secondary_code = top_codes[1] if len(top_codes) > 1 else "CLOUD"
    project_items = [
        {
            "text": "Build an end-to-end event-driven service demonstrating high availability",
            "category_code": project_code,
            "done": False,
        },
        {
            "text": "Deploy production infrastructure as code using Docker and Terraform",
            "category_code": secondary_code,
            "done": False,
        },
        {
            "text": "Publish GitHub repository with clean README, benchmark metrics, and CI badges",
            "category_code": "SWE",
            "done": False,
        },
    ]

    # 3. Resume Checklist
    resume_items = [
        {
            "text": "Quantify resume bullet points with latency, QPS, and cost-reduction metrics",
            "category_code": "SWE",
            "done": False,
        },
        {
            "text": "Highlight target company technologies (Go, Kubernetes, distributed systems) in experience",
            "category_code": "CLOUD",
            "done": False,
        },
        {
            "text": "Tailor headline and summary to highlight seniority and system architecture expertise",
            "category_code": "COMM",
            "done": False,
        },
    ]

    # 4. Mock Interviews Checklist
    mock_items = [
        {
            "text": "Complete 2 timed 45-minute live algorithmic coding mock interviews",
            "category_code": "DSA",
            "done": False,
        },
        {
            "text": "Conduct peer System Design mock on designing YouTube or distributed storage",
            "category_code": "SYSD",
            "done": False,
        },
        {
            "text": "Practice behavioral STAR stories highlighting leadership, conflict, and ownership",
            "category_code": "COMM",
            "done": False,
        },
    ]

    # 5. Applications Checklist
    app_items = [
        {
            "text": "Identify 5 internal employee referrals across target companies via alumni network",
            "category_code": "COMM",
            "done": False,
        },
        {
            "text": "Submit customized applications for target roles matching your top readiness scores",
            "category_code": "APTI",
            "done": False,
        },
        {
            "text": "Log application submissions in tracker and prepare recruiter screen talking points",
            "category_code": "APTI",
            "done": False,
        },
    ]

    return {
        "Skills": skills_items,
        "Projects": project_items,
        "Resume": resume_items,
        "Mock interviews": mock_items,
        "Applications": app_items,
    }


def compute_statistics(
    profile_skills: Dict[str, int],
    company_evaluations: List[Dict[str, Any]],
    gap_table: List[Dict[str, Any]],
    weeks: int = 8,
    hours_per_week: float = 10.0,
) -> Dict[str, Any]:
    """Compute deterministic statistics for Pathly planner."""
    # Mean overall readiness across evaluated companies
    readiness_scores = [c.get("overall_readiness_score", 0.0) for c in company_evaluations]
    avg_readiness = round(sum(readiness_scores) / len(readiness_scores), 1) if readiness_scores else 0.0

    # Top 3 gaps
    top_3_gaps = [g["category_code"] for g in gap_table[:3]]

    # Hours
    total_hours = round(sum(g["hours"] for g in gap_table), 1)
    available_hours = round(weeks * hours_per_week, 1)

    # Strengths: categories where candidate score >= benchmark
    strengths_set: Set[str] = set()
    for comp in company_evaluations:
        tc = comp.get("talent_check", {})
        for item in tc.get("radar_data", []):
            if float(item["candidate_score"]) >= float(item["company_benchmark"]):
                strengths_set.add(to_radix_code(item["category_id"]))

    return {
        "readiness": avg_readiness,
        "top_3_gaps": top_3_gaps,
        "total_hours": total_hours,
        "available_hours": available_hours,
        "hours_variance": round(available_hours - total_hours, 1),
        "strengths": sorted(list(strengths_set)),
    }


# ==========================================
# Mermaid Builders (from Python templates)
# ==========================================

def build_roadmap_flowchart(schedule: List[Dict[str, Any]]) -> str:
    """Generate Mermaid flowchart TD of the weekly preparation roadmap."""
    lines = ["flowchart TD", "    Start[\"Start Preparation\"]"]
    prev_node = "Start"

    for item in schedule[:8]:
        w = item["week_number"]
        code = item["focus_category"]
        node_id = f"W{w}"
        clean_name = sanitize_label(f"W{w} {code} {item['category_name']}", max_chars=36)
        lines.append(f"    {node_id}[\"{clean_name}\"]")
        lines.append(f"    {prev_node} --> {node_id}")
        prev_node = node_id

    lines.append("    Ready[\"Target Job Application Ready\"]")
    lines.append(f"    {prev_node} --> Ready")
    return "\n".join(lines)


def build_gap_flow(gap_table: List[Dict[str, Any]]) -> str:
    """Generate Mermaid flowchart LR showing gaps to target proficiency."""
    lines = ["flowchart LR", "    Current[\"Current Profile\"]"]

    if not gap_table:
        lines.append("    Target[\"Target Benchmark\"]")
        lines.append("    Current --> Target")
        return "\n".join(lines)

    lines.append("    Target[\"Company Benchmark\"]")
    for idx, g in enumerate(gap_table[:4], 1):
        node_id = f"G{idx}"
        label = sanitize_label(f"{g['category_code']} Gap {g['gap']:.1f} WGap {g['weighted_gap']:.1f}", max_chars=38)
        lines.append(f"    {node_id}[\"{label}\"]")
        lines.append(f"    Current --> {node_id}")
        lines.append(f"    {node_id} --> Target")

    return "\n".join(lines)


def build_gantt(schedule: List[Dict[str, Any]], start_date: str = "2026-11-02") -> str:
    """Generate Mermaid Gantt chart from schedule."""
    lines = [
        "gantt",
        "    title Pathly Preparation Roadmap",
        "    dateFormat YYYY-MM-DD",
        "    section Skill Mastery",
    ]

    for item in schedule[:6]:
        w = item["week_number"]
        code = item["focus_category"]
        label = sanitize_label(f"Week {w} {code}", max_chars=25)
        node_id = f"w{w}"
        if w == 1:
            lines.append(f"    {label} :{node_id}, {start_date}, 7d")
        else:
            prev_id = f"w{w-1}"
            lines.append(f"    {label} :{node_id}, after {prev_id}, 7d")

    lines.append("    section Applications & Mocks")
    last_week_id = f"w{min(len(schedule), 6)}"
    lines.append(f"    Mock Interviews :mock, after {last_week_id}, 7d")
    lines.append(f"    Job Applications :apps, after mock, 14d")
    return "\n".join(lines)


def build_company_comparison(company_evaluations: List[Dict[str, Any]]) -> str:
    """Generate Mermaid flowchart comparing candidate readiness across companies."""
    lines = [
        "flowchart TD",
        "    subgraph Company Readiness Comparison",
    ]

    for idx, comp in enumerate(company_evaluations, 1):
        c_id = f"C{idx}"
        name = comp.get("company_name", "Target")
        score = comp.get("overall_readiness_score", 0.0)
        label = sanitize_label(f"{name} {score:.1f}% Match", max_chars=35)
        lines.append(f"    {c_id}[\"{label}\"]")

    lines.append("    end")
    return "\n".join(lines)


def build_pathly_plan(
    candidate_id: str,
    company_ids: Optional[List[str]] = None,
    jd_skills: Optional[List[Skill]] = None,
    weeks: int = 8,
    hours_per_week: float = 10.0,
) -> Dict[str, Any]:
    """
    Main Pathly entry point:
    Executes build_context, runs planner, and compiles Mermaid visualizations.
    """
    # 1. Build context
    context = build_context(
        candidate_id=candidate_id,
        company_ids=company_ids,
        jd_skills=jd_skills,
    )

    profile_skills = context["profile"].get("skill_levels", {})
    companies = context["companies"]

    # 2. Planner calculations
    gap_table = compute_gap_table(profile_skills, companies)
    schedule = compute_weekly_schedule(gap_table, weeks=weeks, hours_per_week=hours_per_week)
    checklists = build_grouped_checklists(gap_table)
    statistics = compute_statistics(profile_skills, companies, gap_table, weeks=weeks, hours_per_week=hours_per_week)

    # 3. Mermaid builders
    mermaid_diagrams = {
        "roadmap_flowchart": build_roadmap_flowchart(schedule),
        "gap_flow": build_gap_flow(gap_table),
        "gantt": build_gantt(schedule),
        "company_comparison": build_company_comparison(companies),
    }

    return {
        "candidate_id": candidate_id,
        "context": context,
        "planner": {
            "gap_table": gap_table,
            "weekly_schedule": schedule,
            "checklists": checklists,
            "statistics": statistics,
        },
        "mermaid": mermaid_diagrams,
    }
