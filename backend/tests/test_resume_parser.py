"""
Unit tests for Resume Parsing and Information Extraction.
Verifies groundedness, zero-hallucination, schema validation, and multi-format support.
"""

from app.models.contract import ResumeExtraction
from app.services.resume_extraction_service import extract_resume_data_sync


def test_resume_extraction_from_text():
    text = (
        "Sarah Connor\n"
        "sarah.connor@cyberdyne.org | +1-310-555-0199 | linkedin.com/in/sarahconnor | github.com/sconnor\n\n"
        "Summary\n"
        "Systems Engineer with 5 years experience specializing in Linux and C++ infrastructure.\n\n"
        "Education\n"
        "B.S. in Computer Engineering, MIT, Class of 2018\n\n"
        "Experience\n"
        "Senior Systems Engineer - Defense Systems (2018 - Present)\n"
        "- Developed low-latency telemetry in C++ and Rust.\n"
        "- Configured Linux kernel parameters and automated deployments with Docker.\n\n"
        "Internships\n"
        "Systems Intern - Tech Corp (Summer 2017)\n"
        "- Created bash scripts for server monitoring.\n\n"
        "Skills\n"
        "C++, Rust, Linux, Docker, Bash\n\n"
        "Certifications\n"
        "- CompTIA Security+\n"
    )

    result: ResumeExtraction = extract_resume_data_sync(text)

    # Contact Info
    assert result.contact_info.name == "Sarah Connor"
    assert result.contact_info.email == "sarah.connor@cyberdyne.org"
    assert result.contact_info.phone == "+1-310-555-0199"
    assert result.contact_info.github == "github.com/sconnor"

    # Education Details
    assert len(result.education_details) >= 1
    assert any("Computer Engineering" in (e.degree or "") or "MIT" in (e.degree or "") for e in result.education_details)

    # Experience & Internships distinction
    assert len(result.work_experience) >= 1
    assert len(result.internships) >= 1
    assert result.internships[0].is_internship is True

    # Grounded Skills (Strictly what appeared in text)
    skill_names = {s.name for s in result.skills}
    assert "C++" in skill_names
    assert "Rust" in skill_names
    assert "Linux" in skill_names
    assert "Docker" in skill_names
    assert "Bash" in skill_names

    # Verification of ZERO hallucination:
    # Python, Java, React, Kubernetes were NEVER mentioned in this resume!
    assert "Python" not in skill_names
    assert "Java" not in skill_names
    assert "React" not in skill_names
    assert "Kubernetes" not in skill_names

    # Certifications
    assert any("CompTIA" in c for c in result.certifications)


def test_resume_missing_fields_gracefully_handled():
    sparse_text = "John Doe\njohn@example.com\nSkills: Python\n"
    result = extract_resume_data_sync(sparse_text)

    assert result.contact_info.name == "John Doe"
    assert result.contact_info.email == "john@example.com"
    assert result.contact_info.phone is None
    assert result.contact_info.linkedin is None
    assert result.experience_years is None
    assert len(result.education_details) == 0
    assert len(result.internships) == 0
    assert len(result.certifications) == 0
    assert len(result.skills) == 1
    assert result.skills[0].name == "Python"


def test_empty_resume_handling():
    result = extract_resume_data_sync("")
    assert result.contact_info.name is None
    assert len(result.skills) == 0
    assert len(result.warnings) > 0


def test_resume_from_pdf_and_docx(sample_pdf_bytes: bytes, sample_docx_bytes: bytes):
    from app.services.document_parser_service import parse_file_to_text

    # PDF Resume
    pdf_text = parse_file_to_text("resume.pdf", sample_pdf_bytes)
    pdf_result = extract_resume_data_sync(pdf_text)
    assert pdf_result.contact_info.name == "Alex Rivera"
    assert "Go" in pdf_result.programming_languages
    assert "FastAPI" in pdf_result.frameworks_and_libraries
    assert "Kubernetes" in pdf_result.tools_and_platforms
    assert any("AWS Certified" in c for c in pdf_result.certifications)

    # DOCX Resume
    docx_text = parse_file_to_text("resume.docx", sample_docx_bytes)
    docx_result = extract_resume_data_sync(docx_text)
    assert docx_result.contact_info.name == "Maya Chen"
    assert "Python" in docx_result.programming_languages
    assert "PyTorch" in docx_result.frameworks_and_libraries
    assert "Apache Spark" in docx_result.frameworks_and_libraries
    assert "BigQuery" in [s.name for s in docx_result.skills] or "Google BigQuery" in [s.name for s in docx_result.skills]
