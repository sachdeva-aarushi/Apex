"""
Sentence-Transformers embedding service.
Provides vector encoding and similarity operations with dimension 384.
Supports offline execution in sandboxed environments and lazy-loading for zero-downtime deployment.
"""

import os
import warnings
from functools import lru_cache
from typing import List, Optional, Union
import numpy as np

# Suppress huggingface symlink warnings on Windows
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

EMBEDDING_DIMENSION = 384
DEFAULT_MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


class EmbeddingService:
    def __init__(self, model_name: Optional[str] = None) -> None:
        raw_name = model_name or os.getenv("EMBEDDING_MODEL", DEFAULT_MODEL_NAME)
        # Normalize short model identifiers
        if raw_name in {"all-MiniLM-L6-v2", "MiniLM"}:
            self.model_name = DEFAULT_MODEL_NAME
        else:
            self.model_name = raw_name

        self.dimension = EMBEDDING_DIMENSION
        self._model = None
        self._init_attempted = False

    def is_available(self) -> bool:
        self._ensure_model()
        return self._model is not None

    def _ensure_model(self) -> None:
        """Lazy loader: loads model weights on first actual use, never blocking app startup."""
        if self._init_attempted:
            return
        self._init_attempted = True

        try:
            from sentence_transformers import SentenceTransformer
            try:
                self._model = SentenceTransformer(self.model_name, local_files_only=True)
            except Exception:
                try:
                    self._model = SentenceTransformer(self.model_name)
                except Exception as exc:
                    warnings.warn(f"Failed to load embedding model '{self.model_name}': {exc}. Using fallback vector.")
                    self._model = None
        except Exception as exc:
            warnings.warn(f"SentenceTransformers unavailable: {exc}. Using fallback vector.")
            self._model = None

    def _fallback_vector(self, text: str) -> List[float]:
        """Fast, deterministic pseudo-embedding when PyTorch is not yet loaded or memory-constrained."""
        import hashlib
        h = hashlib.sha256(text.encode("utf-8")).digest()
        floats = []
        for i in range(self.dimension):
            byte_val = h[i % len(h)]
            floats.append((float(byte_val) / 127.5) - 1.0)
        norm = sum(x * x for x in floats) ** 0.5 or 1.0
        return [round(x / norm, 5) for x in floats]

    def encode(self, text: str) -> List[float]:
        """Convert a string to a 384-dimensional dense float vector."""
        if not text or not str(text).strip():
            return [0.0] * self.dimension

        self._ensure_model()
        if self._model is not None:
            try:
                emb = self._model.encode(text, convert_to_numpy=True)
                return emb.tolist()
            except Exception:
                pass
        return self._fallback_vector(text)

    def encode_batch(self, texts: List[str], batch_size: int = 32) -> List[List[float]]:
        """Batch encode multiple text snippets."""
        if not texts:
            return []

        self._ensure_model()
        if self._model is not None:
            try:
                cleaned = [t if (t and str(t).strip()) else " " for t in texts]
                embs = self._model.encode(cleaned, batch_size=batch_size, convert_to_numpy=True)
                return embs.tolist()
            except Exception:
                pass
        return [self._fallback_vector(t) for t in texts]

    def similarity(self, text_a: str, text_b: str) -> float:
        """Calculate cosine similarity between two text snippets."""
        vec_a = np.array(self.encode(text_a))
        vec_b = np.array(self.encode(text_b))
        return float(self.cosine_similarity(vec_a, vec_b))

    @staticmethod
    def cosine_similarity(vec_a: Union[List[float], np.ndarray], vec_b: Union[List[float], np.ndarray]) -> float:
        """Compute cosine similarity between two 1D numeric vectors."""
        a = np.asarray(vec_a, dtype=np.float32)
        b = np.asarray(vec_b, dtype=np.float32)
        norm_a = np.linalg.norm(a)
        norm_b = np.linalg.norm(b)
        if norm_a == 0.0 or norm_b == 0.0:
            return 0.0
        return float(np.dot(a, b) / (norm_a * norm_b))

    def search_similar_documents(self, query: str, limit: int = 5) -> List[dict]:
        """
        Execute similarity search against Supabase pgvector if available,
        or return empty if not connected.
        """
        from ..db.supabase_client import get_supabase_client
        query_vector = self.encode(query)
        try:
            client = get_supabase_client()
            res = client.rpc(
                "match_documents",
                {"query_embedding": query_vector, "match_count": limit}
            ).execute()
            return res.data if res.data else []
        except Exception:
            return []


@lru_cache(maxsize=1)
def get_embedding_service() -> EmbeddingService:
    """Singleton getter for SentenceTransformers embedding service."""
    return EmbeddingService()
