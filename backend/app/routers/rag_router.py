"""RAG Operations Router for RADIX / APEX."""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, Field

from ..services.rag_service import get_rag_service

router = APIRouter(prefix="/api/v1/rag", tags=["RAG Services"])


class SearchRequest(BaseModel):
    query: str = Field(..., description="Query for semantic search")
    top_k: int = Field(default=5, ge=1, le=20, description="Number of results to retrieve")
    filter_metadata: Optional[Dict[str, Any]] = Field(default=None, description="Optional metadata filter")


class IngestTextRequest(BaseModel):
    text: str = Field(..., description="Document text content")
    source_file: str = Field(..., description="Document source filename")
    doc_id: Optional[str] = Field(default=None, description="Unique document ID")
    metadata: Optional[Dict[str, Any]] = Field(default=None, description="Metadata dictionary")


class IngestDirectoryRequest(BaseModel):
    directory_path: str = Field(default="data/jd_samples", description="Path to directory containing documents")


@router.post("/search")
async def search_rag(payload: SearchRequest) -> Dict[str, Any]:
    """Execute semantic retrieval for skills or requirements."""
    rag = get_rag_service()
    results = rag.search(payload.query, top_k=payload.top_k, filter_metadata=payload.filter_metadata)
    return {
        "query": payload.query,
        "count": len(results),
        "results": [r.to_dict() for r in results],
    }


@router.post("/extract-skills")
async def extract_skills_with_rag(payload: SearchRequest) -> Dict[str, Any]:
    """Retrieve relevant context and extract normalized skills with source attribution."""
    rag = get_rag_service()
    return rag.extract_contextual_skills(payload.query, top_k=payload.top_k)


@router.post("/ingest/text")
async def ingest_text(payload: IngestTextRequest) -> Dict[str, Any]:
    """Ingest raw text into RAG vector index."""
    rag = get_rag_service()
    chunks = rag.ingest_text(
        text=payload.text,
        source_file=payload.source_file,
        doc_id=payload.doc_id,
        metadata=payload.metadata,
    )
    return {
        "source_file": payload.source_file,
        "chunks_indexed": len(chunks),
        "total_chunks": rag.total_chunks,
    }


@router.post("/ingest/directory")
async def ingest_directory(payload: IngestDirectoryRequest) -> Dict[str, Any]:
    """Ingest all sample files from a directory into local vector index."""
    rag = get_rag_service()
    try:
        report = rag.ingest_directory(payload.directory_path)
    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    return {
        "directory": payload.directory_path,
        "files_indexed": len(report),
        "details": report,
        "total_chunks": rag.total_chunks,
    }


@router.get("/stats")
async def rag_stats() -> Dict[str, Any]:
    """Return RAG index health and statistics."""
    rag = get_rag_service()
    return {
        "status": "ready",
        "total_chunks": rag.total_chunks,
        "embedding_dim": rag.embedding_service.dimension,
        "model_name": rag.embedding_service.model_name,
    }

