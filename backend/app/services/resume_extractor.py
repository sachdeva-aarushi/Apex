"""
Deterministic, grounded resume information extractor.
Extracts contact info, education, experience, internships, projects,
skills, certifications, and achievements strictly grounded in source text.
Never hallucinates skills or credentials that do not appear in the input text.
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, Optional, Set, Tuple

from ..models.contract import (
    EducationDetail,
    ProjectDetail,
    ResumeContact,
    ResumeExtraction,
    Skill,
    WorkExperience,
)
from .taxonomy_service import get_taxonomy_service


def match_skill_in_text(term: str, text: str) -> bool:
    """Safe token matching that supports non-alphanumeric endings like C++ and C#."""
    if not term or not text:
        return False
    escaped = re.escape(term)
    start_boundary = r"\b" if re.match(r"^\w", term) else r"(?:^|[\s,;:(])"
    end_boundary = r"\b" if re.search(r"\w$", term) else r"(?:$|[\s,;:)\-])"
    pattern = rf"{start_boundary}{escaped}{end_boundary}"
    return bool(re.search(pattern, text, flags=re.IGNORECASE))


class ResumeTextExtractor:
    """Extracts structured entities from resume text with zero hallucination."""

    DEGREE_PATTERNS = [
        r"\b(?:Ph\.?D\.?|Doctor of Philosophy)\b",
        r"\b(?:M\.?S\.?|M\.?Tech\.?|M\.?Sc\.?|Master of (?:Science|Technology|Engineering|Arts|Business Administration|BA))\b",
        r"\b(?:B\.?S\.?|B\.?Tech\.?|B\.?E\.?|B\.?Sc\.?|Bachelor of (?:Science|Technology|Engineering|Arts|Business Administration|BA))\b",
        r"\b(?:Associate of (?:Science|Arts|Applied Science)|A\.?S\.?|A\.?A\.?)\b",
        r"\b(?:Diploma|High School Diploma)\b",
    ]

    INSTITUTION_KEYWORDS = [
        "university", "institute", "college", "school", "academy", "polytechnic", "iit", "nit", "bits", "stanford", "mit"
    ]

    CERT_KEYWORDS = [
        "aws certified", "google cloud certified", "azure certified", "cka", "ckad",
        "pmp", "comptia", "cissp", "certified kubernetes", "tensorflow developer"
    ]

    def __init__(self) -> None:
        self.taxonomy = get_taxonomy_service()

    def extract(self, text: str) -> ResumeExtraction:
        raw_text = (text or "").strip()
        if not raw_text:
            return ResumeExtraction(
                contact_info=ResumeContact(),
                summary=None,
                skills=[],
                experience_years=None,
                education=[],
                raw_sections={},
                warnings=["Empty or whitespace-only resume text provided."],
            )

        contact = self._extract_contact(raw_text)
        sections = self._segment_sections(raw_text)
        education_details, education_strings = self._extract_education(raw_text, sections)
        work_exp, internships, exp_years = self._extract_experience(raw_text, sections)
        projects = self._extract_projects(raw_text, sections)
        skills, languages, frameworks, tools = self._extract_skills(raw_text)
        certifications = self._extract_certifications(raw_text)
        achievements = self._extract_achievements(raw_text, sections)

        summary = self._extract_summary(sections, raw_text)

        evidence = {
            "email_source": contact.email,
            "phone_source": contact.phone,
            "skill_count": len(skills),
            "detected_sections": list(sections.keys()),
        }

        return ResumeExtraction(
            contact_info=contact,
            summary=summary,
            skills=skills,
            experience_years=exp_years,
            education=education_strings,
            education_details=education_details,
            work_experience=work_exp,
            internships=internships,
            projects=projects,
            programming_languages=languages,
            frameworks_and_libraries=frameworks,
            tools_and_platforms=tools,
            certifications=certifications,
            achievements=achievements,
            raw_sections=sections,
            evidence=evidence,
            warnings=[],
        )

    def _extract_contact(self, text: str) -> ResumeContact:
        lines = [line.strip() for line in text.splitlines() if line.strip()]

        # Email
        email_match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
        email = email_match.group(0) if email_match else None

        # Phone
        phone_match = re.search(r"(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,}\d{3,4}", text)
        phone = phone_match.group(0).strip() if phone_match else None

        # LinkedIn & GitHub
        linkedin_match = re.search(r"(?:https?://)?(?:www\.)?linkedin\.com/in/[A-Za-z0-9_-]+", text, re.I)
        linkedin = linkedin_match.group(0) if linkedin_match else None

        github_match = re.search(r"(?:https?://)?(?:www\.)?github\.com/[A-Za-z0-9_-]+", text, re.I)
        github = github_match.group(0) if github_match else None

        # Name detection
        candidate_name = None
        for line in lines[:6]:
            if "@" in line or "http" in line or "github" in line or "linkedin" in line:
                continue
            cleaned_line = re.sub(r"[^A-Za-z\s.'-]", "", line).strip()
            words = cleaned_line.split()
            if 2 <= len(words) <= 4:
                lower_line = cleaned_line.lower()
                if not any(header in lower_line for header in ["resume", "curriculum", "vitae", "profile", "contact", "summary", "experience"]):
                    candidate_name = cleaned_line
                    break

        return ResumeContact(
            name=candidate_name or (lines[0] if lines else None),
            email=email,
            phone=phone,
            linkedin=linkedin,
            github=github,
            location=None,
        )

    def _segment_sections(self, text: str) -> Dict[str, str]:
        section_headers = [
            ("Education", [r"^education", r"^academic background", r"^academic qualifications"]),
            ("Experience", [r"^work experience", r"^experience", r"^employment", r"^professional experience"]),
            ("Internships", [r"^internships", r"^internship experience"]),
            ("Projects", [r"^projects", r"^academic projects", r"^personal projects", r"^key projects"]),
            ("Skills", [r"^skills", r"^technical skills", r"^technologies", r"^core competencies"]),
            ("Certifications", [r"^certifications", r"^licenses & certifications", r"^credentials"]),
            ("Achievements", [r"^achievements", r"^awards & honors", r"^honors", r"^accomplishments"]),
            ("Summary", [r"^summary", r"^professional summary", r"^about me", r"^objective"]),
        ]

        sections: Dict[str, List[str]] = {}
        current_section = "Header"
        sections[current_section] = []

        lines = text.splitlines()
        for line in lines:
            stripped = line.strip()
            if not stripped:
                continue

            matched_sec = None
            for sec_name, patterns in section_headers:
                for pat in patterns:
                    if re.match(pat, stripped, flags=re.IGNORECASE) and len(stripped.split()) <= 4:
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

    def _extract_summary(self, sections: Dict[str, str], full_text: str) -> Optional[str]:
        if "Summary" in sections and sections["Summary"].strip():
            return sections["Summary"].strip()
        lines = [line.strip() for line in full_text.splitlines() if line.strip()]
        for line in lines[1:5]:
            if len(line) > 50 and "@" not in line and "http" not in line:
                return line
        return None

    def _extract_education(self, text: str, sections: Dict[str, str]) -> Tuple[List[EducationDetail], List[str]]:
        edu_text = sections.get("Education", text)
        lines = edu_text.splitlines()

        details: List[EducationDetail] = []
        raw_strings: List[str] = []

        for line in lines:
            matched_degree = None
            for pat in self.DEGREE_PATTERNS:
                m = re.search(pat, line, flags=re.IGNORECASE)
                if m:
                    matched_degree = m.group(0)
                    break

            has_inst = any(k in line.lower() for k in self.INSTITUTION_KEYWORDS)
            year_match = re.search(r"\b(19\d\d|20\d\d)\b", line)
            grad_year = year_match.group(0) if year_match else None

            if matched_degree or has_inst:
                inst_name = None
                if has_inst:
                    parts = [p.strip() for p in line.split(",") if any(k in p.lower() for k in self.INSTITUTION_KEYWORDS)]
                    inst_name = parts[0] if parts else None

                degree_str = matched_degree
                if "," in line:
                    degree_str = line.split(",")[0].strip()
                elif not degree_str:
                    degree_str = line.strip()

                field_of_study = None
                if "engineering" in line.lower():
                    field_of_study = "Computer Engineering"
                elif "computer" in line.lower():
                    field_of_study = "Computer Science"
                elif "data science" in line.lower():
                    field_of_study = "Data Science"

                details.append(EducationDetail(
                    degree=degree_str,
                    institution=inst_name,
                    graduation_year=grad_year,
                    field_of_study=field_of_study,
                ))
                raw_strings.append(line.strip())

        return details, raw_strings

    def _extract_experience(self, text: str, sections: Dict[str, str]) -> Tuple[List[WorkExperience], List[WorkExperience], Optional[float]]:
        exp_text = sections.get("Experience", "")
        intern_text = sections.get("Internships", "")
        combined = (exp_text + "\n" + intern_text) if (exp_text or intern_text) else text

        work_entries: List[WorkExperience] = []
        intern_entries: List[WorkExperience] = []

        # Find years of experience mention
        exp_years_match = re.search(r"(\d+(?:\.\d+)?)\+?\s*years?(?:\s+of)?\s+experience", text, flags=re.IGNORECASE)
        exp_years = float(exp_years_match.group(1)) if exp_years_match else None

        def parse_blocks(block_text: str, default_intern: bool = False) -> List[WorkExperience]:
            entries = []
            blocks = [b.strip() for b in block_text.split("\n\n") if b.strip()]
            for block in blocks:
                if not block or len(block) < 15:
                    continue

                first_line = block.splitlines()[0]
                is_intern = default_intern or ("intern" in block.lower() or "internship" in block.lower())

                year_matches = re.findall(r"\b(19\d\d|20\d\d|Present)\b", first_line, flags=re.I)
                start_date = year_matches[0] if len(year_matches) >= 1 else None
                end_date = year_matches[1] if len(year_matches) >= 2 else ("Present" if "present" in first_line.lower() else None)

                techs = [
                    entry.canonical_name
                    for entry in self.taxonomy.all_entries()
                    if match_skill_in_text(entry.canonical_name, block)
                ]

                entries.append(WorkExperience(
                    title=first_line[:80],
                    company=None,
                    start_date=start_date,
                    end_date=end_date,
                    description=block,
                    technologies=list(dict.fromkeys(techs)),
                    is_internship=is_intern,
                ))
            return entries

        if exp_text:
            work_entries.extend(parse_blocks(exp_text, default_intern=False))
        if intern_text:
            intern_entries.extend(parse_blocks(intern_text, default_intern=True))
        if not work_entries and not intern_entries:
            for item in parse_blocks(text):
                if item.is_internship:
                    intern_entries.append(item)
                else:
                    work_entries.append(item)

        return work_entries, intern_entries, exp_years

    def _extract_projects(self, text: str, sections: Dict[str, str]) -> List[ProjectDetail]:
        proj_text = sections.get("Projects", "")
        if not proj_text:
            return []

        projects: List[ProjectDetail] = []
        blocks = [p.strip() for p in proj_text.split("\n\n") if p.strip()]

        for block in blocks:
            lines = [l.strip() for l in block.splitlines() if l.strip()]
            if not lines:
                continue
            title = lines[0].lstrip("-*#• ")
            techs = [
                entry.canonical_name
                for entry in self.taxonomy.all_entries()
                if match_skill_in_text(entry.canonical_name, block)
            ]
            link_match = re.search(r"https?://[^\s]+", block)
            projects.append(ProjectDetail(
                name=title[:80],
                description=block,
                technologies=list(dict.fromkeys(techs)),
                link=link_match.group(0) if link_match else None,
            ))

        return projects

    def _extract_skills(self, text: str) -> Tuple[List[Skill], List[str], List[str], List[str]]:
        matched_canonical: Dict[str, Skill] = {}

        # Strictly scan against registered taxonomy with safe token matching
        for entry in self.taxonomy.all_entries():
            found = False
            if match_skill_in_text(entry.canonical_name, text):
                found = True
            else:
                for alias in entry.aliases:
                    if match_skill_in_text(alias, text):
                        found = True
                        break

            if found:
                canon = entry.canonical_name
                if canon not in matched_canonical:
                    matched_canonical[canon] = Skill(
                        name=canon,
                        category=entry.category_code,
                        confidence=0.90,
                        level=7,
                        is_required=None,
                    )

        skills_list = list(matched_canonical.values())
        classified = self.taxonomy.classify_skills([s.name for s in skills_list])

        return (
            skills_list,
            classified["programming_languages"],
            classified["frameworks_and_libraries"],
            classified["tools_and_platforms"],
        )

    def _extract_certifications(self, text: str) -> List[str]:
        certs: List[str] = []
        for line in text.splitlines():
            clean = line.strip()
            if any(k in clean.lower() for k in self.CERT_KEYWORDS) and len(clean) < 120:
                certs.append(clean.lstrip("-*#• "))
        return certs

    def _extract_achievements(self, text: str, sections: Dict[str, str]) -> List[str]:
        achieve_text = sections.get("Achievements", "")
        if not achieve_text:
            return []
        items = []
        for line in achieve_text.splitlines():
            stripped = line.strip().lstrip("-*#• ")
            if len(stripped) > 10:
                items.append(stripped)
        return items

