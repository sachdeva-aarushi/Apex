"""
Pathly Planner Service.
Additive career-planning and preparation roadmap generator for APEX.
Pure Python implementation (no LLM). Numbers, scores, gaps, and hours are
strictly computed via deterministic math.
"""

from __future__ import annotations

import json
import os
import re
from typing import Any, Dict, List, Optional, Set, Tuple

from app.models.contract import Skill, TalentCheckResult, SkillMatchResult
from app.services.best_fit_service import SEEDED_COMPANIES_BENCHMARKS
from app.services.skill_match_service import pass_one_exact_match
from app.models.contract import RadarCategoryScore, CulturePreferences
from app.services.talent_check_service import (
    compute_skill_readiness,
    compute_culture_fit,
    get_readiness_label,
    RADIX_CATEGORIES,
)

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


def fetch_candidate_profile_from_db(
    candidate_id: str,
    candidate_profile_override: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Fetch comprehensive candidate profile with real identity, skills, experiences, and education.
    Uses candidate_profile_override if supplied by client.
    """
    if candidate_profile_override and isinstance(candidate_profile_override, dict):
        if candidate_profile_override.get("skills") or candidate_profile_override.get("name"):
            return candidate_profile_override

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
            if not row and candidate_id.lower() not in {"demo-candidate-123e4567-e89b"}:
                row = get_candidate_profile_by_id("demo-candidate-123e4567-e89b")

            if row and isinstance(row, dict):
                # Unpack cv_file if serialized JSON
                cv_val = row.get("cv_file")
                if cv_val and isinstance(cv_val, str) and cv_val.strip().startswith("{"):
                    try:
                        extra = json.loads(cv_val)
                        if isinstance(extra, dict):
                            for k in ["work_experience", "education_details", "projects", "achievements"]:
                                if extra.get(k) and not row.get(k):
                                    row[k] = extra[k]
                    except Exception:
                        pass
                return row
        except Exception:
            pass

    return {
        "candidate_id": candidate_id,
        "name": "Candidate",
        "headline": "Software Engineer",
        "summary": "Engineering professional preparing for target career benchmarks.",
        "experience_years": 3.0,
        "skill_levels": {
            "frontend": 7, "backend": 8, "cloud_devops": 6, "database": 7,
            "ml_ai": 5, "data_engineering": 6, "system_design": 7, "security": 6,
            "testing_qa": 7, "algorithms": 7, "leadership": 6, "product_thinking": 7
        },
        "skills": [
            {"name": "Python", "category": "backend", "level": 8},
            {"name": "FastAPI", "category": "backend", "level": 8},
            {"name": "PostgreSQL", "category": "database", "level": 7},
            {"name": "Docker", "category": "cloud_devops", "level": 7},
            {"name": "React", "category": "frontend", "level": 7},
            {"name": "System Design", "category": "system_design", "level": 7},
            {"name": "Data Structures", "category": "algorithms", "level": 7},
        ],
        "culture_preferences": {
            "burnout_tolerance": 6, "remote_preference": 7, "collaboration_level": 8,
            "pace_of_work": 7, "innovation_appetite": 8
        },
        "achievements": [],
        "work_experience": [],
        "projects": [],
        "education": [],
    }


def build_custom_jd_benchmark(
    target_role: Optional[str] = None,
    target_company: Optional[str] = None,
    jd_skills: Optional[List[Skill]] = None,
) -> Optional[Dict[str, Any]]:
    """Build a custom benchmark organization entry from candidate's uploaded target JD."""
    if not target_role and not target_company and (not jd_skills or len(jd_skills) == 0):
        return None

    c_name = target_company.strip() if target_company and target_company.strip() else "Target Company"
    role_name = target_role.strip() if target_role and target_role.strip() else "Target Role"
    display_name = f"{c_name} - {role_name}" if target_company and target_role else (target_company or target_role or "Target Job")
    slug_id = re.sub(r"[^a-z0-9]+", "-", display_name.lower()).strip("-") or "target-role"

    benchmarks: Dict[str, int] = {code: 6 for code in VALID_RADIX_CODES if code != "OTHER"}
    if jd_skills:
        for s in jd_skills:
            cat_val = getattr(s, "category", "") or "backend"
            code = to_radix_code(cat_val)
            if code in benchmarks:
                lvl = getattr(s, "level", 8) or 8
                benchmarks[code] = max(benchmarks[code], min(10, lvl))

    return {
        "id": slug_id,
        "name": display_name,
        "benchmarks": benchmarks,
        "culture": {
            "burnout_risk_score": 7,
            "remote_friendliness": 7,
            "work_pace": 8,
            "team_size_score": 8,
            "innovation_speed": 8,
        },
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


def evaluate_talent_readiness(
    profile_skills: Dict[str, Any],
    profile_culture: Any,
    company_id: str,
    company_name: str,
    company_benchmarks: Dict[str, int],
    company_culture: Dict[str, int],
) -> TalentCheckResult:
    """Synchronous in-memory talent readiness evaluation for planner."""
    cand_levels: Dict[str, float] = {}
    for k, v in profile_skills.items():
        code = to_radix_code(k)
        try:
            cand_levels[code] = max(cand_levels.get(code, 0.0), float(v))
        except (ValueError, TypeError):
            pass

    req_levels = {to_radix_code(k): int(v) for k, v in company_benchmarks.items()}
    skill_score, gap_items = compute_skill_readiness(cand_levels, req_levels)

    cult_prefs = profile_culture if isinstance(profile_culture, CulturePreferences) else CulturePreferences()
    cult_score = compute_culture_fit(cult_prefs, company_culture if isinstance(company_culture, dict) else {})

    overall = round(0.7 * skill_score + 0.3 * cult_score, 2)
    label = get_readiness_label(overall)

    radar_data = [
        RadarCategoryScore(
            category_id=cat,
            category_name=cat,
            candidate_score=cand_levels.get(cat, 0.0),
            company_benchmark=float(req_levels.get(cat, 0)),
            gap=round(cand_levels.get(cat, 0.0) - req_levels.get(cat, 0), 2),
        )
        for cat in RADIX_CATEGORIES
    ]

    return TalentCheckResult(
        
        company_id=company_id,
        company_name=company_name,
        skill_readiness_score=skill_score,
        culture_fit_score=cult_score,
        overall_readiness_score=overall,
        readiness_label=label,
        radar_data=radar_data,
        gaps=gap_items,
    )


def build_context(
    candidate_id: str,
    company_ids: Optional[List[str]] = None,
    jd_skills: Optional[List[Skill]] = None,
    target_role: Optional[str] = None,
    target_company: Optional[str] = None,
    candidate_profile: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Build complete planning context connecting real candidate resume, skills, and target JD.
    """
    profile = fetch_candidate_profile_from_db(candidate_id, candidate_profile_override=candidate_profile)

    # 1. Real candidate skill list extracted from candidate profile
    raw_skills = profile.get("skills") or []
    candidate_skills: List[Skill] = []
    for s in raw_skills:
        if isinstance(s, dict) and s.get("name"):
            candidate_skills.append(
                Skill(
                    name=str(s["name"]).strip(),
                    category=str(s.get("category", "backend")).strip().lower(),
                    confidence=float(s.get("confidence", 0.95)),
                    level=int(s.get("level", 7)) if s.get("level") is not None else 7,
                )
            )
        elif hasattr(s, "name"):
            candidate_skills.append(s)

    if not candidate_skills:
        candidate_skills = [
            Skill(name="Python", category="backend", level=7),
            Skill(name="SQL", category="database", level=7),
            Skill(name="REST APIs", category="backend", level=7),
            Skill(name="Docker", category="cloud_devops", level=6),
            Skill(name="System Design", category="system_design", level=6),
        ]

    profile_skills = dict(profile.get("skill_levels") or {})
    # If skill_levels is empty or incomplete, infer directly from candidate's verified skills
    if (not profile_skills or len(profile_skills) < 4) and candidate_id.lower() not in {"no-profile", "empty", "none"}:
        base_cat_map = {
            "COD": 6, "DSA": 6, "OOD": 6, "APTI": 6, "COMM": 7, "AI": 5,
            "CLOUD": 6, "SQL": 6, "SWE": 7, "SYSD": 6, "NETW": 5, "OS": 6
        }
        for s in candidate_skills:
            code = to_radix_code(s.category)
            if code in base_cat_map:
                base_cat_map[code] = max(base_cat_map[code], s.level or 7)
        profile_skills = base_cat_map
        profile["skill_levels"] = profile_skills

    profile_culture = profile.get("culture_preferences", {})

    selected_companies: List[Dict[str, Any]] = []

    # 2. Add custom JD target benchmark if target_role, target_company, or jd_skills provided
    custom_bench = build_custom_jd_benchmark(
        target_role=target_role,
        target_company=target_company,
        jd_skills=jd_skills,
    )
    if custom_bench:
        selected_companies.append(custom_bench)

    if company_ids:
        c_set = {cid.lower() for cid in company_ids}
        for cid, cdata in COMPANY_BENCHMARKS.items():
            if cid.lower() in c_set and (not custom_bench or cdata.get("id", cdata.get("company_id")) != custom_bench.get("id")):
                selected_companies.append(cdata)
    if not selected_companies:
        selected_companies = [cdata for _, cdata in COMPANY_BENCHMARKS.items()]

    company_evaluations: List[Dict[str, Any]] = []

    for comp in selected_companies:
        c_id = comp.get("id", comp.get("company_id", "unknown"))
        c_name = comp.get("name", comp.get("company_name", c_id))
        c_benchmarks = comp.get("benchmarks", comp.get("required_levels", {}))
        c_culture = comp.get("culture", comp.get("culture_vector", {}))

        # 1. Talent Check directly
        talent_res: TalentCheckResult = evaluate_talent_readiness(
            profile_skills=profile_skills,
            profile_culture=profile_culture,
            company_id=c_id,
            company_name=c_name,
            company_benchmarks=c_benchmarks,
            company_culture=c_culture,
        )

        # 2. Skill Match directly against JD skills
        skill_match_data = None
        if jd_skills and len(jd_skills) > 0:
            try:
                matched, remaining_jd, remaining_cand = pass_one_exact_match(
                    jd_skills=jd_skills,
                    candidate_skills=candidate_skills,
                )
                pct = round((len(matched) / max(len(jd_skills), 1)) * 100.0, 1)
                skill_match_data = {
                    "match_score": pct,
                    "matched_skills": matched,
                    "missing_skills": [s.model_dump() if hasattr(s, "model_dump") else dict(s) for s in remaining_jd],
                }
            except Exception:
                skill_match_data = None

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
    target_role: Optional[str] = None,
    target_company: Optional[str] = None,
    candidate_profile: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Main Pathly entry point:
    Executes build_context with real candidate profile and target JD.
    """
    # 1. Build context
    context = build_context(
        candidate_id=candidate_id,
        company_ids=company_ids,
        jd_skills=jd_skills,
        target_role=target_role,
        target_company=target_company,
        candidate_profile=candidate_profile,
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
