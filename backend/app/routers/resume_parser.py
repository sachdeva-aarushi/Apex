"""Resume Parser Router for RADIX / APEX."""

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from ..models.contract import ResumeExtraction
from ..services.document_parser_service import parse_document_bytes
from ..services.resume_extraction_service import extract_resume_data
from ..utils.auth_middleware import get_current_candidate_id
from ..utils.validators import validate_uploaded_file

router = APIRouter(prefix="/api/v1/resume", tags=["Resume Parser"])


@router.post("/parse", response_model=ResumeExtraction)
async def parse_resume(
    file: UploadFile = File(...),
    candidate_id: str = Depends(get_current_candidate_id),
) -> ResumeExtraction:
    """Upload and parse a resume from PDF/DOCX/TXT into structured JSON."""
    await validate_uploaded_file(file)
    contents = await file.read()
    try:
        parsed = parse_document_bytes(file.filename or "resume.pdf", contents)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    return await extract_resume_data(parsed.text, warnings=parsed.warnings)


@router.post("/upload", response_model=ResumeExtraction)
async def upload_resume(
    file: UploadFile = File(...),
    candidate_id: str = Depends(get_current_candidate_id),
) -> ResumeExtraction:
    """Backward-compatible legacy route."""
    return await parse_resume(file=file, candidate_id=candidate_id)
