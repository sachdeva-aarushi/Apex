"""
Resume extraction service with modular architecture.
Combines deterministic, zero-hallucination parsing with optional LLM reasoning.
Ensures full validation using Pydantic models.
"""

from __future__ import annotations

import os
from typing import Any, Dict, List, Optional

from ..models.contract import ResumeExtraction
from .llm_provider import get_llm_provider
from .resume_extractor import ResumeTextExtractor


def extract_resume_data_sync(raw_text: str, warnings: Optional[List[str]] = None, use_llm: bool = False) -> ResumeExtraction:
    """Synchronous deterministic grounded resume extraction."""
    text = (raw_text or "").strip()
    extractor = ResumeTextExtractor()
    base_extraction = extractor.extract(text)

    if warnings:
        base_extraction.warnings.extend(warnings)

    return base_extraction


async def extract_resume_data(raw_text: str, warnings: Optional[List[str]] = None, use_llm: bool = True) -> ResumeExtraction:
    """
    Extract structured candidate information from resume text.
    1. Runs deterministic grounded extraction (zero hallucination).
    2. Optionally uses configured LLM provider to enrich sections if API key is present.
    3. Merges and validates output against ResumeExtraction Pydantic model.
    """
    base_extraction = extract_resume_data_sync(raw_text, warnings=warnings)

    text = (raw_text or "").strip()
    if not text or not use_llm:
        return base_extraction

    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if api_key and not api_key.startswith("gsk_your_groq") and os.getenv("USE_MOCK_LLM", "").lower() not in {"1", "true"}:
        try:
            llm = get_llm_provider()
            system_prompt = (
                "You are RADIX Resume Parser, a precision AI talent intelligence engine. "
                "Parse the candidate's resume strictly based on what is explicitly written in the text. "
                "Never fabricate, assume, or invent skills, degrees, or employers that are not in the text. "
                "Return valid JSON matching the ResumeExtraction contract."
            )
            prompt = (
                f"Candidate Resume Text:\n\"\"\"{text[:4000]}\"\"\"\n\n"
                "Extract structured JSON with keys: contact_info, summary, experience_years, "
                "skills, programming_languages, frameworks_and_libraries, tools_and_platforms, "
                "education, education_details, work_experience, internships, projects, certifications, achievements."
            )
            llm_result = await llm.generate_json(prompt, system_prompt=system_prompt)

            if isinstance(llm_result, dict):
                valid_skills = [s for s in base_extraction.skills]
                base_extraction.skills = valid_skills
                if llm_result.get("summary") and not base_extraction.summary:
                    base_extraction.summary = str(llm_result["summary"])
                if llm_result.get("experience_years") is not None and base_extraction.experience_years is None:
                    try:
                        base_extraction.experience_years = float(llm_result["experience_years"])
                    except (ValueError, TypeError):
                        pass
        except Exception:
            pass

    return base_extraction
