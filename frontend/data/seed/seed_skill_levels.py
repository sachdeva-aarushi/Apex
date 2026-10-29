"""
Skill Levels & Topics Seed Script for APEX.
Reads talent_check_company_skillsets.json, seeds skill_set_master,
proficiency_levels, and skill_set_topics in Supabase/Postgres.
"""

import json
import os
import sys
from pathlib import Path
from typing import Any, Dict
from supabase import Client, create_client
from dotenv import load_dotenv

# Load environment configuration
load_dotenv(Path(__file__).resolve().parents[2] / "backend" / ".env")

SUPABASE_URL: str = os.getenv("SUPABASE_URL", "http://localhost:54321")
SUPABASE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "dummy_service_key")


def get_supabase_client() -> Client:
    """Initialize and return a Supabase client with service role privileges."""
    return create_client(SUPABASE_URL, SUPABASE_KEY)


def load_seed_json(file_path: Path) -> Dict[str, Any]:
    """Read and validate seed data JSON file."""
    if not file_path.exists():
        raise FileNotFoundError(f"Seed file not found: {file_path}")
    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)


def seed_skill_levels() -> None:
    """Execute database seeding for skill set master and study topics."""
    print("=== Starting APEX Skill Set & Topic Seeder ===")
    json_path = Path(__file__).resolve().parent / "talent_check_company_skillsets.json"
    data = load_seed_json(json_path)
    supabase = get_supabase_client()

    categories = data.get("categories", [])
    companies = data.get("companies", [])
    study_topics = data.get("study_topics", {})

    print(f"Ingesting {len(categories)} categories...")
    for cat in categories:
        try:
            supabase.table("skill_set_master").upsert({
                "id": cat["id"],
                "name": cat["name"]
            }).execute()
        except Exception as e:
            print(f"[WARN] Error seeding skill_set_master ({cat['id']}): {e}")

    print(f"Ingesting company proficiency benchmarks for {len(companies)} companies...")
    for comp in companies:
        company_id = comp["company_id"]
        reqs = comp.get("requirements", {})
        for cat_id, level in reqs.items():
            try:
                supabase.table("proficiency_levels").upsert({
                    "company_id": company_id,
                    "skill_category_id": cat_id,
                    "benchmark_level": level
                }).execute()
            except Exception as e:
                print(f"[WARN] Error seeding proficiency_levels ({company_id}-{cat_id}): {e}")

    print("Ingesting study topics...")
    for cat_id, topics in study_topics.items():
        for topic in topics:
            try:
                supabase.table("skill_set_topics").upsert({
                    "skill_category_id": cat_id,
                    "topic_name": topic
                }).execute()
            except Exception as e:
                print(f"[WARN] Error seeding skill_set_topics ({cat_id}-{topic}): {e}")

    print("=== Skill Levels Seeding Completed ===")


if __name__ == "__main__":
    try:
        seed_skill_levels()
    except Exception as exc:
        print(f"Fatal seeding error: {exc}", file=sys.stderr)
