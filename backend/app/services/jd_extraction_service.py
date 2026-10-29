"""
Job Description Analytics extraction service for RADIX / APEX.
Extracts title, company, requirements, responsibilities, qualifications,
and distinguishes between mandatory and preferred skills.
Validates all outputs against the JDExtraction Pydantic schema.
"""

from __future__ import annotations

import os
import re
from typing import Any, Dict, List, Optional, Set, Tuple

from ..models.contract import JDExtraction, Skill
import logging
from .llm_gateway import call_llm
from .llm_provider import get_llm_provider
logger = logging.getLogger(__name__)
from .resume_extractor import match_skill_in_text
from .taxonomy_service import get_taxonomy_service


class JDExtractor:
    """Grounded extractor for job descriptions with section and requirement distinction."""

    SENIORITY_KEYWORDS = [
        ("Principal", [r"\bprincipal\b"]),
        ("Staff", [r"\bstaff\b"]),
        ("Lead", [r"\blead\b", r"\btech lead\b"]),
        ("Senior", [r"\bsenior\b", r"\bsr\.?\b", r"\biii\b", r"\biv\b"]),
        ("Mid-Level", [r"\bii\b", r"\bmid-level\b", r"\bintermediate\b"]),
        ("Associate", [r"\bassociate\b", r"\bjr\.?\b", r"\bjunior\b", r"\bi\b"]),
        ("Intern", [r"\bintern\b", r"\binternship\b"]),
    ]

    def __init__(self) -> None:
        self.taxonomy = get_taxonomy_service()

    def extract(self, text: str) -> JDExtraction:
        raw_text = (text or "").strip()
        if not raw_text:
            return JDExtraction(
                job_title="Unknown Position",
                company_name=None,
                experience_years_required=None,
                skills=[],
                culture_hints=[],
                raw_summary=None,
                warnings=["Empty or whitespace-only job description provided."],
            )

        title, company = self._extract_title_and_company(raw_text)
        sections = self._segment_sections(raw_text)

        role_desc = sections.get("About the Role") or sections.get("Overview") or sections.get("Summary")
        responsibilities = self._extract_bullet_items(sections.get("Responsibilities", ""))
        required_qual_text = sections.get("Required Qualifications") or sections.get("Requirements") or ""
        preferred_qual_text = sections.get("Preferred Qualifications") or ""

        # Experience & Education requirements
        exp_years, exp_requirements = self._extract_experience_reqs(raw_text, required_qual_text)
        edu_requirements = self._extract_education_reqs(raw_text, required_qual_text)
        all_qualifications = self._extract_bullet_items(required_qual_text) + self._extract_bullet_items(preferred_qual_text)

        # Seniority level
        seniority = self._infer_seniority(title, exp_years, raw_text)

        # Extract skills with mandatory vs preferred distinction
        required_skills, preferred_skills, all_skills = self._extract_skills_with_priority(
            raw_text, required_qual_text, preferred_qual_text, sections.get("Responsibilities", "")
        )

        # Classify skill names
        all_skill_names = [s.name for s in all_skills]
        classified = self.taxonomy.classify_skills(all_skill_names)
        soft_skills = classified["soft_skills"]

        # Culture hints
        culture_hints = self._extract_culture_hints(raw_text)

        evidence = {
            "title_line": title,
            "company_line": company,
            "has_explicit_preferred_section": bool(preferred_qual_text),
            "required_skill_count": len(required_skills),
            "preferred_skill_count": len(preferred_skills),
        }

        return JDExtraction(
            job_title=title,
            company_name=company,
            experience_years_required=exp_years,
            skills=all_skills,
            culture_hints=culture_hints,
            raw_summary=role_desc or raw_text[:400],
            role_description=role_desc,
            required_skills=required_skills,
            preferred_skills=preferred_skills,
            programming_languages=classified["programming_languages"],
            frameworks_and_libraries=classified["frameworks_and_libraries"],
            tools_and_platforms=classified["tools_and_platforms"],
            experience_requirements=exp_requirements,
            education_requirements=edu_requirements,
            qualifications=all_qualifications if all_qualifications else (exp_requirements + edu_requirements),
            responsibilities=responsibilities,
            soft_skills=soft_skills,
            seniority_level=seniority,
            normalized_skills=all_skill_names,
            evidence=evidence,
            warnings=[],
        )

    def _extract_title_and_company(self, text: str) -> Tuple[str, Optional[str]]:
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        title = "Software Engineer"
        company = None

        for line in lines[:8]:
            title_match = re.match(r"(?:Job\s+Title|Role|Position)\s*:\s*(.+)", line, flags=re.I)
            if title_match:
                title = title_match.group(1).strip()
            comp_match = re.match(r"(?:Company|Organization|Employer)\s*:\s*(.+)", line, flags=re.I)
            if comp_match:
                company = comp_match.group(1).strip()

        if title == "Software Engineer" and lines:
            # First line might be the title
            first_line = lines[0]
            if len(first_line.split()) <= 8 and not first_line.endswith("."):
                title = first_line

        if not company:
            # Check company patterns in text e.g. "at Google LLC", "Join Microsoft Azure"
            comp_search = re.search(r"\b(?:at|join|with)\s+([A-Z][A-Za-z0-9&.\- ]+?(?:LLC|Corporation|Inc|Technologies|Google|Microsoft|Oracle|Amazon|Meta|Apple))\b", text)
            if comp_search:
                company = comp_search.group(1).strip()

        return title, company

    def _segment_sections(self, text: str) -> Dict[str, str]:
        headers = [
            ("Required Qualifications", [r"^required qualifications", r"^minimum qualifications", r"^requirements", r"^must have"]),
            ("Preferred Qualifications", [r"^preferred qualifications", r"^nice to have", r"^bonus qualifications", r"^preferred"]),
            ("Responsibilities", [r"^key responsibilities", r"^responsibilities", r"^what you'll do", r"^duties"]),
            ("About the Role", [r"^about the role", r"^about the job", r"^about us", r"^overview"]),
            ("Qualifications", [r"^qualifications", r"^what we're looking for"]),
        ]

        sections: Dict[str, List[str]] = {}
        current_section = "Overview"
        sections[current_section] = []

        for line in text.splitlines():
            stripped = line.strip()
            if not stripped:
                continue

            matched_sec = None
            for sec_name, patterns in headers:
                for pat in patterns:
                    clean_header = stripped.lower().rstrip(":")
                    if re.match(pat, clean_header):
                        matched_sec = sec_name
                        break
                if matched_sec:
                    break

            if matched_sec:
                current_section = matched_sec
                if current_section not in sections:
                    sections[current_section] = []
            else:
                sections[current_section].append(stripped)

        return {k: "\n".join(v) for k, v in sections.items() if v}

    def _extract_bullet_items(self, text: str) -> List[str]:
        if not text:
            return []
        items = []
        for line in text.splitlines():
            clean = line.strip()
            if clean.startswith(("-", "*", "•", "–")) or re.match(r"^\d+\.", clean):
                item = re.sub(r"^[-*•–\d.]+\s*", "", clean).strip()
                if item:
                    items.append(item)
            elif len(clean) > 20 and not clean.endswith(":"):
                items.append(clean)
        return items

    def _extract_experience_reqs(self, full_text: str, qual_text: str) -> Tuple[Optional[float], List[str]]:
        search_scope = qual_text if qual_text else full_text
        years = None
        reqs = []

        for line in search_scope.splitlines():
            m = re.search(r"(\d+(?:\.\d+)?)\+?\s*years?(?:\s+of)?(?:\s+practical|\s+relevant|\s+work)?(?:\s+experience|\s+in|\s+[a-zA-Z]+)?", line, flags=re.I)
            if not m:
                m = re.search(r"(\d+(?:\.\d+)?)\+?\s*years?", line, flags=re.I)
            if m:
                if years is None:
                    try:
                        years = float(m.group(1))
                    except ValueError:
                        pass
                reqs.append(line.strip().lstrip("-*• "))

        return years, reqs

    def _extract_education_reqs(self, full_text: str, qual_text: str) -> List[str]:
        search_scope = qual_text if qual_text else full_text
        edu_reqs = []
        edu_patterns = [
            r"\b(?:Bachelor'?s?|Master'?s?|PhD|Doctorate|BS|MS|B\.Tech|M\.Tech)\b",
            r"\b(?:Computer Science|Statistics|Mathematics|Information Systems|Data Science|STEM)\b",
        ]
        for line in search_scope.splitlines():
            if any(re.search(p, line, flags=re.I) for p in edu_patterns):
                edu_reqs.append(line.strip().lstrip("-*• "))
        return edu_reqs

    def _infer_seniority(self, title: str, exp_years: Optional[float], text: str) -> str:
        combined = title + " " + (text[:200] or "")
        for level, patterns in self.SENIORITY_KEYWORDS:
            for pat in patterns:
                if re.search(pat, combined, flags=re.I):
                    return level

        if exp_years is not None:
            if exp_years >= 5:
                return "Senior"
            elif exp_years >= 2:
                return "Mid-Level"
            else:
                return "Entry-Level"

        return "Mid-Level"

    def _extract_skills_with_priority(
        self,
        full_text: str,
        required_text: str,
        preferred_text: str,
        resp_text: str,
    ) -> Tuple[List[Skill], List[Skill], List[Skill]]:
        """
        Distinguish strictly between required and preferred skills.
        Never classify as mandatory unless the source supports it.
        """
        required_skills_map: Dict[str, Skill] = {}
        preferred_skills_map: Dict[str, Skill] = {}

        has_explicit_preferred_section = bool(preferred_text.strip())

        for entry in self.taxonomy.all_entries():
            # Check occurrence
            in_full = self._is_skill_in_text(entry, full_text)
            if not in_full:
                continue

            in_required = self._is_skill_in_text(entry, required_text) if required_text else False
            in_preferred = self._is_skill_in_text(entry, preferred_text) if preferred_text else False
            in_resp = self._is_skill_in_text(entry, resp_text) if resp_text else False

            canon = entry.canonical_name

            if in_preferred:
                preferred_skills_map[canon] = Skill(
                    name=canon,
                    category=entry.category_code,
                    confidence=0.95,
                    level=6,
                    is_required=False,
                )
            elif in_required:
                required_skills_map[canon] = Skill(
                    name=canon,
                    category=entry.category_code,
                    confidence=0.95,
                    level=8,
                    is_required=True,
                )
            else:
                # Mentioned outside explicit sections (e.g. Responsibilities or Overview)
                # If there is an explicit Preferred section and it wasn't there, or if in Responsibilities:
                # We classify as required if in Responsibilities or default to required when no preferred section exists
                is_req = not has_explicit_preferred_section or in_resp
                skill_obj = Skill(
                    name=canon,
                    category=entry.category_code,
                    confidence=0.85,
                    level=7,
                    is_required=is_req,
                )
                if is_req:
                    required_skills_map[canon] = skill_obj
                else:
                    preferred_skills_map[canon] = skill_obj

        required_list = list(required_skills_map.values())
        preferred_list = list(preferred_skills_map.values())

        # Combined unique skills
        all_skills = list({s.name: s for s in (required_list + preferred_list)}.values())
        return required_list, preferred_list, all_skills

    def _is_skill_in_text(self, entry: Any, text: str) -> bool:
        if not text:
            return False
        if match_skill_in_text(entry.canonical_name, text):
            return True
        for alias in entry.aliases:
            if match_skill_in_text(alias, text):
                return True
        return False

    def _extract_culture_hints(self, text: str) -> List[str]:
        signals = []
        culture_map = {
            "fast-paced": "Fast-paced agile environment",
            "burnout resilience": "Resilience in high-velocity sprint cadences",
            "collaborat": "High cross-functional collaboration and teamwork",
            "ownership": "Autonomous technical ownership",
            "innovation": "Continuous innovation and bleeding-edge exploration",
            "hybrid": "Flexible hybrid work structure",
            "remote": "Remote-first distributed culture",
        }
        lower = text.lower()
        for kw, signal in culture_map.items():
            if kw in lower and signal not in signals:
                signals.append(signal)
        return signals if signals else ["Collaborative ownership", "Technical excellence"]


def extract_jd_data_sync(raw_text: str, warnings: Optional[List[str]] = None, use_llm: bool = False) -> JDExtraction:
    """Synchronous deterministic extraction of job description analytics."""
    text = (raw_text or "").strip()
    extractor = JDExtractor()
    extraction = extractor.extract(text)
    if warnings:
        extraction.warnings.extend(warnings)
    return extraction


async def extract_jd_data(raw_text: str, warnings: Optional[List[str]] = None, use_llm: bool = True) -> JDExtraction:
    """
    Parse a job description into structured analytics using LLM Gateway.
    1. Extracts real title, company, requirements, qualifications, and skills.
    2. Distinguishes required vs preferred skills based strictly on source text.
    3. Normalizes all extracted skills to the 12 APEX categories.
    """
    text = (raw_text or "").strip()
    if not text:
        return JDExtraction(
            job_title="Unknown Position",
            company_name=None,
            experience_years_required=None,
            skills=[],
            culture_hints=[],
            raw_summary=None,
            warnings=["Empty or whitespace-only job description provided."],
        )

    base_extraction = extract_jd_data_sync(text, warnings=warnings)
    if not use_llm:
        return base_extraction

    system_prompt = """You are APEX JD Analytics Engine, an expert technical recruiter and talent evaluator.
Your mission is to parse the raw Job Description text into a complete, structured JSON specification.
Extract the true job title, hiring organization/company, seniority, required experience years, and categorized skills.

Skill categories must be mapped strictly to the 12 APEX categories:
frontend, backend, cloud_devops, database, ml_ai, data_engineering, system_design, security, testing_qa, algorithms, leadership, product_thinking.

Output strictly valid JSON with no conversational text.
"""

    user_prompt = f"""Analyze this Job Description and extract all entities into JSON:
{{
  "job_title": "Accurate job title from the text",
  "company_name": "Company or organization name (or null if not found)",
  "seniority_level": "Entry | Mid-Level | Senior | Staff | Principal | Lead | Intern",
  "experience_years_required": 3.0,
  "role_description": "2-4 sentence executive summary of the role",
  "responsibilities": ["Key responsibility 1", "Key responsibility 2"],
  "qualifications": ["Key qualification 1", "Key qualification 2"],
  "culture_hints": ["e.g. Fast-paced, Cross-functional collaboration, High autonomy"],
  "required_skills": [
    {{"name": "Skill name", "category": "one of the 12 categories", "confidence": 0.95, "level": 8}}
  ],
  "preferred_skills": [
    {{"name": "Skill name", "category": "one of the 12 categories", "confidence": 0.85, "level": 6}}
  ]
}}

JOB DESCRIPTION:
---
{text[:9000]}
---

Return ONLY the JSON object:
"""

    try:
        llm_data = await call_llm(system_prompt=system_prompt, user_prompt=user_prompt, temperature=0.1)

        job_title = llm_data.get("job_title") or base_extraction.job_title
        company_name = llm_data.get("company_name") or base_extraction.company_name
        seniority_level = llm_data.get("seniority_level") or base_extraction.seniority_level
        role_description = llm_data.get("role_description") or base_extraction.role_description or text[:400]

        exp_years = llm_data.get("experience_years_required")
        if exp_years is not None:
            try:
                exp_years = float(exp_years)
            except (ValueError, TypeError):
                exp_years = base_extraction.experience_years_required
        else:
            exp_years = base_extraction.experience_years_required

        required_skills: List[Skill] = []
        for s in (llm_data.get("required_skills") or []):
            if isinstance(s, dict) and s.get("name"):
                required_skills.append(
                    Skill(
                        name=str(s["name"]).strip(),
                        category=str(s.get("category", "backend")).strip().lower(),
                        confidence=float(s.get("confidence", 0.95)),
                        level=int(s.get("level", 7)),
                        is_required=True,
                    )
                )

        preferred_skills: List[Skill] = []
        for s in (llm_data.get("preferred_skills") or []):
            if isinstance(s, dict) and s.get("name"):
                preferred_skills.append(
                    Skill(
                        name=str(s["name"]).strip(),
                        category=str(s.get("category", "backend")).strip().lower(),
                        confidence=float(s.get("confidence", 0.85)),
                        level=int(s.get("level", 6)),
                        is_required=False,
                    )
                )

        if required_skills or preferred_skills:
            all_skills = list({s.name.lower(): s for s in (required_skills + preferred_skills)}.values())
        else:
            required_skills = base_extraction.required_skills
            preferred_skills = base_extraction.preferred_skills
            all_skills = base_extraction.skills

        responsibilities = llm_data.get("responsibilities") or base_extraction.responsibilities
        qualifications = llm_data.get("qualifications") or base_extraction.qualifications
        culture_hints = llm_data.get("culture_hints") or base_extraction.culture_hints

        taxonomy = get_taxonomy_service()
        all_skill_names = [s.name for s in all_skills]
        classified = taxonomy.classify_skills(all_skill_names)

        return JDExtraction(
            job_title=job_title,
            company_name=company_name,
            experience_years_required=exp_years,
            skills=all_skills,
            culture_hints=culture_hints,
            raw_summary=role_description,
            role_description=role_description,
            required_skills=required_skills,
            preferred_skills=preferred_skills,
            programming_languages=classified["programming_languages"],
            frameworks_and_libraries=classified["frameworks_and_libraries"],
            tools_and_platforms=classified["tools_and_platforms"],
            experience_requirements=base_extraction.experience_requirements,
            education_requirements=base_extraction.education_requirements,
            qualifications=qualifications,
            responsibilities=responsibilities,
            soft_skills=classified["soft_skills"],
            seniority_level=seniority_level,
            normalized_skills=all_skill_names,
            evidence={
                "source": "llm_enhanced",
                "required_skill_count": len(required_skills),
                "preferred_skill_count": len(preferred_skills),
            },
            warnings=warnings or [],
        )

    except Exception as e:
        logger.warning(f"LLM JD extraction failed, using deterministic baseline: {e}")
        return base_extraction
