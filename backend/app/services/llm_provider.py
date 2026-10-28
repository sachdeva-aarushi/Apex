"""
LLM Provider Abstraction for RADIX / APEX.
Supports Groq as primary provider and a deterministic Mock provider for local tests.
Handles timeouts, rate limits, malformed responses, and structured JSON parsing.
"""

from __future__ import annotations

import json
import os
import re
from abc import ABC, abstractmethod
from typing import Any, Callable, Dict, Optional


def extract_json_from_text(text: str) -> Dict[str, Any]:
    """Extract and parse JSON object from markdown fences or raw text."""
    if not text:
        return {}

    # 1. Try direct parsing
    cleaned = text.strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        pass

    # 2. Extract from markdown code fences ```json ... ```
    match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", cleaned)
    if match:
        fence_content = match.group(1).strip()
        try:
            return json.loads(fence_content)
        except json.JSONDecodeError:
            pass

    # 3. Find outermost curly braces { ... }
    first_brace = cleaned.find("{")
    last_brace = cleaned.rfind("}")
    if first_brace != -1 and last_brace != -1 and last_brace > first_brace:
        snippet = cleaned[first_brace : last_brace + 1]
        try:
            return json.loads(snippet)
        except json.JSONDecodeError:
            # Clean common trailing comma syntax errors
            repaired = re.sub(r",\s*([}\]])", r"\1", snippet)
            try:
                return json.loads(repaired)
            except json.JSONDecodeError:
                pass

    raise ValueError(f"Unable to parse valid JSON from LLM output: {cleaned[:200]}...")


class LLMProvider(ABC):
    """Abstract Base Class for LLM interaction."""

    @abstractmethod
    async def generate(self, prompt: str, system_prompt: str = "") -> str:
        """Generate text completion."""
        pass

    @abstractmethod
    async def generate_json(self, prompt: str, system_prompt: str = "") -> Dict[str, Any]:
        """Generate validated JSON dictionary."""
        pass


class GroqLLMProvider(LLMProvider):
    """Groq API integration with retry and structured JSON parsing."""

    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None) -> None:
        self.api_key = api_key if api_key is not None else os.getenv("GROQ_API_KEY", "")
        self.model = model or os.getenv("GROQ_MODEL", "llama-3.1-70b-versatile")

    async def generate(self, prompt: str, system_prompt: str = "") -> str:
        if not self.api_key:
            raise ValueError("GROQ_API_KEY is not configured.")

        try:
            from groq import AsyncGroq
            client = AsyncGroq(api_key=self.api_key, timeout=30.0)
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})

            completion = await client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=0.1,
                max_tokens=2048,
            )
            return completion.choices[0].message.content or ""
        except Exception as exc:
            # Fallback model attempt if specific model is decommissioned
            if "model_decommissioned" in str(exc).lower() or "not_found" in str(exc).lower():
                from groq import AsyncGroq
                client = AsyncGroq(api_key=self.api_key, timeout=30.0)
                completion = await client.chat.completions.create(
                    model="llama-3.3-70b-versatile",
                    messages=messages,
                    temperature=0.1,
                    max_tokens=2048,
                )
                return completion.choices[0].message.content or ""
            raise RuntimeError(f"Groq API call failed: {exc}") from exc

    async def generate_json(self, prompt: str, system_prompt: str = "") -> Dict[str, Any]:
        raw = await self.generate(prompt, system_prompt=system_prompt)
        return extract_json_from_text(raw)


class MockLLMProvider(LLMProvider):
    """
    Deterministic mock provider for unit tests and local runs.
    Does not make any external network requests.
    """

    def __init__(self, response_generator: Optional[Callable[[str], Dict[str, Any]]] = None) -> None:
        self.response_generator = response_generator
        self.last_prompt: Optional[str] = None
        self.last_system_prompt: Optional[str] = None

    async def generate(self, prompt: str, system_prompt: str = "") -> str:
        self.last_prompt = prompt
        self.last_system_prompt = system_prompt
        data = await self.generate_json(prompt, system_prompt)
        return json.dumps(data)

    def generate_json_sync(self, prompt: str, system_prompt: str = "") -> Dict[str, Any]:
        self.last_prompt = prompt
        self.last_system_prompt = system_prompt

        if self.response_generator:
            return self.response_generator(prompt)

        # Default smart deterministic mock based on prompt text
        lower_prompt = prompt.lower()
        if "resume" in lower_prompt or "contact_info" in lower_prompt:
            return {
                "contact_info": {
                    "name": "Jane Doe",
                    "email": "jane.doe@example.com",
                    "phone": "+1-555-0199",
                    "location": "San Francisco, CA",
                    "linkedin": "https://linkedin.com/in/janedoe",
                    "github": "https://github.com/janedoe",
                },
                "summary": "Experienced software engineer specializing in backend systems and distributed cloud applications.",
                "experience_years": 4.5,
                "education": ["B.S. in Computer Science, University of California, Berkeley (2020)"],
                "education_details": [
                    {
                        "degree": "B.S. in Computer Science",
                        "institution": "University of California, Berkeley",
                        "graduation_year": "2020",
                        "field_of_study": "Computer Science",
                    }
                ],
                "skills": [
                    {"name": "Python", "category": "backend", "confidence": 0.95, "level": 8, "is_required": None},
                    {"name": "Go", "category": "backend", "confidence": 0.90, "level": 7, "is_required": None},
                    {"name": "Kubernetes", "category": "cloud_devops", "confidence": 0.85, "level": 7, "is_required": None},
                ],
                "programming_languages": ["Python", "Go"],
                "frameworks_and_libraries": ["FastAPI", "React"],
                "tools_and_platforms": ["Kubernetes", "Docker", "AWS"],
                "certifications": ["AWS Certified Solutions Architect"],
                "achievements": ["Published research paper on distributed consensus"],
                "work_experience": [
                    {
                        "title": "Software Engineer",
                        "company": "Tech Innovations Inc.",
                        "start_date": "2020",
                        "end_date": "Present",
                        "description": "Architected microservices handling high throughput.",
                        "technologies": ["Python", "FastAPI", "Docker"],
                        "is_internship": False,
                    }
                ],
                "internships": [],
                "projects": [
                    {
                        "name": "Cloud Observability Agent",
                        "description": "Distributed metric collector.",
                        "technologies": ["Go", "Kubernetes"],
                    }
                ],
                "raw_sections": {"Education": "B.S. UC Berkeley", "Skills": "Python, Go, Kubernetes"},
            }

        # Otherwise JD analysis mock
        return {
            "job_title": "Senior Software Engineer",
            "company_name": "CloudScale LLC",
            "role_description": "Building next-generation distributed systems and microservices.",
            "experience_years_required": 3.0,
            "seniority_level": "Senior",
            "required_skills": [
                {"name": "Python", "category": "backend", "confidence": 0.95, "level": 8, "is_required": True},
                {"name": "Kubernetes", "category": "cloud_devops", "confidence": 0.90, "level": 7, "is_required": True},
            ],
            "preferred_skills": [
                {"name": "Rust", "category": "backend", "confidence": 0.85, "level": 6, "is_required": False},
            ],
            "skills": [
                {"name": "Python", "category": "backend", "confidence": 0.95, "level": 8, "is_required": True},
                {"name": "Kubernetes", "category": "cloud_devops", "confidence": 0.90, "level": 7, "is_required": True},
                {"name": "Rust", "category": "backend", "confidence": 0.85, "level": 6, "is_required": False},
            ],
            "programming_languages": ["Python", "Rust"],
            "frameworks_and_libraries": ["FastAPI"],
            "tools_and_platforms": ["Kubernetes", "Docker"],
            "responsibilities": ["Design high-throughput microservices", "Deploy containerized services"],
            "qualifications": ["Bachelor's in Computer Science", "3+ years distributed systems experience"],
            "education_requirements": ["Bachelor's in Computer Science"],
            "experience_requirements": ["3+ years distributed systems experience"],
            "soft_skills": ["Cross-Functional Collaboration", "Problem Solving"],
            "culture_hints": ["High sprint velocity", "Collaborative ownership"],
            "raw_summary": "Looking for a Senior Software Engineer to build scalable cloud microservices.",
        }

    async def generate_json(self, prompt: str, system_prompt: str = "") -> Dict[str, Any]:
        return self.generate_json_sync(prompt, system_prompt)


def get_llm_provider(force_mock: bool = False) -> LLMProvider:
    """
    Factory returning GroqLLMProvider if GROQ_API_KEY is present and not force_mock,
    otherwise MockLLMProvider.
    Respects USE_MOCK_LLM environment variable for offline testing.
    """
    if force_mock or os.getenv("USE_MOCK_LLM", "").lower() in {"1", "true", "yes"}:
        return MockLLMProvider()

    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key or api_key.startswith("gsk_your_groq"):
        return MockLLMProvider()

    return GroqLLMProvider(api_key=api_key)

