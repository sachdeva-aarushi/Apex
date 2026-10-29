"""
Pytest configuration and shared fixtures for RADIX / APEX backend test suite.
"""

import io
import os
import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

# Add backend directory to sys.path
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Force offline local RAG testing configuration & mock LLM for deterministic tests
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["RAG_STORAGE_BACKEND"] = "local"
os.environ["USE_MOCK_LLM"] = "1"

from app.services.embedding_service import get_embedding_service
from app.services.rag_service import RAGService
from app.services.taxonomy_service import SkillTaxonomy, get_taxonomy_service
from main import app


@pytest.fixture(scope="session")
def client() -> TestClient:
    """FastAPI TestClient instance."""
    return TestClient(app)


@pytest.fixture(scope="session")
def samples_dir() -> Path:
    """Path to the six JD sample files."""
    path = BACKEND_DIR.parent / "data" / "jd_samples"
    if not path.exists():
        path = Path("data/jd_samples")
    assert path.exists(), f"Sample JDs directory not found at: {path}"
    return path


@pytest.fixture
def fresh_rag_service() -> RAGService:
    """Provides an isolated, clean local RAG service instance."""
    return RAGService(storage_backend="local")


@pytest.fixture(scope="session")
def taxonomy() -> SkillTaxonomy:
    """Global skill taxonomy fixture."""
    return get_taxonomy_service()


@pytest.fixture
def sample_pdf_bytes() -> bytes:
    """Generate in-memory valid PDF bytes containing resume text."""
    import pymupdf as fitz
    doc = fitz.open()
    page = doc.new_page()
    text = (
        "Alex Rivera\n"
        "alex.rivera@example.com | +1-415-555-0142 | linkedin.com/in/alexrivera | github.com/alexrivera\n\n"
        "Summary\n"
        "Software Engineer with 4 years of experience building distributed backend systems.\n\n"
        "Education\n"
        "B.S. in Computer Science, Stanford University (2020)\n\n"
        "Experience\n"
        "Software Engineer - Cloud Systems Inc (2020 - Present)\n"
        "- Developed high-throughput microservices using Go and gRPC.\n"
        "- Deployed containerized applications with Docker and Kubernetes on AWS.\n\n"
        "Internships\n"
        "Software Engineering Intern - WebCorp (2019 - 2019)\n"
        "- Built RESTful APIs using Python and FastAPI.\n\n"
        "Skills\n"
        "Languages: Python, Go, C++, SQL\n"
        "Frameworks: FastAPI, PyTorch, React\n"
        "Tools: Docker, Kubernetes, AWS, Git, Linux\n\n"
        "Certifications\n"
        "- AWS Certified Solutions Architect\n"
    )
    page.insert_text((50, 72), text)
    pdf_bytes = doc.write()
    doc.close()
    return pdf_bytes


@pytest.fixture
def sample_docx_bytes() -> bytes:
    """Generate in-memory valid DOCX bytes containing resume text."""
    import docx
    doc = docx.Document()
    doc.add_heading("Maya Chen", level=1)
    doc.add_paragraph("maya.chen@example.com | (206) 555-0199 | github.com/mayachen")
    doc.add_heading("Education", level=2)
    doc.add_paragraph("M.S. in Data Science, University of Washington, 2021")
    doc.add_heading("Experience", level=2)
    doc.add_paragraph("Data Scientist at DataWave (2021 - Present)\nBuilt predictive deep learning models with PyTorch and Spark.")
    doc.add_heading("Skills", level=2)
    doc.add_paragraph("Python, PyTorch, Apache Spark, SQL, BigQuery, Docker")
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()

