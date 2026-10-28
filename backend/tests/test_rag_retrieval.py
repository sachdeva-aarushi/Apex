"""
Retrieval tests for RADIX / APEX RAG pipeline grounded in actual sample JDs.
"""

from pathlib import Path
import pytest
from app.services.rag_service import RAGService


@pytest.fixture(scope="module")
def populated_rag(samples_dir: Path) -> RAGService:
    """RAG service pre-populated with all six sample JDs."""
    rag = RAGService(storage_backend="local")
    rag.ingest_directory(str(samples_dir))
    return rag


def test_data_scientist_skills_retrieval(populated_rag: RAGService):
    """Test retrieval of skills specific to Data Scientist (PyTorch, TensorFlow, A/B testing)."""
    results = populated_rag.search("PyTorch TensorFlow deep learning search ranking algorithms", top_k=3)
    assert len(results) > 0
    top_result = results[0]
    assert top_result.source_file == "google_data_scientist.txt"
    assert "google_data_scientist.txt" in [r.source_file for r in results]
    assert any("PyTorch" in r.chunk.text for r in results)


def test_data_analyst_requirements_retrieval(populated_rag: RAGService):
    """Test retrieval of requirements specific to Data Analyst (Power BI, Synapse, SQL)."""
    results = populated_rag.search("Power BI dashboards Synapse Analytics Azure SQL complex queries", top_k=3)
    assert len(results) > 0
    assert results[0].source_file == "microsoft_data_analyst.txt"
    assert any("Power BI" in r.chunk.text for r in results)


def test_software_engineering_requirements_retrieval(populated_rag: RAGService):
    """Test retrieval of SWE distributed microservice requirements."""
    results = populated_rag.search("distributed backend systems microservices gRPC Kubernetes Docker", top_k=3)
    assert len(results) > 0
    source_files = {r.source_file for r in results}
    assert "google_swe.txt" in source_files or "microsoft_swe.txt" in source_files


def test_specific_niche_technologies_retrieval(populated_rag: RAGService):
    """
    Verify retrieval of specific technologies maps directly to the sample where they appear:
    - Kubeflow -> google_data_scientist.txt
    - Prometheus / Grafana / Terraform -> google_swe.txt
    - Azure Service Fabric -> microsoft_swe.txt
    - PL/SQL / JUnit -> oracle_ase.txt
    - Autonomous Database / RFPs -> oracle_asa.txt
    """
    # Kubeflow
    res_kubeflow = populated_rag.search("Kubeflow vertex AI endpoints", top_k=2)
    assert res_kubeflow[0].source_file == "google_data_scientist.txt"

    # Terraform & Grafana
    res_infra = populated_rag.search("Terraform Prometheus Grafana OpenTelemetry", top_k=2)
    assert res_infra[0].source_file == "google_swe.txt"

    # Azure Service Fabric
    res_fabric = populated_rag.search("Azure Service Fabric low latency network I/O TLS 1.3", top_k=2)
    assert res_fabric[0].source_file == "microsoft_swe.txt"

    # PL/SQL and Selenium
    res_oracle_ase = populated_rag.search("PL/SQL Oracle Database 19c Selenium JUnit", top_k=2)
    assert res_oracle_ase[0].source_file == "oracle_ase.txt"

    # Architecture RFPs & Autonomous Database
    res_oracle_asa = populated_rag.search("Technical RFPs Autonomous Database migration OCI", top_k=2)
    assert res_oracle_asa[0].source_file == "oracle_asa.txt"


def test_overlapping_swe_comparison(populated_rag: RAGService):
    """
    Compare overlapping skills between google_swe.txt and microsoft_swe.txt.
    Both mention cloud architectures, OOP/languages (C++, etc.), and containers/orchestration.
    """
    res = populated_rag.search("cloud platforms distributed systems C++ microservices orchestration", top_k=5)
    sources = [r.source_file for r in res]
    assert "google_swe.txt" in sources
    assert "microsoft_swe.txt" in sources


def test_company_specific_retrieval(populated_rag: RAGService):
    """Test filtering and retrieval by target company context."""
    res_google = populated_rag.search("Google Cloud infrastructure Go Linux internals", top_k=2)
    assert res_google[0].source_file == "google_swe.txt"

    res_msft = populated_rag.search("Microsoft Azure Core compute storage infrastructure C# Rust", top_k=2)
    assert res_msft[0].source_file == "microsoft_swe.txt"

    res_oracle = populated_rag.search("Oracle Cloud Infrastructure OCI database fleet management", top_k=2)
    assert res_oracle[0].source_file in ["oracle_asa.txt", "oracle_ase.txt"]


def test_empty_search_query_handling(populated_rag: RAGService):
    results = populated_rag.search("", top_k=5)
    assert results == []

