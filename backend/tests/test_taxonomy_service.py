"""
Unit tests for Skill Taxonomy and Normalization Service.
"""

from app.services.taxonomy_service import (
    CATEGORY_BACKEND,
    CATEGORY_CLOUD_DEVOPS,
    CATEGORY_DATABASE,
    CATEGORY_FRONTEND,
    CATEGORY_ML_AI,
    TYPE_LANGUAGE,
    SkillTaxonomy,
    TaxonomyEntry,
)


def test_alias_normalization(taxonomy: SkillTaxonomy):
    # Python aliases
    assert taxonomy.normalize("py") == "Python"
    assert taxonomy.normalize("python3") == "Python"
    assert taxonomy.normalize("Python") == "Python"

    # Cloud & DevOps aliases
    assert taxonomy.normalize("k8s") == "Kubernetes"
    assert taxonomy.normalize("kubernetes") == "Kubernetes"
    assert taxonomy.normalize("docker") == "Docker"
    assert taxonomy.normalize("gcp") == "Google Cloud Platform"
    assert taxonomy.normalize("oci") == "Oracle Cloud Infrastructure"

    # Database aliases
    assert taxonomy.normalize("postgres") == "PostgreSQL"
    assert taxonomy.normalize("psql") == "PostgreSQL"
    assert taxonomy.normalize("plsql") == "PL/SQL"
    assert taxonomy.normalize("bigquery") == "Google BigQuery"

    # AI & ML aliases
    assert taxonomy.normalize("pytorch") == "PyTorch"
    assert taxonomy.normalize("tf") == "TensorFlow"
    assert taxonomy.normalize("huggingface") == "Hugging Face Transformers"


def test_category_assignment(taxonomy: SkillTaxonomy):
    assert taxonomy.category_for("Python") == CATEGORY_BACKEND
    assert taxonomy.category_for("React") == CATEGORY_FRONTEND
    assert taxonomy.category_for("PostgreSQL") == CATEGORY_DATABASE
    assert taxonomy.category_for("Kubernetes") == CATEGORY_CLOUD_DEVOPS
    assert taxonomy.category_for("PyTorch") == CATEGORY_ML_AI


def test_classify_skills(taxonomy: SkillTaxonomy):
    raw_skills = ["py", "reactjs", "docker", "postgres", "communication", "k8s", "c++", "unknown_skill"]
    classified = taxonomy.classify_skills(raw_skills)

    assert "Python" in classified["programming_languages"]
    assert "C++" in classified["programming_languages"]
    assert "React" in classified["frameworks_and_libraries"]
    assert "Docker" in classified["tools_and_platforms"]
    assert "Kubernetes" in classified["tools_and_platforms"]
    assert "PostgreSQL" in classified["tools_and_platforms"]
    assert "Communication" in classified["soft_skills"]
    assert "unknown_skill" in classified["other"]


def test_custom_taxonomy_extension(fresh_rag_service):
    custom_tax = SkillTaxonomy()
    custom_entry = TaxonomyEntry(
        canonical_name="Mojo",
        category_code=CATEGORY_BACKEND,
        skill_type=TYPE_LANGUAGE,
        aliases=["mojolang"],
        description="Next-generation language for AI hardware",
    )
    custom_tax.add_entry(custom_entry)
    assert custom_tax.normalize("mojolang") == "Mojo"
    assert custom_tax.category_for("Mojo") == CATEGORY_BACKEND

