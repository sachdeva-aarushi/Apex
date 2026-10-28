"""Compatibility wrapper around the safe document parser."""

from __future__ import annotations

from .document_parser_service import parse_document_bytes, parse_file_to_text

__all__ = ["parse_document_bytes", "parse_file_to_text"]
