"""Service for mapping resume extraction data into candidate profile models."""

from typing import Any, Optional
from app.models.contract import (
    CandidateProfile,
    CulturePreferences,
    ResumeExtraction,
    Skill,
)
from app.utils.category_mapper import translate_skills_list


def resume_to_profile_draft(
    resume: ResumeExtraction,
    candidate_id: Optional[str] = None,
) -> CandidateProfile:
    """Pre-fills a CandidateProfile draft from an extracted resume.

    Maps contact details, summary, experience, education, and translates
    candidate skills into RADIX-categorized skills.

    Args:
        resume: The structured ResumeExtraction instance from resume parsing.
        candidate_id: Optional unique candidate identifier.

    Returns:
        A CandidateProfile instance configured as a draft.
    """
    try:
        contact = getattr(resume, "contact_info", None)
        name = getattr(contact, "name", None) if contact else None
        email = getattr(contact, "email", None) if contact else None
        phone = getattr(contact, "phone", None) if contact else None
        location = getattr(contact, "location", None) if contact else None
        linkedin = getattr(contact, "linkedin", None) if contact else None
        github = getattr(contact, "github", None) if contact else None

        summary = getattr(resume, "summary", None)
        experience_years = getattr(resume, "experience_years", None)
        education = list(getattr(resume, "education", []) or [])

        raw_skills = getattr(resume, "skills", []) or []
        skill_dicts: list[dict[str, Any]] = []
        for s in raw_skills:
            if hasattr(s, "model_dump"):
                skill_dicts.append(s.model_dump())
            elif isinstance(s, dict):
                skill_dicts.append(dict(s))

        translated_skill_dicts = translate_skills_list(skill_dicts)
        radix_skills: list[Skill] = []
        for item in translated_skill_dicts:
            try:
                conf = item.get("confidence", 1.0)
                try:
                    conf_val = float(conf)
                except (ValueError, TypeError):
                    conf_val = 0.5 if str(conf).lower() == "low" else 0.8 if str(conf).lower() == "medium" else 1.0

                radix_skills.append(
                    Skill(
                        name=str(item.get("name", "")),
                        category=str(item.get("category", "SWE")),
                        confidence=conf_val,
                        level=item.get("level"),
                    )
                )
            except Exception:
                continue

        work_experience = list(getattr(resume, "work_experience", []) or [])
        education_details = list(getattr(resume, "education_details", []) or [])
        projects = list(getattr(resume, "projects", []) or [])
        achievements = list(getattr(resume, "achievements", []) or [])
        certifications = list(getattr(resume, "certifications", []) or [])

        return CandidateProfile(
            candidate_id=candidate_id,
            name=name,
            email=email,
            phone=phone,
            location=location,
            linkedin=linkedin,
            github=github,
            summary=summary,
            experience_years=experience_years,
            education=education,
            education_details=education_details,
            work_experience=work_experience,
            projects=projects,
            skills=radix_skills,
            hackathons=[],
            internships=[],
            certifications=certifications,
            achievements=achievements,
            preferred_roles=[],
            culture_preferences=CulturePreferences(),
            cv_file=None,
            profile_version=1,
            is_draft=True,
        )
    except Exception:
        return CandidateProfile(
            candidate_id=candidate_id,
            culture_preferences=CulturePreferences(),
            profile_version=1,
            is_draft=True,
        )


def merge_profile_with_form_data(
    draft: CandidateProfile,
    form_data: dict,
) -> CandidateProfile:
    """Merges user-submitted form data into an existing candidate profile draft.

    Args:
        draft: The draft CandidateProfile to be updated.
        form_data: A dictionary containing submitted form fields.

    Returns:
        The updated, merged CandidateProfile with incremented profile_version
        and is_draft set to False.
    """
    try:
        base_dict = draft.model_dump()
        for key, value in form_data.items():
            if key in base_dict:
                base_dict[key] = value

        current_version = base_dict.get("profile_version") or base_dict.get("version") or 1
        base_dict["profile_version"] = current_version + 1
        base_dict["version"] = base_dict["profile_version"]
        base_dict["is_draft"] = False

        return CandidateProfile.model_validate(base_dict)
    except Exception:
        fallback_dict = draft.model_dump()
        fallback_dict["profile_version"] = (fallback_dict.get("profile_version") or 1) + 1
        fallback_dict["version"] = fallback_dict["profile_version"]
        fallback_dict["is_draft"] = False
        return CandidateProfile.model_validate(fallback_dict)


if __name__ == "__main__":
    from app.models.contract import ResumeContact

    mock_resume = ResumeExtraction(
        contact_info=ResumeContact(
            name="Alice Smith",
            email="alice@example.com",
            phone="+1 555-0199",
            location="New York, NY",
            linkedin="linkedin.com/in/alicesmith",
            github="github.com/alicesmith",
        ),
        summary="Passionate software engineer specializing in scalable backend systems.",
        skills=[
            Skill(name="Python", category="backend", confidence=0.95, level=8),
            Skill(name="PostgreSQL", category="database", confidence=0.9, level=7),
        ],
        experience_years=4.5,
        education=["B.S. in Computer Science, NYU"],
    )

    profile_draft = resume_to_profile_draft(mock_resume, candidate_id="cand_12345")
    print(profile_draft.model_dump_json(indent=2))

    updated_profile = merge_profile_with_form_data(
        profile_draft,
        {"headline": "Senior Backend Specialist", "hackathons": ["HackMIT 2024"]},
    )
    print("\nMerged Profile:")
    print(updated_profile.model_dump_json(indent=2))

