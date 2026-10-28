"""
Unit tests for Job Description Analytics Service.
Validates extraction of title, company, requirements, qualifications,
and mandatory vs preferred skill classification using real JD samples.
"""

from pathlib import Path
from app.models.contract import JDExtraction
from app.services.jd_extraction_service import extract_jd_data_sync


def test_google_swe_mandatory_vs_preferred_skills(samples_dir: Path):
    """
    google_swe.txt explicitly separates 'Required Qualifications' from 'Preferred Qualifications'.
    Verifies that mandatory skills (Kubernetes, Docker, Go, Python, Java) are distinguished
    from preferred skills (Kafka, PostgreSQL, Redis).
    """
    file_path = samples_dir / "google_swe.txt"
    text = file_path.read_text(encoding="utf-8")

    result: JDExtraction = extract_jd_data_sync(text)

    assert "Software Engineer" in result.job_title
    assert result.company_name == "Google LLC"
    assert result.seniority_level in {"Senior", "Mid-Level"}
    assert result.experience_years_required == 3.0

    required_names = {s.name for s in result.required_skills}
    preferred_names = {s.name for s in result.preferred_skills}

    # Mandatory skills from 'Required Qualifications'
    assert any(lang in required_names for lang in ["Go", "Python", "Java"])
    assert "Kubernetes" in required_names
    assert "Docker" in required_names

    # Preferred skills from 'Preferred Qualifications'
    # Must NOT be classified as mandatory!
    assert "PostgreSQL" in preferred_names
    assert "Redis" in preferred_names
    assert any("Kafka" in s for s in preferred_names)

    # Neither PostgreSQL nor Redis should be in required_names
    assert "PostgreSQL" not in required_names
    assert "Redis" not in required_names


def test_google_data_scientist_extraction(samples_dir: Path):
    file_path = samples_dir / "google_data_scientist.txt"
    text = file_path.read_text(encoding="utf-8")

    result: JDExtraction = extract_jd_data_sync(text)

    assert "Data Scientist" in result.job_title
    assert result.company_name == "Google LLC"
    assert result.experience_years_required == 4.0
    assert result.seniority_level == "Senior"

    all_names = {s.name for s in result.skills}
    assert "PyTorch" in all_names
    assert "TensorFlow" in all_names
    assert "Apache Spark" in all_names
    assert "Google BigQuery" in all_names or "BigQuery" in all_names
    assert "Python" in all_names
    assert "SQL" in all_names

    # Education requirements
    assert any("MS" in e or "PhD" in e for e in result.education_requirements)


def test_microsoft_data_analyst_extraction(samples_dir: Path):
    file_path = samples_dir / "microsoft_data_analyst.txt"
    text = file_path.read_text(encoding="utf-8")

    result: JDExtraction = extract_jd_data_sync(text)

    assert "Data Analyst" in result.job_title
    assert result.company_name == "Microsoft"
    assert result.experience_years_required == 2.0
    assert result.seniority_level == "Mid-Level"

    all_names = {s.name for s in result.skills}
    assert "Power BI" in all_names
    assert "Azure Synapse Analytics" in all_names
    assert "Azure SQL" in all_names
    assert "Databricks" in all_names
    assert "SQL" in all_names


def test_oracle_associate_positions(samples_dir: Path):
    # Oracle ASA
    asa_text = (samples_dir / "oracle_asa.txt").read_text(encoding="utf-8")
    asa_res = extract_jd_data_sync(asa_text)
    assert "Associate Solutions Architect" in asa_res.job_title
    assert asa_res.company_name == "Oracle Corporation"
    assert asa_res.seniority_level == "Associate"
    assert "Oracle Cloud Infrastructure" in {s.name for s in asa_res.skills}

    # Oracle ASE
    ase_text = (samples_dir / "oracle_ase.txt").read_text(encoding="utf-8")
    ase_res = extract_jd_data_sync(ase_text)
    assert "Associate Software Engineer" in ase_res.job_title
    assert ase_res.company_name == "Oracle Corporation"
    assert ase_res.seniority_level == "Associate"
    ase_skills = {s.name for s in ase_res.skills}
    assert "Java" in ase_skills
    assert "Python" in ase_skills
    assert "PyTest" in ase_skills
    assert "JUnit" in ase_skills
    assert "PL/SQL" in ase_skills


def test_empty_jd_handling():
    res = extract_jd_data_sync("")
    assert res.job_title == "Unknown Position"
    assert len(res.skills) == 0
    assert len(res.warnings) > 0
