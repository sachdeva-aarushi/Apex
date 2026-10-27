"""
File parser service for extracting raw text from PDF, DOCX, and text documents.
Supports PyMuPDF (fitz) and python-docx.
"""

import io
from typing import BinaryIO
import docx
import fitz  # PyMuPDF
from ..utils.text_cleaning import clean_text_corpus


def extract_text_from_pdf(stream: BinaryIO) -> str:
    """Extract full text from a PDF stream using PyMuPDF."""
    doc = fitz.open(stream=stream.read(), filetype="pdf")
    pages = []
    for page in doc:
        pages.append(page.get_text())
    doc.close()
    return "\n".join(pages)


def extract_text_from_docx(stream: BinaryIO) -> str:
    """Extract paragraphs and table text from a DOCX stream."""
    doc = docx.Document(stream)
    text_pieces = []
    for para in doc.paragraphs:
        if para.text.strip():
            text_pieces.append(para.text)
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    text_pieces.append(cell.text)
    return "\n".join(text_pieces)


def parse_file_to_text(filename: str, file_bytes: bytes) -> str:
    """
    Dispatcher to extract and clean text based on file extension.
    """
    stream = io.BytesIO(file_bytes)
    lower_name = filename.lower()
    raw_text = ""

    if lower_name.endswith(".pdf"):
        raw_text = extract_text_from_pdf(stream)
    elif lower_name.endswith(".docx") or lower_name.endswith(".doc"):
        raw_text = extract_text_from_docx(stream)
    else:
        # Fallback to UTF-8 decoded text
        raw_text = file_bytes.decode("utf-8", errors="replace")

    return clean_text_corpus(raw_text)
