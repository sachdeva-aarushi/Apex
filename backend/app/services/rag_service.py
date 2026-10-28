"""
Modular RAG (Retrieval-Augmented Generation) pipeline for RADIX / APEX.
Provides document ingestion, section-aware chunking, dense vector indexing,
and contextual skill retrieval and normalization.
Supports 'local' in-memory vector storage and pluggable Supabase pgvector adapter.
"""

from __future__ import annotations

import hashlib
import os
import re
from abc import ABC, abstractmethod
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

import numpy as np

from .embedding_service import get_embedding_service
from .resume_extractor import match_skill_in_text
from .taxonomy_service import get_taxonomy_service


@dataclass
class DocumentChunk:
    """A semantic chunk of a source document with provenance metadata."""
    chunk_id: str
    doc_id: str
    source_file: str
    text: str
    section: str = "General"
    start_char: int = 0
    end_char: int = 0
    metadata: Dict[str, Any] = field(default_factory=dict)
    embedding: Optional[List[float]] = None

    def to_dict(self) -> Dict[str, Any]:
        data = asdict(self)
        # Exclude raw float vector from default dict export to keep output light
        if "embedding" in data:
            del data["embedding"]
        return data


@dataclass
class SearchResult:
    """Retrieval search match with similarity score and chunk provenance."""
    chunk: DocumentChunk
    score: float
    source_file: str
    section: str

    def to_dict(self) -> Dict[str, Any]:
        return {
            "chunk_id": self.chunk.chunk_id,
            "doc_id": self.chunk.doc_id,
            "source_file": self.source_file,
            "section": self.section,
            "score": round(self.score, 4),
            "text": self.chunk.text,
            "metadata": self.chunk.metadata,
        }


# ---------------------------------------------------------------------------
# Text Chunking
# ---------------------------------------------------------------------------

class TextChunker:
    """
    Section-aware text chunker that preserves contextual boundaries,
    such as Responsibilities, Requirements, and Qualifications.
    """

    KNOWN_HEADERS = [
        "about the role",
        "overview",
        "key responsibilities",
        "responsibilities",
        "required qualifications",
        "requirements",
        "preferred qualifications",
        "qualifications",
        "about oracle",
        "about us",
        "summary",
    ]

    def __init__(self, target_chunk_size: int = 400, overlap_size: int = 50) -> None:
        self.target_chunk_size = target_chunk_size
        self.overlap_size = overlap_size

    def chunk_document(self, text: str, doc_id: str, source_file: str, metadata: Optional[Dict[str, Any]] = None) -> List[DocumentChunk]:
        """Split text into semantic chunks tagged with detected section and character offsets."""
        if not text or not text.strip():
            return []

        extra_meta = metadata or {}
        lines = text.splitlines()
        sections: List[Tuple[str, List[str], int, int]] = []

        current_section = "Overview"
        current_lines: List[str] = []
        section_start = 0
        running_char = 0

        for line in lines:
            line_len = len(line) + 1  # include newline
            stripped = line.strip().lower().rstrip(":")
            if any(stripped.startswith(h) or stripped == h for h in self.KNOWN_HEADERS):
                if current_lines:
                    sections.append((current_section, list(current_lines), section_start, running_char))
                    current_lines = []
                    section_start = running_char
                current_section = line.strip().rstrip(":")
            current_lines.append(line)
            running_char += line_len

        if current_lines:
            sections.append((current_section, current_lines, section_start, running_char))

        chunks: List[DocumentChunk] = []
        for sec_name, sec_lines, sec_start, sec_end in sections:
            sec_text = "\n".join(sec_lines).strip()
            if not sec_text:
                continue

            # If section text is compact enough, keep as single chunk
            if len(sec_text) <= self.target_chunk_size:
                cid = self._generate_chunk_id(doc_id, sec_name, 0, sec_text)
                chunks.append(DocumentChunk(
                    chunk_id=cid,
                    doc_id=doc_id,
                    source_file=source_file,
                    text=sec_text,
                    section=sec_name,
                    start_char=sec_start,
                    end_char=sec_end,
                    metadata=dict(extra_meta),
                ))
            else:
                # Sub-chunk by paragraphs or sliding window
                sub_chunks = self._sliding_window_chunks(sec_text, sec_start)
                for idx, (sub_text, sub_start, sub_end) in enumerate(sub_chunks):
                    cid = self._generate_chunk_id(doc_id, sec_name, idx, sub_text)
                    chunks.append(DocumentChunk(
                        chunk_id=cid,
                        doc_id=doc_id,
                        source_file=source_file,
                        text=sub_text,
                        section=sec_name,
                        start_char=sub_start,
                        end_char=sub_end,
                        metadata=dict(extra_meta),
                    ))

        return chunks

    def _sliding_window_chunks(self, text: str, offset: int) -> List[Tuple[str, int, int]]:
        paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
        result: List[Tuple[str, int, int]] = []
        current = ""
        curr_start = offset

        for p in paragraphs:
            if not current:
                current = p
            elif len(current) + len(p) + 2 <= self.target_chunk_size:
                current += "\n\n" + p
            else:
                curr_end = curr_start + len(current)
                result.append((current, curr_start, curr_end))
                # Next window with small overlap
                overlap = current[-self.overlap_size:] if len(current) > self.overlap_size else ""
                current = (overlap + "\n\n" + p).strip() if overlap else p
                curr_start = curr_end - len(overlap)

        if current:
            result.append((current, curr_start, curr_start + len(current)))

        return result

    @staticmethod
    def _generate_chunk_id(doc_id: str, section: str, index: int, text: str) -> str:
        text_hash = hashlib.sha256(text.encode("utf-8")).hexdigest()[:8]
        safe_sec = re.sub(r"[^A-Za-z0-9_]+", "_", section.strip().lower())
        return f"{doc_id}_{safe_sec}_{index}_{text_hash}"


# ---------------------------------------------------------------------------
# Vector Store Interfaces
# ---------------------------------------------------------------------------

class VectorStoreInterface(ABC):
    @abstractmethod
    def add_chunks(self, chunks: List[DocumentChunk], embeddings: Optional[List[List[float]]] = None) -> int:
        """Add chunks to the index. Returns count of newly inserted chunks."""
        pass

    @abstractmethod
    def search(self, query: str, top_k: int = 5, filter_metadata: Optional[Dict[str, Any]] = None) -> List[SearchResult]:
        """Perform semantic similarity search."""
        pass

    @abstractmethod
    def clear(self) -> None:
        """Clear all stored chunks and vectors."""
        pass

    @abstractmethod
    def count(self) -> int:
        """Return total number of indexed chunks."""
        pass


class LocalVectorStore(VectorStoreInterface):
    """
    Lightweight, deterministic in-memory vector index with NumPy cosine similarity.
    Does not require external vector databases. Supports deduplication.
    """

    def __init__(self) -> None:
        self._chunks: Dict[str, DocumentChunk] = {}
        self._chunk_ids: List[str] = []
        self._embeddings: Optional[np.ndarray] = None  # shape (N, 384)
        self._embedding_service = get_embedding_service()

    def add_chunks(self, chunks: List[DocumentChunk], embeddings: Optional[List[List[float]]] = None) -> int:
        if not chunks:
            return 0

        new_chunks: List[DocumentChunk] = []
        new_embs_list: List[List[float]] = []

        # Deduplication check
        for idx, chunk in enumerate(chunks):
            if chunk.chunk_id in self._chunks:
                continue
            new_chunks.append(chunk)
            if embeddings is not None and idx < len(embeddings):
                new_embs_list.append(embeddings[idx])

        if not new_chunks:
            return 0

        # Compute embeddings if not provided
        if not new_embs_list:
            texts = [c.text for c in new_chunks]
            new_embs_list = self._embedding_service.encode_batch(texts)

        for chunk, emb in zip(new_chunks, new_embs_list):
            chunk.embedding = emb
            self._chunks[chunk.chunk_id] = chunk
            self._chunk_ids.append(chunk.chunk_id)

        new_embs_array = np.asarray(new_embs_list, dtype=np.float32)

        # Normalize vectors for fast inner-product cosine similarity
        norms = np.linalg.norm(new_embs_array, axis=1, keepdims=True)
        norms[norms == 0] = 1.0
        normalized_new = new_embs_array / norms

        if self._embeddings is None or len(self._embeddings) == 0:
            self._embeddings = normalized_new
        else:
            self._embeddings = np.vstack([self._embeddings, normalized_new])

        return len(new_chunks)

    def search(self, query: str, top_k: int = 5, filter_metadata: Optional[Dict[str, Any]] = None) -> List[SearchResult]:
        if not query or not query.strip() or self._embeddings is None or len(self._chunk_ids) == 0:
            return []

        query_vec = np.asarray(self._embedding_service.encode(query), dtype=np.float32)
        q_norm = np.linalg.norm(query_vec)
        if q_norm == 0.0:
            return []
        query_vec = query_vec / q_norm

        scores = np.dot(self._embeddings, query_vec)

        # Apply optional metadata filtering
        ranked_indices = np.argsort(-scores)
        results: List[SearchResult] = []

        for idx in ranked_indices:
            cid = self._chunk_ids[idx]
            chunk = self._chunks[cid]

            if filter_metadata:
                match = True
                for k, v in filter_metadata.items():
                    if k == "source_file" and chunk.source_file != v:
                        match = False
                        break
                    elif chunk.metadata.get(k) != v:
                        match = False
                        break
                if not match:
                    continue

            results.append(SearchResult(
                chunk=chunk,
                score=float(scores[idx]),
                source_file=chunk.source_file,
                section=chunk.section,
            ))
            if len(results) >= top_k:
                break

        return results

    def clear(self) -> None:
        self._chunks.clear()
        self._chunk_ids.clear()
        self._embeddings = None

    def count(self) -> int:
        return len(self._chunks)

    def get_all_chunks(self) -> List[DocumentChunk]:
        return list(self._chunks.values())


class SupabaseVectorStore(VectorStoreInterface):
    """
    Supabase pgvector storage backend. Used when RAG_STORAGE_BACKEND=supabase.
    Falls back gracefully to LocalVectorStore if credentials or tables are unavailable.
    """

    def __init__(self) -> None:
        self._local_fallback = LocalVectorStore()
        self._embedding_service = get_embedding_service()

    def add_chunks(self, chunks: List[DocumentChunk], embeddings: Optional[List[List[float]]] = None) -> int:
        from ..db.supabase_client import get_supabase_client
        try:
            client = get_supabase_client()
            if not embeddings:
                texts = [c.text for c in chunks]
                embeddings = self._embedding_service.encode_batch(texts)

            records = [
                {
                    "id": c.chunk_id,
                    "content": c.text,
                    "metadata": {**c.metadata, "source_file": c.source_file, "section": c.section},
                    "embedding": emb,
                }
                for c, emb in zip(chunks, embeddings)
            ]
            client.table("knowledge_documents").upsert(records).execute()
            return len(records)
        except Exception:
            # Fall back to local store
            return self._local_fallback.add_chunks(chunks, embeddings)

    def search(self, query: str, top_k: int = 5, filter_metadata: Optional[Dict[str, Any]] = None) -> List[SearchResult]:
        from ..db.supabase_client import get_supabase_client
        try:
            client = get_supabase_client()
            query_vector = self._embedding_service.encode(query)
            res = client.rpc(
                "match_documents",
                {"query_embedding": query_vector, "match_count": top_k}
            ).execute()
            if res.data:
                results: List[SearchResult] = []
                for item in res.data:
                    c = DocumentChunk(
                        chunk_id=item.get("id", "remote_id"),
                        doc_id=item.get("metadata", {}).get("source_file", "unknown"),
                        source_file=item.get("metadata", {}).get("source_file", "unknown"),
                        text=item.get("content", ""),
                        section=item.get("metadata", {}).get("section", "General"),
                        metadata=item.get("metadata", {}),
                    )
                    results.append(SearchResult(
                        chunk=c,
                        score=float(item.get("similarity", 0.0)),
                        source_file=c.source_file,
                        section=c.section,
                    ))
                return results
        except Exception:
            pass

        return self._local_fallback.search(query, top_k=top_k, filter_metadata=filter_metadata)

    def clear(self) -> None:
        self._local_fallback.clear()

    def count(self) -> int:
        return self._local_fallback.count()


# ---------------------------------------------------------------------------
# High-Level RAG Service
# ---------------------------------------------------------------------------

class RAGService:
    """
    Main orchestrator for Document Ingestion, Semantic Retrieval,
    and Contextual Skill Normalization.
    """

    def __init__(self, storage_backend: Optional[str] = None) -> None:
        backend_choice = storage_backend or os.getenv("RAG_STORAGE_BACKEND", "local").lower()
        if backend_choice == "supabase":
            self.store: VectorStoreInterface = SupabaseVectorStore()
        else:
            self.store = LocalVectorStore()

        self.chunker = TextChunker()
        self.embedding_service = get_embedding_service()
        self.taxonomy = get_taxonomy_service()
        self._ingested_files: Set[str] = set()

    def ingest_text(self, text: str, source_file: str, doc_id: Optional[str] = None, metadata: Optional[Dict[str, Any]] = None) -> List[DocumentChunk]:
        """Ingest raw text into the vector index with chunking and embeddings."""
        if not text or not text.strip():
            return []

        document_id = doc_id or Path(source_file).stem
        chunks = self.chunker.chunk_document(text, document_id, source_file, metadata)
        if chunks:
            self.store.add_chunks(chunks)
            self._ingested_files.add(source_file)
        return chunks

    def ingest_file(self, file_path: str, metadata: Optional[Dict[str, Any]] = None) -> List[DocumentChunk]:
        """Read a file from disk and ingest its content."""
        path = Path(file_path)
        if not path.exists():
            raise FileNotFoundError(f"Source file not found: {file_path}")

        raw_text = path.read_text(encoding="utf-8", errors="replace")
        meta = metadata or {}
        meta["file_name"] = path.name
        meta["file_path"] = str(path.resolve())
        return self.ingest_text(raw_text, source_file=path.name, doc_id=path.stem, metadata=meta)

    def ingest_directory(self, dir_path: str) -> Dict[str, int]:
        """
        Discover and ingest all supported files from a directory (e.g. data/jd_samples).
        Returns a mapping of filename -> count of ingested chunks.
        """
        path = Path(dir_path)
        if not path.exists():
            raise FileNotFoundError(f"Directory not found: {dir_path}")

        results: Dict[str, int] = {}
        for file in sorted(path.iterdir()):
            if file.is_file() and file.suffix.lower() in {".txt", ".pdf", ".docx", ".doc"} and not file.name.startswith("README"):
                try:
                    chunks = self.ingest_file(str(file))
                    results[file.name] = len(chunks)
                except Exception as exc:
                    results[file.name] = 0
        return results

    def search_skills(self, query: str, top_k: int = 5) -> List[SearchResult]:
        """Standard interface for semantic skill and requirements retrieval."""
        return self.store.search(query, top_k=top_k)

    def search(self, query: str, top_k: int = 5, filter_metadata: Optional[Dict[str, Any]] = None) -> List[SearchResult]:
        """Generic search interface supporting metadata filtering."""
        return self.store.search(query, top_k=top_k, filter_metadata=filter_metadata)

    def construct_context(self, query: str, top_k: int = 5) -> str:
        """Build formatted LLM prompt context from top retrieved chunks."""
        matches = self.search_skills(query, top_k=top_k)
        if not matches:
            return ""

        context_blocks: List[str] = []
        for i, match in enumerate(matches, 1):
            block = (
                f"[Document {i} | Source: {match.source_file} | Section: {match.section} | Similarity: {match.score:.3f}]\n"
                f"{match.chunk.text}"
            )
            context_blocks.append(block)

        return "\n\n---\n\n".join(context_blocks)

    def extract_contextual_skills(self, query_or_text: str, top_k: int = 5) -> Dict[str, Any]:
        """
        Perform RAG-assisted contextual skill extraction:
        1. Retrieve top-k relevant knowledge chunks.
        2. Extract skills mentioned in query or retrieved context.
        3. Normalize skills against taxonomy.
        4. Return structured skills with source references and evidence.
        """
        retrieved_chunks = self.search_skills(query_or_text, top_k=top_k)
        combined_text = query_or_text + "\n" + "\n".join(r.chunk.text for r in retrieved_chunks)

        extracted_skills: List[Dict[str, Any]] = []
        seen_canonical: Set[str] = set()

        for entry in self.taxonomy.all_entries():
            # Check canonical name or aliases in source text
            matched_alias = None
            if match_skill_in_text(entry.canonical_name, combined_text):
                matched_alias = entry.canonical_name
            else:
                for alias in entry.aliases:
                    if match_skill_in_text(alias, combined_text):
                        matched_alias = alias
                        break

            if matched_alias:
                canonical = entry.canonical_name
                if canonical.lower() in seen_canonical:
                    continue
                seen_canonical.add(canonical.lower())

                # Find supporting chunk evidence if available
                supporting_sources = [
                    {"file": r.source_file, "section": r.section}
                    for r in retrieved_chunks
                    if re.search(r"\b" + re.escape(matched_alias) + r"\b", r.chunk.text, flags=re.IGNORECASE)
                ]

                extracted_skills.append({
                    "name": canonical,
                    "category": entry.category_code,
                    "skill_type": entry.skill_type,
                    "confidence": 0.95 if supporting_sources else 0.80,
                    "matched_as": matched_alias,
                    "supporting_sources": supporting_sources,
                })

        return {
            "query": query_or_text[:200],
            "retrieved_count": len(retrieved_chunks),
            "sources": list({r.source_file for r in retrieved_chunks}),
            "skills": extracted_skills,
        }

    def clear(self) -> None:
        self.store.clear()
        self._ingested_files.clear()

    @property
    def total_chunks(self) -> int:
        return self.store.count()


_rag_singleton: Optional[RAGService] = None


def get_rag_service(storage_backend: Optional[str] = None) -> RAGService:
    """Singleton getter for RAGService."""
    global _rag_singleton
    if _rag_singleton is None:
        _rag_singleton = RAGService(storage_backend=storage_backend)
    return _rag_singleton
