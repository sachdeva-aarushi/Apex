"""
Tests for Pathly Planner Service and Router.
Validates:
- RADIX code conformance (COD, DSA, OOD, APTI, COMM, AI, CLOUD, SQL, SWE, SYSD, NETW, OS, OTHER)
- sanitize_label() stripping quotes, brackets, colons, max 40 chars
- build_context() integration with Supabase profile fallback, benchmarks, talent-check, skill-match, RAG
- Pure Python deterministic math for gaps, weighted gaps, hours (gap*6), schedule, checklists, statistics
- Mermaid builders for flowchart, gap_flow, gantt, company_comparison
- FastAPI endpoint GET /pathly/context/{candidate_id}
"""

import pytest
from fastapi.testclient import TestClient

from app.services.pathly_planner_service import (
    VALID_RADIX_CODES,
    build_context,
    build_pathly_plan,
    build_roadmap_flowchart,
    build_gap_flow,
    build_gantt,
    build_company_comparison,
    compute_gap_table,
    compute_weekly_schedule,
    build_grouped_checklists,
    compute_statistics,
    sanitize_label,
    to_radix_code,
)


def test_sanitize_label():
    raw = "Senior SWE: 'Backend' [Go & (gRPC)] {Cloud}"
    sanitized = sanitize_label(raw, max_chars=40)
    assert "'" not in sanitized
    assert '"' not in sanitized
    assert ":" not in sanitized
    assert "[" not in sanitized
    assert "]" not in sanitized
    assert "(" not in sanitized
    assert ")" not in sanitized
    assert "{" not in sanitized
    assert "}" not in sanitized
    assert len(sanitized) <= 40
    assert "Senior SWE Backend Go & gRPC Cloud" in sanitized

    # Max length truncation
    long_raw = "A" * 60
    assert len(sanitize_label(long_raw, max_chars=30)) == 30


def test_to_radix_code():
    # Direct valid codes
    for code in VALID_RADIX_CODES:
        assert to_radix_code(code) == code
        assert to_radix_code(code.lower()) == code

    # APEX radar categories mapping
    assert to_radix_code("backend") == "COD"
    assert to_radix_code("algorithms") == "DSA"
    assert to_radix_code("frontend") == "SWE"
    assert to_radix_code("cloud_devops") == "CLOUD"
    assert to_radix_code("database") == "SQL"
    assert to_radix_code("ml_ai") == "AI"
    assert to_radix_code("system_design") == "SYSD"
    assert to_radix_code("leadership") == "COMM"
    assert to_radix_code("product_thinking") == "APTI"

    # Unknown categories
    assert to_radix_code("unrecognized_xyz") == "OTHER"
    assert to_radix_code("") == "OTHER"


def test_build_context_structure():
    context = build_context(candidate_id="test-cand-001", company_ids=["google", "microsoft"])
    assert context["candidate_id"] == "test-cand-001"
    assert "profile" in context
    assert "companies" in context
    assert len(context["companies"]) == 2

    # Check first company evaluation
    first_comp = context["companies"][0]
    assert first_comp["company_id"] in ["google", "microsoft"]
    assert "talent_check" in first_comp
    assert "skill_match" in first_comp
    assert "rag_snippets" in first_comp
    assert isinstance(first_comp["rag_snippets"], list)
    assert first_comp["overall_readiness_score"] >= 0.0


def test_planner_gap_table_math():
    profile_skills = {"backend": 7, "algorithms": 7, "system_design": 6}
    companies = [{
        "talent_check": {
            "radar_data": [
                {"category_id": "backend", "candidate_score": 7, "company_benchmark": 9},       # gap = 2
                {"category_id": "algorithms", "candidate_score": 7, "company_benchmark": 10},    # gap = 3
                {"category_id": "system_design", "candidate_score": 6, "company_benchmark": 9}, # gap = 3
            ]
        }
    }]
    gap_table = compute_gap_table(profile_skills, companies)
    assert len(gap_table) > 0

    # Ensure every category code in gap table is strictly in VALID_RADIX_CODES
    for row in gap_table:
        assert row["category_code"] in VALID_RADIX_CODES
        assert row["gap"] > 0
        # Hours strictly equals gap * 6
        assert row["hours"] == round(row["gap"] * 6.0, 1)
        assert "(estimate)" in row["hours_label"]

    # Sorted descending by weighted_gap
    weighted_gaps = [r["weighted_gap"] for r in gap_table]
    assert weighted_gaps == sorted(weighted_gaps, reverse=True)


def test_planner_weekly_schedule():
    gap_table = [
        {"category_code": "DSA", "category_name": "Data Structures", "gap": 3.0, "weighted_gap": 3.9, "hours": 18.0},
        {"category_code": "SYSD", "category_name": "System Design", "gap": 2.0, "weighted_gap": 2.5, "hours": 12.0},
    ]
    schedule = compute_weekly_schedule(gap_table, weeks=6, hours_per_week=12.0)
    assert len(schedule) == 6
    for item in schedule:
        assert item["focus_category"] in VALID_RADIX_CODES
        assert item["allocated_hours"] == 12.0
        assert len(item["topics"]) > 0
        assert "Milestone" in item["milestone"]


def test_planner_grouped_checklists():
    gap_table = [
        {"category_code": "DSA", "category_name": "Data Structures", "gap": 3.0, "weighted_gap": 3.9, "hours": 18.0},
        {"category_code": "COD", "category_name": "Coding", "gap": 2.0, "weighted_gap": 2.5, "hours": 12.0},
    ]
    checklists = build_grouped_checklists(gap_table)

    expected_groups = ["Skills", "Projects", "Resume", "Mock interviews", "Applications"]
    for grp in expected_groups:
        assert grp in checklists
        assert len(checklists[grp]) > 0
        for item in checklists[grp]:
            assert "text" in item and item["text"]
            assert "category_code" in item
            assert item["category_code"] in VALID_RADIX_CODES
            assert item["done"] is False


def test_planner_statistics():
    profile_skills = {"backend": 8, "algorithms": 7}
    companies = [
        {
            "overall_readiness_score": 82.5,
            "talent_check": {
                "radar_data": [
                    {"category_id": "backend", "candidate_score": 8, "company_benchmark": 8},
                    {"category_id": "algorithms", "candidate_score": 7, "company_benchmark": 10},
                ]
            }
        }
    ]
    gap_table = [
        {"category_code": "DSA", "gap": 3.0, "hours": 18.0, "weighted_gap": 3.9},
    ]
    stats = compute_statistics(profile_skills, companies, gap_table, weeks=8, hours_per_week=10.0)
    assert stats["readiness"] == 82.5
    assert stats["top_3_gaps"] == ["DSA"]
    assert stats["total_hours"] == 18.0
    assert stats["available_hours"] == 80.0
    assert stats["hours_variance"] == 62.0
    assert "COD" in stats["strengths"]


def test_mermaid_builders():
    schedule = [
        {"week_number": 1, "focus_category": "COD", "category_name": "Backend Concurrency"},
        {"week_number": 2, "focus_category": "DSA", "category_name": "Graph Algorithms"},
    ]
    gap_table = [
        {"category_code": "DSA", "gap": 3.0, "weighted_gap": 3.9},
        {"category_code": "COD", "gap": 2.0, "weighted_gap": 2.5},
    ]
    companies = [
        {"company_name": "Google", "overall_readiness_score": 78.5},
        {"company_name": "Microsoft", "overall_readiness_score": 82.0},
    ]

    flowchart = build_roadmap_flowchart(schedule)
    assert "flowchart TD" in flowchart
    assert "W1" in flowchart and "W2" in flowchart

    gap_flow = build_gap_flow(gap_table)
    assert "flowchart LR" in gap_flow
    assert "G1" in gap_flow and "Current" in gap_flow

    gantt = build_gantt(schedule)
    assert "gantt" in gantt
    assert "title Pathly Preparation Roadmap" in gantt

    comp_flow = build_company_comparison(companies)
    assert "flowchart TD" in comp_flow
    assert "Google" in comp_flow


def test_pathly_context_endpoint(client: TestClient):
    response = client.get("/pathly/context/demo-candidate-123e4567-e89b?weeks=6&hours_per_week=12")
    assert response.status_code == 200
    data = response.json()
    assert data["candidate_id"] == "demo-candidate-123e4567-e89b"
    assert "context" in data
    assert "planner" in data
    assert "mermaid" in data

    # Verify planner payload
    planner = data["planner"]
    assert "gap_table" in planner
    assert "weekly_schedule" in planner
    assert len(planner["weekly_schedule"]) == 6
    assert "checklists" in planner
    assert "statistics" in planner
    assert planner["statistics"]["available_hours"] == 72.0

    # Verify checklists
    checklists = planner["checklists"]
    for group_name in ["Skills", "Projects", "Resume", "Mock interviews", "Applications"]:
        assert group_name in checklists
        for task in checklists[group_name]:
            assert task["category_code"] in VALID_RADIX_CODES
            assert task["done"] is False

    # Verify mermaid
    mermaid = data["mermaid"]
    assert "flowchart TD" in mermaid["roadmap_flowchart"]
    assert "flowchart LR" in mermaid["gap_flow"]
    assert "gantt" in mermaid["gantt"]
    assert "flowchart TD" in mermaid["company_comparison"]


def test_pathly_context_endpoint_demo_fallback(client: TestClient):
    response = client.get("/pathly/context/demo")
    assert response.status_code == 200
    data = response.json()
    # Falls back to demo auth candidate_id
    assert "demo" in data["candidate_id"].lower()



@pytest.mark.asyncio
async def test_pathly_agent_route_intent():
    from app.services.pathly_agent import route_intent

    # Plan requests
    assert await route_intent("Please build a career plan for me") == "plan"
    assert await route_intent("Generate my preparation roadmap") == "plan"

    # Gap advice
    assert await route_intent("What are my biggest skill gaps and weaknesses?") == "gap_advice"

    # Schedule
    assert await route_intent("How many hours should I study each week according to the schedule?") == "schedule"

    # Interview
    assert await route_intent("Tell me about mock interviews and technical interview questions") == "interview"

    # Compare
    assert await route_intent("Compare Google vs Microsoft for my profile") == "compare"

    # General
    assert await route_intent("Hello Pathly, how does your system work?") == "general"


@pytest.mark.asyncio
async def test_pathly_agent_plan_generation():
    from app.services.pathly_agent import generate_pathly_plan_with_sections

    res = await generate_pathly_plan_with_sections(
        candidate_id="demo-cand-unit",
        company_ids=["google", "microsoft"],
        weeks_available=6,
        hours_per_week=12.0,
    )
    assert "plan_json" in res
    assert "markdown" in res

    plan_json = res["plan_json"]
    assert "stats" in plan_json
    assert "gaps" in plan_json
    assert "schedule" in plan_json
    assert "checklists" in plan_json
    assert "mermaid" in plan_json

    # Check that schedule has 6 weeks
    assert len(plan_json["schedule"]) == 6

    # Verify Markdown contents: 8 sections, tables, checklists, mermaid
    md = res["markdown"]
    assert "## 1. Executive Summary" in md
    assert "## 2. Readiness Assessment" in md
    assert "## 3. Skill Gap Analysis" in md
    assert "## 4. Strategic Study Plan" in md
    assert "## 5. Recommended Portfolio Projects" in md
    assert "## 6. Resume Revisions" in md
    assert "## 7. Company-Specific Interview Preparation" in md
    assert "## 8. 30/60/90 Day Career Outlook" in md

    # Checklists
    assert "- [ ]" in md

    # Mermaid diagrams
    assert "```mermaid" in md
    assert "flowchart TD" in md
    assert "flowchart LR" in md
    assert "gantt" in md


def test_post_pathly_plan_endpoint(client: TestClient):
    payload = {
        "candidateId": "demo-cand-e2e",
        "companyIds": ["google", "microsoft"],
        "weeksAvailable": 8,
        "hoursPerWeek": 15.0,
    }
    response = client.post("/pathly/plan", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "plan_json" in data
    assert "markdown" in data

    plan_json = data["plan_json"]
    assert plan_json["stats"]["available_hours"] == 120.0
    assert len(plan_json["schedule"]) == 8
    assert "```mermaid" in data["markdown"]
    assert "- [ ]" in data["markdown"]


def test_post_pathly_chat_sse_plan_intent(client: TestClient):
    payload = {
        "message": "Can you generate my study roadmap plan?",
        "candidateId": "demo-cand-chat",
    }
    response = client.post("/pathly/chat", json=payload)
    assert response.status_code == 200
    assert "text/event-stream" in response.headers.get("content-type", "")

    # Plan intent should emit {"action": "generate_plan"}
    text = response.text
    assert '{"action": "generate_plan"}' in text
    assert "[DONE]" in text


def test_post_pathly_chat_sse_gap_advice(client: TestClient):
    payload = {
        "message": "What are my biggest skill gaps and deficits?",
        "candidateId": "demo-cand-chat",
    }
    response = client.post("/pathly/chat", json=payload)
    assert response.status_code == 200
    assert "text/event-stream" in response.headers.get("content-type", "")

    text = response.text
    # Should stream tokens
    assert '"type": "token"' in text
    # Should emit diagram event
    assert '"type": "diagram"' in text
    assert "flowchart LR" in text
    assert "[DONE]" in text


@pytest.mark.asyncio
async def test_route_intent_make_me_a_roadmap():
    from app.services.pathly_agent import route_intent
    assert await route_intent("make me a roadmap") == "plan"


def test_edge_case_no_profile_chat_prompt(client: TestClient):
    payload = {
        "message": "What should I do first?",
        "candidateId": "no-profile",
    }
    response = client.post("/pathly/chat", json=payload)
    assert response.status_code == 200
    assert "resume" in response.text.lower()


def test_edge_case_no_jd_skills():
    ctx = build_context("demo-candidate-123e4567-e89b", ["google"], jd_skills=None)
    assert "companies" in ctx
    assert len(ctx["companies"]) == 1
    assert "skill_match" in ctx["companies"][0]


def test_edge_case_empty_rag():
    from unittest.mock import patch
    with patch("app.services.pathly_planner_service.fetch_company_rag_snippets", return_value=[]):
        ctx = build_context("demo-candidate-123e4567-e89b", ["google"])
        assert ctx["companies"][0]["rag_snippets"] == []


@pytest.mark.asyncio
async def test_edge_case_groq_429_notice():
    import asyncio
    from unittest.mock import patch, MagicMock
    from app.services.pathly_agent import generate_section_worker
    sem = asyncio.Semaphore(1)
    mock_llm = MagicMock()
    with patch("app.services.pathly_agent.call_llm_with_retry", side_effect=Exception("429 rate limit exceeded")):
        key, text = await generate_section_worker(
            sem,
            "summary",
            "Generate summary",
            {"readiness_score": 75.0, "weeks_available": 8, "hours_per_week": 10},
            mock_llm,
        )
        assert key == "summary"
        assert "Notice" in text or "Rate limit" in text or "Summary" in text
