"""
API Integration tests for FastAPI endpoints using TestClient.
Tests request validation, status codes, file upload, error handling, and legacy routes.
"""

import io
import pytest
from fastapi.testclient import TestClient
import app.services.document_parser_service as dps


def test_health_endpoint(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_resume_parse_endpoint_pdf(client: TestClient, sample_pdf_bytes: bytes):
    files = {"file": ("my_resume.pdf", sample_pdf_bytes, "application/pdf")}
    response = client.post("/api/v1/resume/parse", files=files)
    assert response.status_code == 200
    data = response.json()
    assert data["contact_info"]["name"] == "Alex Rivera"
    assert "skills" in data
    assert any(s["name"] == "Go" for s in data["skills"])
    assert any(s["name"] == "Kubernetes" for s in data["skills"])


def test_resume_parse_endpoint_docx(client: TestClient, sample_docx_bytes: bytes):
    files = {
        "file": (
            "my_resume.docx",
            sample_docx_bytes,
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        )
    }
    response = client.post("/api/v1/resume/parse", files=files)
    assert response.status_code == 200
    data = response.json()
    assert data["contact_info"]["name"] == "Maya Chen"
    assert "skills" in data


def test_resume_parse_empty_file_rejected(client: TestClient):
    files = {"file": ("empty.pdf", b"", "application/pdf")}
    response = client.post("/api/v1/resume/parse", files=files)
    assert response.status_code == 400
    assert "empty" in response.json()["detail"].lower()


def test_resume_parse_unsupported_file_rejected(client: TestClient):
    files = {"file": ("virus.exe", b"malicious code", "application/octet-stream")}
    response = client.post("/api/v1/resume/parse", files=files)
    assert response.status_code in [400, 415]


def test_jd_analyze_json_payload(client: TestClient):
    jd_payload = {
        "text": (
            "Job Title: Senior Data Scientist\n"
            "Company: Google LLC\n"
            "Requirements:\n"
            "- 4+ years ML modeling\n"
            "- PyTorch, TensorFlow, BigQuery, SQL\n"
        )
    }
    response = client.post("/api/v1/jd/analyze", json=jd_payload)
    assert response.status_code == 200
    data = response.json()
    assert "Data Scientist" in data["job_title"]
    assert data["company_name"] == "Google LLC"
    assert data["experience_years_required"] == 4.0
    skill_names = {s["name"] for s in data["skills"]}
    assert "PyTorch" in skill_names
    assert "TensorFlow" in skill_names


def test_jd_analyze_file_upload(client: TestClient):
    text_content = b"Job Title: Cloud Architect\nCompany: Microsoft\nRequirements: Azure, Kubernetes, Terraform"
    files = {"file": ("job.txt", text_content, "text/plain")}
    response = client.post("/api/v1/jd/analyze", files=files)
    assert response.status_code == 200
    data = response.json()
    assert "Cloud Architect" in data["job_title"]
    assert data["company_name"] == "Microsoft"


def test_jd_analyze_empty_request_rejected(client: TestClient):
    response = client.post("/api/v1/jd/analyze", json={"text": ""})
    assert response.status_code == 400


def test_rag_endpoints(client: TestClient):
    # Search
    search_res = client.post("/api/v1/rag/search", json={"query": "Kubernetes and Docker", "top_k": 3})
    assert search_res.status_code == 200
    assert "results" in search_res.json()

    # Stats
    stats_res = client.get("/api/v1/rag/stats")
    assert stats_res.status_code == 200
    assert stats_res.json()["embedding_dim"] == 384


def test_legacy_backward_compatible_routes(client: TestClient, sample_pdf_bytes: bytes):
    # Legacy /api/v1/resume/upload
    files = {"file": ("resume.pdf", sample_pdf_bytes, "application/pdf")}
    res_upload = client.post("/api/v1/resume/upload", files=files)
    assert res_upload.status_code == 200
    data_upload = res_upload.json()
    assert data_upload["contact_info"]["name"] == "Alex Rivera"
    assert any(s["name"] == "Kubernetes" for s in data_upload["skills"])

    # Legacy /resume/upload (used by frontend)
    files2 = {"file": ("resume.pdf", sample_pdf_bytes, "application/pdf")}
    res_frontend = client.post("/resume/upload", files=files2)
    assert res_frontend.status_code == 200
    data_frontend = res_frontend.json()
    assert data_frontend["contact_info"]["name"] == "Alex Rivera"
    assert any(s["name"] == "Go" for s in data_frontend["skills"])

    # Legacy /jd/upload (used by frontend)
    txt_content = b"Job Title: SWE\nCompany: Oracle\nRequirements: Java, SQL"
    files3 = {"file": ("jd.txt", txt_content, "text/plain")}
    res_jd_frontend = client.post("/jd/upload", files=files3)
    assert res_jd_frontend.status_code == 200


def test_resume_upload_via_pypdf_when_fitz_unavailable(client: TestClient, sample_pdf_bytes: bytes, monkeypatch):
    """Verify POST /resume/upload succeeds seamlessly via pypdf fallback when fitz is disabled."""
    monkeypatch.setattr(dps, "fitz", None)
    assert dps.get_active_pdf_backend() == "pypdf"

    files = {"file": ("resume_fallback.pdf", sample_pdf_bytes, "application/pdf")}
    res = client.post("/resume/upload", files=files)
    assert res.status_code == 200
    data = res.json()
    assert data["contact_info"]["name"] == "Alex Rivera"
    assert any(s["name"] == "Kubernetes" for s in data["skills"])


def test_resume_upload_error_when_no_pdf_parser(client: TestClient, sample_pdf_bytes: bytes, monkeypatch):
    """Verify POST /resume/upload returns HTTP 400 when neither parser is installed."""
    monkeypatch.setattr(dps, "fitz", None)
    monkeypatch.setattr(dps, "PdfReader", None)
    assert dps.get_active_pdf_backend() == "none"

    files = {"file": ("resume_none.pdf", sample_pdf_bytes, "application/pdf")}
    res = client.post("/resume/upload", files=files)
    assert res.status_code == 400
    assert "No PDF parser is available in the current environment" in res.json()["detail"]
