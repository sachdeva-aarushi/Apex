"""
Resume Parser Router.
Accepts resume upload (PDF/DOCX/TXT), parses text, and returns ResumeExtraction JSON.
"""

from fastapi import APIRouter, Depends, File, UploadFile
from ..models.contract import ResumeExtraction
from ..services.file_parser_service import parse_file_to_text
from ..services.resume_extraction_service import extract_resume_data
from ..utils.auth_middleware import get_current_candidate_id
from ..utils.validators import validate_uploaded_file

router = APIRouter(prefix="/resume", tags=["Resume Parser"])


@router.post("/upload", response_model=ResumeExtraction)
async def upload_resume(
    file: UploadFile = File(...),
    candidate_id: str = Depends(get_current_candidate_id)
) -> ResumeExtraction:
    """
    Upload and parse candidate resume to extract contact information, skills, and experience.
    """
    await validate_uploaded_file(file)
    contents = await file.read()
    raw_text = parse_file_to_text(file.filename or "resume.pdf", contents)

    parsed_resume = await extract_resume_data(raw_text)
    return parsed_resume
