"""
Tests for RAG retrieval quality evaluation.
"""

from pathlib import Path
import pytest
from app.services.rag_evaluation import JD_EVALUATION_DATASET, evaluate_retrieval
from app.services.rag_service import RAGService


def test_rag_evaluation_metrics(samples_dir: Path):
    """
    Execute retrieval quality evaluation against the 14 ground-truth queries.
    Asserts high benchmark performance:
    - Hit_Rate@3 >= 90%
    - Mean_Recall@3 >= 85%
    - MRR@3 >= 0.80
    """
    rag = RAGService(storage_backend="local")
    rag.ingest_directory(str(samples_dir))

    results = evaluate_retrieval(rag_service=rag, top_k=3)
    metrics = results["metrics"]

    assert results["num_queries"] == len(JD_EVALUATION_DATASET)
    assert metrics["Hit_Rate@3"] >= 0.90, f"Expected Hit_Rate >= 0.90, got {metrics['Hit_Rate@3']}"
    assert metrics["Mean_Recall@3"] >= 0.85, f"Expected Mean_Recall >= 0.85, got {metrics['Mean_Recall@3']}"
    assert metrics["MRR@3"] >= 0.80, f"Expected MRR >= 0.80, got {metrics['MRR@3']}"
    assert len(results["query_details"]) == len(JD_EVALUATION_DATASET)

