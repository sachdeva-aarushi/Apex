"""
End-to-End RAG flow tests.
Validates: JD Sample -> Ingestion -> Chunking -> Embeddings -> Retrieval -> Context Construction -> LLM -> Structured Output.
"""

from pathlib import Path
from app.models.contract import JDExtraction
from app.services.llm_provider import MockLLMProvider
from app.services.rag_service import RAGService


def test_complete_rag_pipeline(samples_dir: Path, fresh_rag_service: RAGService):
    """
    Test complete flow:
    1. Ingestion of sample JD
    2. Semantic retrieval of relevant passage
    3. Construction of augmented context
    4. Feeding augmented context into structured extraction
    5. Output validation and grounding check
    """
    file_path = samples_dir / "google_data_scientist.txt"
    chunks = fresh_rag_service.ingest_file(str(file_path))
    assert len(chunks) > 0

    # Retrieve relevant context for specific query
    query = "What machine learning frameworks and big data tools are required for search ranking?"
    retrieved = fresh_rag_service.search_skills(query, top_k=2)
    assert len(retrieved) > 0
    assert retrieved[0].source_file == "google_data_scientist.txt"

    # Context construction
    context = fresh_rag_service.construct_context(query, top_k=2)
    assert "google_data_scientist.txt" in context
    assert "PyTorch" in context or "Spark" in context

    # Mock LLM grounded generator that consumes the context
    def mock_grounded_generator(prompt: str):
        # Extract skills present in context
        extracted_skills = []
        if "PyTorch" in prompt:
            extracted_skills.append({"name": "PyTorch", "category": "ml_ai", "confidence": 0.95, "is_required": True})
        if "TensorFlow" in prompt:
            extracted_skills.append({"name": "TensorFlow", "category": "ml_ai", "confidence": 0.95, "is_required": True})
        if "Apache Spark" in prompt or "Spark" in prompt:
            extracted_skills.append({"name": "Apache Spark", "category": "data_engineering", "confidence": 0.90, "is_required": True})

        return {
            "job_title": "Senior Data Scientist, Search & Discovery",
            "company_name": "Google LLC",
            "role_description": "Advancing search ranking algorithms and large-scale NLP pipelines.",
            "seniority_level": "Senior",
            "experience_years_required": 4.0,
            "skills": extracted_skills,
            "required_skills": extracted_skills,
            "preferred_skills": [],
            "programming_languages": ["Python", "SQL"],
            "frameworks_and_libraries": ["PyTorch", "TensorFlow", "Apache Spark"],
            "tools_and_platforms": ["BigQuery", "Kubeflow", "Vertex AI"],
            "responsibilities": ["Develop deep learning models", "Process petabyte-scale data"],
            "qualifications": ["MS or PhD in Computer Science", "4+ years practical experience"],
            "soft_skills": ["Problem Solving"],
            "culture_hints": ["High-scale experimentation"],
            "evidence": {"source": "google_data_scientist.txt", "context_length": len(prompt)},
        }

    mock_llm = MockLLMProvider(response_generator=mock_grounded_generator)
    prompt = f"RETRIEVED CONTEXT:\n{context}\n\nQUERY:\n{query}\nExtract structured JD analysis."

    llm_output = mock_llm.generate_json_sync(prompt)
    extraction = JDExtraction(**llm_output)

    # Validate output schema
    assert extraction.job_title == "Senior Data Scientist, Search & Discovery"
    assert extraction.company_name == "Google LLC"
    assert extraction.experience_years_required == 4.0
    assert len(extraction.skills) >= 2
    assert any(s.name == "PyTorch" for s in extraction.skills)

    # Grounding check: verify that skills came from source context
    for skill in extraction.skills:
        assert skill.name in ["PyTorch", "TensorFlow", "Apache Spark"]
        assert skill.is_required is True


def test_contextual_skill_extraction_with_sources(samples_dir: Path, fresh_rag_service: RAGService):
    """Test extract_contextual_skills returns grounded canonical skills and source citations."""
    fresh_rag_service.ingest_directory(str(samples_dir))

    extracted = fresh_rag_service.extract_contextual_skills("Looking for Kubernetes and Go microservices developers")
    assert extracted["retrieved_count"] > 0

    skills = extracted["skills"]
    skill_names = {s["name"] for s in skills}
    assert "Kubernetes" in skill_names
    assert "Go" in skill_names

    # Check supporting sources
    k8s_skill = next(s for s in skills if s["name"] == "Kubernetes")
    assert len(k8s_skill["supporting_sources"]) > 0
    supporting_files = {src["file"] for src in k8s_skill["supporting_sources"]}
    assert "google_swe.txt" in supporting_files or "microsoft_swe.txt" in supporting_files
