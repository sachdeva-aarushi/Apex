"""
Unit tests for Document Parser Service (PDF, DOCX, TXT, and edge cases).
"""

import io
import pytest
from app.services.document_parser_service import (
    MAX_DOCUMENT_SIZE_BYTES,
    get_active_pdf_backend,
    parse_document_bytes,
    parse_file_to_text,
)
import app.services.document_parser_service as dps


def test_parse_valid_pdf(sample_pdf_bytes: bytes):
    parsed = parse_document_bytes("resume.pdf", sample_pdf_bytes)
    assert not parsed.is_empty
    assert parsed.file_type == ".pdf"
    assert "Alex Rivera" in parsed.text
    assert "alex.rivera@example.com" in parsed.text
    assert "Kubernetes" in parsed.text
    assert not parsed.ocr_likely
    assert len(parsed.warnings) == 0


def test_parse_pdf_via_pypdf_fallback(sample_pdf_bytes: bytes, monkeypatch):
    """Verify that when fitz is unavailable, pypdf seamlessly parses the PDF."""
    monkeypatch.setattr(dps, "fitz", None)
    assert dps.get_active_pdf_backend() == "pypdf"

    parsed = parse_document_bytes("resume_fallback.pdf", sample_pdf_bytes)
    assert not parsed.is_empty
    assert parsed.file_type == ".pdf"
    assert "Alex Rivera" in parsed.text
    assert "Kubernetes" in parsed.text


def test_no_pdf_parser_available_error(sample_pdf_bytes: bytes, monkeypatch):
    """Verify that if neither fitz nor pypdf is available, a clear error is raised."""
    monkeypatch.setattr(dps, "fitz", None)
    monkeypatch.setattr(dps, "PdfReader", None)
    assert dps.get_active_pdf_backend() == "none"

    with pytest.raises(ValueError, match="No PDF parser is available in the current environment"):
        parse_document_bytes("resume_fail.pdf", sample_pdf_bytes)


def test_parse_file_to_text_pdf(sample_pdf_bytes: bytes):
    text = parse_file_to_text("resume.pdf", sample_pdf_bytes)
    assert "Alex Rivera" in text
    assert "Kubernetes" in text


def test_parse_valid_docx(sample_docx_bytes: bytes):
    parsed = parse_document_bytes("resume.docx", sample_docx_bytes)
    assert not parsed.is_empty
    assert parsed.file_type == ".docx"
    assert "Maya Chen" in parsed.text
    assert "maya.chen@example.com" in parsed.text
    assert "PyTorch" in parsed.text


def test_parse_txt():
    txt_content = b"Job Title: Data Analyst\nCompany: Microsoft\nRequirements: SQL, Power BI"
    parsed = parse_document_bytes("job.txt", txt_content)
    assert not parsed.is_empty
    assert "Microsoft" in parsed.text
    assert "Power BI" in parsed.text


def test_empty_file_rejected():
    with pytest.raises(ValueError, match="Empty file upload"):
        parse_document_bytes("empty.pdf", b"")


def test_missing_filename_rejected():
    with pytest.raises(ValueError, match="valid filename"):
        parse_document_bytes("", b"some content")


def test_unsupported_file_extension():
    with pytest.raises(ValueError, match="Unsupported file type"):
        parse_document_bytes("malicious.exe", b"binary content")


def test_oversized_file_rejected():
    oversized = b"a" * (MAX_DOCUMENT_SIZE_BYTES + 1024)
    with pytest.raises(ValueError, match="exceeds maximum allowed size"):
        parse_document_bytes("large.txt", oversized)


def test_malformed_pdf_rejected():
    corrupted_pdf = b"NOT_A_REAL_PDF_HEADER_123456"
    with pytest.raises(ValueError, match="Malformed PDF"):
        parse_document_bytes("corrupted.pdf", corrupted_pdf)


def test_malformed_docx_rejected():
    corrupted_docx = b"PK\x03\x04randomcorruptedzipfilecontent"
    with pytest.raises(ValueError, match="Malformed DOCX"):
        parse_document_bytes("corrupted.docx", corrupted_docx)


def test_scanned_pdf_detection_emits_warning():
    """PDF with near-zero text should be flagged as likely scanned with OCR warning."""
    import pymupdf as fitz
    doc = fitz.open()
    doc.new_page()  # Blank page without text
    scanned_bytes = doc.write()
    doc.close()

    # Even with minimal non-empty bytes
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 72), "Hi")  # < 40 chars
    low_text_bytes = doc.write()
    doc.close()

    parsed = parse_document_bytes("scanned_doc.pdf", low_text_bytes)
    assert parsed.ocr_likely is True
    assert any("OCR may be required" in w for w in parsed.warnings)
