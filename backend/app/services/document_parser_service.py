"""Document parsing helpers for PDF, DOCX, and text uploads."""

from __future__ import annotations

import io
import logging
import os
import re
import zipfile
from dataclasses import dataclass, field
from typing import List, Optional

import docx

logger = logging.getLogger(__name__)

try:
    import pymupdf as fitz  # type: ignore
except Exception as exc:  # pragma: no cover - runtime fallback for missing native dependency
    logger.warning("PyMuPDF (fitz) import failed: %s. Relying on pypdf fallback.", exc)
    fitz = None

try:
    from pypdf import PdfReader  # type: ignore
except Exception as exc:  # pragma: no cover
    logger.warning("pypdf import failed: %s.", exc)
    PdfReader = None

MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}


@dataclass
class ParsedDocument:
    filename: str
    file_type: str
    text: str
    is_empty: bool
    ocr_likely: bool = False
    warnings: List[str] = field(default_factory=list)


def get_active_pdf_backend() -> str:
    """Return the name of the active PDF parser library."""
    if fitz is not None:
        return "fitz"
    if PdfReader is not None:
        return "pypdf"
    return "none"


def _clean_text(raw_text: str) -> str:
    if raw_text is None:
        return ""
    text = raw_text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"\t+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n[ \t]+", "\n", text)
    return text.strip()


def _ensure_supported_type(filename: str, file_bytes: bytes) -> str:
    extension = os.path.splitext(filename or "")[1].lower()
    if not extension:
        raise ValueError("Unsupported file type: missing file extension.")
    if extension not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Unsupported file type: {extension}")

    if extension == ".pdf" and not file_bytes.startswith(b"%PDF-"):
        raise ValueError("Malformed PDF file.")
    if extension in {".docx", ".doc"}:
        try:
            with zipfile.ZipFile(io.BytesIO(file_bytes)) as archive:
                names = archive.namelist()
                if not any(name.endswith("document.xml") for name in names):
                    raise ValueError("Malformed DOCX file.")
        except zipfile.BadZipFile as exc:
            raise ValueError("Malformed DOCX file.") from exc

    return extension


def _extract_pdf_text(file_bytes: bytes) -> str:
    errors: List[str] = []

    # 1. Primary engine: PyMuPDF (fitz) - high-speed C-native extraction
    if fitz is not None:
        try:
            document = fitz.open(stream=file_bytes, filetype="pdf")
            try:
                pages: List[str] = []
                for page in document:
                    pages.append(page.get_text("text"))
                return "\n".join(pages)
            finally:
                document.close()
        except Exception as exc:
            errors.append(f"PyMuPDF: {exc}")

    # 2. Resilient fallback: pypdf - pure-Python zero-native-dependency reader
    if PdfReader is not None:
        try:
            reader = PdfReader(io.BytesIO(file_bytes))
            pages = []
            for page in reader.pages:
                text = page.extract_text() or ""
                pages.append(text)
            return "\n".join(pages)
        except Exception as exc:
            errors.append(f"pypdf: {exc}")

    if fitz is None and PdfReader is None:
        raise ValueError("No PDF parser is available in the current environment.")

    err_details = "; ".join(errors)
    raise ValueError(f"Unable to read PDF content: {err_details}" if err_details else "Unable to read PDF content.")


def _extract_docx_text(file_bytes: bytes) -> str:
    try:
        document = docx.Document(io.BytesIO(file_bytes))
    except Exception as exc:  # pragma: no cover - exercised by validation tests
        raise ValueError("Unable to read DOCX content.") from exc

    parts: List[str] = []
    for paragraph in document.paragraphs:
        text = paragraph.text.strip()
        if text:
            parts.append(text)
    for table in document.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                parts.append(row_text)
    return "\n".join(parts)


def _extract_txt_text(file_bytes: bytes) -> str:
    try:
        return file_bytes.decode("utf-8")
    except UnicodeDecodeError:
        return file_bytes.decode("latin-1", errors="replace")


def parse_document_bytes(filename: str, file_bytes: bytes, max_size_bytes: int = MAX_DOCUMENT_SIZE_BYTES) -> ParsedDocument:
    """Parse a PDF/DOCX/TXT document into a normalized text payload."""
    if not filename:
        raise ValueError("Uploaded file must have a valid filename.")
    if not file_bytes:
        raise ValueError("Empty file upload.")
    if len(file_bytes) > max_size_bytes:
        raise ValueError(f"File exceeds maximum allowed size of {max_size_bytes // (1024 * 1024)} MB.")

    extension = _ensure_supported_type(filename, file_bytes)

    if extension == ".pdf":
        raw_text = _extract_pdf_text(file_bytes)
    elif extension in {".docx", ".doc"}:
        raw_text = _extract_docx_text(file_bytes)
    else:
        raw_text = _extract_txt_text(file_bytes)

    normalized_text = _clean_text(raw_text)
    warnings: List[str] = []
    OCR_THRESHOLD = 40
    if not normalized_text:
        is_empty = True
        ocr_likely = False
    else:
        is_empty = False
        if extension == ".pdf" and len(re.sub(r"\s+", "", normalized_text)) < OCR_THRESHOLD:
            warnings.append("PDF contains little extractable text; OCR may be required.")
            ocr_likely = True
        else:
            ocr_likely = False

    return ParsedDocument(
        filename=filename,
        file_type=extension,
        text=normalized_text,
        is_empty=is_empty,
        ocr_likely=ocr_likely,
        warnings=warnings,
    )


def parse_file_to_text(filename: str, file_bytes: bytes, max_size_bytes: int = MAX_DOCUMENT_SIZE_BYTES) -> str:
    """Return normalized text extracted from a supported file."""
    parsed = parse_document_bytes(filename, file_bytes, max_size_bytes=max_size_bytes)
    return parsed.text
