"""
Unit tests for SentenceTransformers Embedding Service.
"""

from app.services.embedding_service import EmbeddingService, get_embedding_service


def test_embedding_dimension():
    service = get_embedding_service()
    assert service.dimension == 384
    vec = service.encode("Senior Software Engineer with Kubernetes")
    assert len(vec) == 384
    assert any(x != 0.0 for x in vec)


def test_batch_encoding():
    service = get_embedding_service()
    texts = ["Python backend developer", "Data Analyst with Power BI", "Solutions Architect OCI"]
    batch_embs = service.encode_batch(texts)
    assert len(batch_embs) == 3
    for emb in batch_embs:
        assert len(emb) == 384


def test_cosine_similarity():
    service = get_embedding_service()
    sim_self = service.similarity("PyTorch deep learning", "PyTorch deep learning")
    assert pytest_approx(sim_self, 1.0, 0.001)

    sim_related = service.similarity("PyTorch deep learning", "TensorFlow machine learning neural networks")
    sim_unrelated = service.similarity("PyTorch deep learning", "Ancient Roman legal contracts and pottery")
    assert sim_related > sim_unrelated


def test_empty_string_handling():
    service = get_embedding_service()
    vec = service.encode("")
    assert len(vec) == 384
    assert all(x == 0.0 for x in vec)


def pytest_approx(val, expected, tol):
    return abs(val - expected) <= tol

