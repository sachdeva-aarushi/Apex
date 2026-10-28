"""
Ingestion tests for RADIX / APEX RAG pipeline using data/jd_samples.
"""

from pathlib import Path
import pytest
from app.services.rag_service import RAGService


def test_discover_and_load_all_six_samples(samples_dir: Path, fresh_rag_service: RAGService):
    """Verify all six sample files are discovered, loaded, and ingested into local vector index."""
    report = fresh_rag_service.ingest_directory(str(samples_dir))

    expected_files = {
        "google_data_scientist.txt",
        "google_swe.txt",
        "microsoft_data_analyst.txt",
        "microsoft_swe.txt",
        "oracle_asa.txt",
        "oracle_ase.txt",
    }

    assert expected_files.issubset(set(report.keys()))
    for f in expected_files:
        assert report[f] > 0, f"Expected non-zero chunks for {f}"

    assert fresh_rag_service.total_chunks >= 20


def test_chunk_provenance_and_metadata(samples_dir: Path, fresh_rag_service: RAGService):
    """Verify chunks have correct filename, section, character span, and embedding vector."""
    file_path = samples_dir / "google_data_scientist.txt"
    chunks = fresh_rag_service.ingest_file(str(file_path))

    assert len(chunks) >= 3
    for chunk in chunks:
        assert chunk.source_file == "google_data_scientist.txt"
        assert chunk.doc_id == "google_data_scientist"
        assert chunk.section in ["Overview", "Key Responsibilities", "Requirements", "About the Role"]
        assert len(chunk.text) > 0
        assert chunk.embedding is not None
        assert len(chunk.embedding) == 384


def test_deduplication_on_repeated_ingestion(samples_dir: Path, fresh_rag_service: RAGService):
    """Verify re-running ingestion does not duplicate chunks."""
    file_path = samples_dir / "microsoft_swe.txt"
    initial_chunks = fresh_rag_service.ingest_file(str(file_path))
    count_first = fresh_rag_service.total_chunks

    # Second ingestion of the same file
    second_chunks = fresh_rag_service.ingest_file(str(file_path))
    count_second = fresh_rag_service.total_chunks

    assert count_first == count_second
    assert count_second == len(initial_chunks)


def test_empty_and_malformed_ingestion(fresh_rag_service: RAGService):
    """Verify empty text or nonexistent files are handled gracefully without raising unhandled crashes."""
    empty_chunks = fresh_rag_service.ingest_text("", source_file="empty.txt")
    assert len(empty_chunks) == 0

    whitespace_chunks = fresh_rag_service.ingest_text("   \n\n  ", source_file="whitespace.txt")
    assert len(whitespace_chunks) == 0

    with pytest.raises(FileNotFoundError):
        fresh_rag_service.ingest_file("nonexistent_path/fake_file.txt")

