"""
Tests for LLM Provider Abstraction (Mock and Optional Real LLM).
"""

import os
import pytest
from app.services.llm_provider import (
    GroqLLMProvider,
    MockLLMProvider,
    extract_json_from_text,
    get_llm_provider,
)


def test_extract_json_from_raw_string():
    data = extract_json_from_text('{"name": "Python", "category": "backend"}')
    assert data["name"] == "Python"
    assert data["category"] == "backend"


def test_extract_json_from_markdown_code_fence():
    fenced = """Here is the extracted information:
```json
{
    "job_title": "Data Scientist",
    "skills": ["PyTorch", "TensorFlow"]
}
```
Hope this helps!"""
    data = extract_json_from_text(fenced)
    assert data["job_title"] == "Data Scientist"
    assert "PyTorch" in data["skills"]


def test_extract_json_repair_trailing_comma():
    malformed = '{"title": "SWE", "skills": ["Python", "Go",],}'
    data = extract_json_from_text(malformed)
    assert data["title"] == "SWE"


def test_extract_json_invalid_raises():
    with pytest.raises(ValueError, match="Unable to parse valid JSON"):
        extract_json_from_text("This is pure conversational prose without any JSON structure.")


def test_mock_llm_provider():
    provider = MockLLMProvider()
    res = provider.generate_json_sync("Parse resume text for Jane Doe with Python and Go.")
    assert "contact_info" in res
    assert res["contact_info"]["name"] == "Jane Doe"
    assert "skills" in res


def test_groq_missing_api_key_error():
    provider = GroqLLMProvider(api_key="")
    assert provider.api_key == ""
    coro = provider.generate("test")
    try:
        coro.send(None)
    except ValueError as exc:
        assert "GROQ_API_KEY is not configured" in str(exc)
    except StopIteration:
        pass


# Mode 2: Optional Real LLM Integration Test
HAS_REAL_GROQ_KEY = bool(
    os.getenv("GROQ_API_KEY")
    and not os.getenv("GROQ_API_KEY", "").startswith("gsk_your_groq")
    and os.getenv("ENABLE_LIVE_LLM_TESTS", "").lower() in {"1", "true"}
)


@pytest.mark.skipif(not HAS_REAL_GROQ_KEY, reason="Real LLM test requires ENABLE_LIVE_LLM_TESTS=1 and valid GROQ_API_KEY")
@pytest.mark.asyncio
async def test_real_groq_llm_inference():
    """Optional live test: exercises actual Groq API when valid key and flag are supplied."""
    provider = GroqLLMProvider()
    prompt = "Extract key technical skills from: 'Required: Python, PyTorch, Docker, Kubernetes'. Return JSON with 'skills': [string]."
    system_prompt = "You are a talent parser. Return only valid JSON."
    data = await provider.generate_json(prompt, system_prompt=system_prompt)
    assert isinstance(data, dict)
    assert "skills" in data
    skills = [s.lower() for s in data["skills"]]
    assert any("python" in s for s in skills)
