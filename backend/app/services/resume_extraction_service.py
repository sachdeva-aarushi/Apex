"""
Resume Extraction Service.
Invokes multi-provider LLM gateway for complete resume parsing into ResumeExtraction.
"""

import logging
from typing import Any, Dict, List
from ..models.contract import (
    EducationDetail,
    ProjectDetail,
    ResumeContact,
    ResumeExtraction,
    Skill,
    WorkExperience,
)
from ..prompts.resume_extraction_prompt import (
    RESUME_EXTRACTION_HUMAN_PROMPT,
    RESUME_EXTRACTION_SYSTEM_PROMPT,
)
from .llm_gateway import call_llm

logger = logging.getLogger(__name__)


async def extract_resume_data(raw_text: str) -> ResumeExtraction:
    """
    Takes raw resume text and runs LLM extraction gateway to produce ResumeExtraction.
    Never returns hardcoded fake personas.
    """
    if not raw_text or not raw_text.strip():
        return ResumeExtraction(
            contact_info=ResumeContact(),
            warnings=["Uploaded document contained no readable text."]
        )

    try:
        user_prompt = RESUME_EXTRACTION_HUMAN_PROMPT.format(resume_text=raw_text[:12000])
        result: Dict[str, Any] = await call_llm(
            system_prompt=RESUME_EXTRACTION_SYSTEM_PROMPT,
            user_prompt=user_prompt,
            temperature=0.1,
            max_tokens=4096,
        )
        logger.info("Resume extraction LLM completed successfully. Keys: %s", list(result.keys()))

        # 1. Contact info
        contact_raw = result.get("contact_info") or {}
        contact_info = ResumeContact(
            name=contact_raw.get("name"),
            email=contact_raw.get("email"),
            phone=contact_raw.get("phone"),
            location=contact_raw.get("location"),
            linkedin=contact_raw.get("linkedin"),
            github=contact_raw.get("github"),
        )

        # 2. Education strings & details
        education_details_raw = result.get("education_details") or []
        education_details: List[EducationDetail] = []
        for edu in education_details_raw:
            if isinstance(edu, dict):
                education_details.append(
                    EducationDetail(
                        degree=edu.get("degree"),
                        institution=edu.get("institution"),
                        graduation_year=str(edu.get("graduation_year", "") or "") or None,
                        field_of_study=edu.get("field_of_study"),
                    )
                )

        education_raw = result.get("education") or []
        education_strings: List[str] = []
        for edu in education_raw:
            if isinstance(edu, str) and edu.strip():
                education_strings.append(edu.strip())
            elif isinstance(edu, dict):
                parts = [p for p in [edu.get("degree"), edu.get("institution"), str(edu.get("graduation_year", ""))] if p]
                if parts:
                    education_strings.append(" - ".join(parts))

        # If education_strings empty but details exist, build them
        if not education_strings and education_details:
            for ed in education_details:
                parts = [p for p in [ed.degree, ed.institution, ed.graduation_year] if p]
                if parts:
                    education_strings.append(" - ".join(parts))

        # 3. Work Experience
        work_exp_raw = result.get("work_experience") or []
        work_experience: List[WorkExperience] = []
        for we in work_exp_raw:
            if isinstance(we, dict):
                techs = we.get("technologies") or []
                if isinstance(techs, str):
                    techs = [t.strip() for t in techs.split(",") if t.strip()]
                work_experience.append(
                    WorkExperience(
                        title=we.get("title"),
                        company=we.get("company"),
                        start_date=we.get("start_date"),
                        end_date=we.get("end_date"),
                        description=we.get("description"),
                        technologies=techs,
                        is_internship=bool(we.get("is_internship", False)),
                    )
                )

        # 4. Projects
        projects_raw = result.get("projects") or []
        projects: List[ProjectDetail] = []
        for prj in projects_raw:
            if isinstance(prj, dict):
                techs = prj.get("technologies") or []
                if isinstance(techs, str):
                    techs = [t.strip() for t in techs.split(",") if t.strip()]
                projects.append(
                    ProjectDetail(
                        name=prj.get("name"),
                        description=prj.get("description"),
                        technologies=techs,
                        link=prj.get("link"),
                    )
                )

        # 5. Skills
        raw_skills = result.get("skills") or []
        skills: List[Skill] = []
        for s in raw_skills:
            if isinstance(s, dict) and s.get("name"):
                name = str(s.get("name", "")).strip()
                cat = str(s.get("category", "backend")).strip().lower()
                conf = float(s.get("confidence", 0.9))
                lvl = int(s.get("level", 7)) if s.get("level") is not None else 7
                skills.append(Skill(name=name, category=cat, confidence=conf, level=lvl))

        # 6. Experience years
        exp_years = result.get("experience_years")
        if exp_years is not None:
            try:
                exp_years = float(exp_years)
            except (ValueError, TypeError):
                exp_years = None

        # 7. Certifications & Achievements
        certifications = [str(c) for c in (result.get("certifications") or []) if str(c).strip()]
        achievements = [str(a) for a in (result.get("achievements") or []) if str(a).strip()]

        return ResumeExtraction(
            contact_info=contact_info,
            summary=result.get("summary"),
            experience_years=exp_years,
            education=education_strings,
            education_details=education_details,
            work_experience=work_experience,
            projects=projects,
            certifications=certifications,
            achievements=achievements,
            skills=skills,
            raw_sections=result.get("raw_sections") or {},
            evidence={},
            warnings=[],
        )

    except Exception as e:
        logger.error(f"RESUME EXTRACTION PIPELINE FAILED: {e}", exc_info=True)
        # Return empty structured extraction with warning rather than fake persona!
        return ResumeExtraction(
            contact_info=ResumeContact(),
            summary=None,
            experience_years=None,
            education=[],
            education_details=[],
            work_experience=[],
            projects=[],
            certifications=[],
            achievements=[],
            skills=[],
            raw_sections={},
            evidence={},
            warnings=[f"LLM extraction encountered an error: {str(e)}"],
        )
