"""Job Description Analytics Router for RADIX / APEX."""

from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from ..models.contract import JDExtraction
from ..services.document_parser_service import parse_document_bytes
from ..services.jd_extraction_service import extract_jd_data
from ..utils.auth_middleware import get_current_candidate_id
from ..utils.validators import validate_uploaded_file

router = APIRouter(prefix="/api/v1/jd", tags=["JD Analytics"])


@router.post("/analyze", response_model=JDExtraction)
async def analyze_job_description(
    request: Request,
    file: Optional[UploadFile] = File(None),
    text: Optional[str] = Form(None),
    candidate_id: str = Depends(get_current_candidate_id),
) -> JDExtraction:
    """
    Analyze a job description submitted as a text document (PDF/DOCX/TXT)
    or as raw text (Form field or JSON body).
    Returns structured analytics including mandatory vs preferred skills.
    """
    content_type = request.headers.get("content-type", "").lower()
    raw_text = ""
    warnings = []

    # Check for JSON request body
    if "application/json" in content_type:
        try:
            body = await request.json()
            if isinstance(body, dict):
                raw_text = body.get("text") or body.get("jd_text") or ""
            elif isinstance(body, str):
                raw_text = body
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid JSON request payload: {exc}",
            ) from exc

    # Check for file upload
    elif file is not None and file.filename:
        await validate_uploaded_file(file)
        contents = await file.read()
        try:
            parsed = parse_document_bytes(file.filename, contents)
            raw_text = parsed.text
            warnings = parsed.warnings
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(exc),
            ) from exc

    # Check for form text
    elif text and text.strip():
        raw_text = text.strip()

    if not raw_text or not raw_text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A non-empty 'file' upload or 'text' payload must be provided.",
        )

    return await extract_jd_data(raw_text, warnings=warnings)


@router.post("/upload", response_model=JDExtraction)
async def upload_job_description(
    request: Request,
    file: Optional[UploadFile] = File(None),
    text: Optional[str] = Form(None),
    candidate_id: str = Depends(get_current_candidate_id),
) -> JDExtraction:
    """Backward-compatible legacy upload route."""
    return await analyze_job_description(
        request=request,
        file=file,
        text=text,
        candidate_id=candidate_id,
    )
