"""
Job Description Analytics Router.
Handles file uploads (PDF/DOCX/TXT), parses text, and returns structured JDExtraction JSON.
"""

from fastapi import APIRouter, Depends, File, UploadFile
from ..models.contract import JDExtraction
from ..services.file_parser_service import parse_file_to_text
from ..services.jd_extraction_service import extract_jd_data
from ..utils.auth_middleware import get_current_candidate_id
from ..utils.validators import validate_uploaded_file

router = APIRouter(prefix="/jd", tags=["JD Analytics"])


@router.post("/upload", response_model=JDExtraction)
async def upload_job_description(
    file: UploadFile = File(...),
    candidate_id: str = Depends(get_current_candidate_id)
) -> JDExtraction:
    """
    Accepts uploaded JD document, parses text content, runs skill extraction,
    and returns validated JDExtraction contract model.
    """
    await validate_uploaded_file(file)
    contents = await file.read()
    raw_text = parse_file_to_text(file.filename or "job_description.txt", contents)
    
    extraction_result = await extract_jd_data(raw_text)
    return extraction_result
