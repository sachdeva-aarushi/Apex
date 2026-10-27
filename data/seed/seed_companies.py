"""
Company Seed Script for APEX.
Reads Excel files from data/companies/, seeds RADIX database tables,
computes company embeddings via sentence-transformers, and stores them in Supabase/pgvector.
"""

import os
import sys
from pathlib import Path
from typing import Any, Dict, List
import pandas as pd
from sentence_transformers import SentenceTransformer
from supabase import Client, create_client
from dotenv import load_dotenv

# Load environment configuration
load_dotenv(Path(__file__).resolve().parents[2] / "backend" / ".env")

SUPABASE_URL: str = os.getenv("SUPABASE_URL", "http://localhost:54321")
SUPABASE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "dummy_service_key")
EMBEDDING_MODEL_NAME: str = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")


def get_supabase_client() -> Client:
    """Initialize and return a Supabase client with service role privileges."""
    return create_client(SUPABASE_URL, SUPABASE_KEY)


def load_company_excel_files(companies_dir: Path) -> List[Dict[str, Any]]:
    """
    Parse Excel files in data/companies/ (each containing 163 evaluation parameters).
    
    Args:
        companies_dir: Path to directory containing company .xlsx files.

    Returns:
        A list of dictionaries representing parsed company benchmark data.
    """
    parsed_companies: List[Dict[str, Any]] = []
    
    if not companies_dir.exists():
        print(f"[WARN] Companies directory {companies_dir} does not exist.")
        return parsed_companies

    excel_files = list(companies_dir.glob("*.xlsx"))
    if not excel_files:
        print(f"[INFO] No .xlsx files found in {companies_dir}. Seed from sample templates if needed.")
        return parsed_companies

    for file_path in excel_files:
        try:
            print(f"Reading {file_path.name}...")
            df = pd.read_excel(file_path)
            # Process the 163 parameters
            company_data: Dict[str, Any] = {
                "name": file_path.stem.replace("_", " ").title(),
                "file_source": file_path.name,
                "parameter_count": len(df),
                "raw_metrics": df.to_dict(orient="records"),
            }
            parsed_companies.append(company_data)
        except Exception as e:
            print(f"[ERROR] Failed parsing {file_path.name}: {e}", file=sys.stderr)

    return parsed_companies


def generate_company_embedding(company_name: str, description_text: str, model: SentenceTransformer) -> List[float]:
    """
    Generate dense vector embedding for company description and culture signals.

    Args:
        company_name: Name of the company.
        description_text: Text summary of company work culture and technical requirements.
        model: Loaded sentence-transformer model.

    Returns:
        List of floats representing dense 384-d vector.
    """
    combined_text = f"{company_name}: {description_text}"
    embedding = model.encode(combined_text)
    return embedding.tolist()


def seed_companies() -> None:
    """Main execution function to seed companies and embeddings into DB."""
    print("=== Starting APEX Company Seeder ===")
    base_dir = Path(__file__).resolve().parents[1]
    companies_dir = base_dir / "companies"
    
    supabase = get_supabase_client()
    model = SentenceTransformer(EMBEDDING_MODEL_NAME)
    
    companies = load_company_excel_files(companies_dir)
    print(f"Loaded {len(companies)} company files.")

    # Iterate and upsert into database
    for comp in companies:
        name = comp["name"]
        print(f"Upserting company: {name}")
        embedding = generate_company_embedding(
            company_name=name,
            description_text="Enterprise engineering standards, distributed systems, high reliability.",
            model=model
        )
        
        # Upsert company record and embedding
        payload = {
            "name": name,
            "metadata": comp["raw_metrics"],
            "embedding": embedding
        }
        try:
            # Example query upsert using Supabase table
            supabase.table("company_embeddings").upsert(payload).execute()
            print(f"Successfully seeded {name}")
        except Exception as err:
            print(f"[WARN] Database upsert simulated / failed: {err}")

    print("=== Company Seeding Completed ===")


if __name__ == "__main__":
    seed_companies()
