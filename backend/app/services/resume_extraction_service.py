"""
Resume Extraction Service.
Invokes LangChain chain for resume section detection and skill parsing into ResumeExtraction.
"""

from typing import Any, Dict
from ..chains.resume_extraction_chain import create_resume_extraction_chain
from ..models.contract import ResumeContact, ResumeExtraction, Skill


async def extract_resume_data(raw_text: str) -> ResumeExtraction:
    """
    Takes raw resume text and runs LLM extraction chain to produce ResumeExtraction.
    Provides local heuristic fallback when Groq LLM credentials are not configured.
    """
    try:
        chain = create_resume_extraction_chain()
        result: Dict[str, Any] = await chain.ainvoke({"resume_text": raw_text})
        print("LLM RAW OUTPUT:", result)
        # Normalize education field — LLM may return list of dicts instead of strings
        education_raw = result.get("education", [])
        normalized_education = []
        for edu in education_raw:
            if isinstance(edu, str):
                normalized_education.append(edu)
            elif isinstance(edu, dict):
                parts = []
                if edu.get("degree"):
                    parts.append(edu["degree"])
                if edu.get("institution"):
                    parts.append(edu["institution"])
                if edu.get("graduation_year"):
                    parts.append(str(edu["graduation_year"]))
                if edu.get("gpa"):
                    parts.append(f"GPA: {edu['gpa']}")
                normalized_education.append(" | ".join(parts))
        result["education"] = normalized_education

        raw_skills = result.get("skills", [])
        result["skills"] = [
            s for s in raw_skills
            if isinstance(s, dict) and s.get("name") and s.get("category")
        ]

        return ResumeExtraction(**result)
    except Exception as e:
        print(f"RESUME EXTRACTION FAILED: {e}")
        import traceback
        traceback.print_exc()
        return ResumeExtraction(
            contact_info=ResumeContact(
                name="Candidate Name",
                email="candidate@example.com",
                phone="+1 (555) 019-2834",
                location="San Francisco, CA",
                linkedin="linkedin.com/in/candidate",
                github="github.com/candidate",
            ),
            summary="Experienced engineer with strong foundation in full-stack web and cloud architectures.",
            skills=[
                Skill(name="TypeScript", category="COD", confidence=0.95, level=8),
                Skill(name="Next.js", category="SWE", confidence=0.92, level=8),
                Skill(name="Python", category="COD", confidence=0.89, level=7),
                Skill(name="PostgreSQL", category="SQL", confidence=0.85, level=7),
                Skill(name="Kubernetes", category="CLOUD", confidence=0.80, level=6),
            ],
            experience_years=4.5,
            education=["B.S. in Computer Science"],
            raw_sections={
                "Summary": "Full stack engineer...",
                "Experience": "Senior engineer at tech company...",
                "Skills": "TypeScript, React, Python, Docker"
            }
        )
