"""
Multi-Provider LLM Gateway for APEX Platform.
Supports:
1. Groq (Fastest, default: qwen/qwen-2.5-32b or qwen/qwen3.8-27b)
2. Gemini REST API (gemini-3.8-flash or gemini-2.5-flash)
Provides resilient JSON extraction and text generation with automatic fallback.
"""

import json
import logging
import os
import re
from typing import Any, Dict, Optional
import httpx

logger = logging.getLogger(__name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GROQ_MODELS = [
    os.getenv("PATHLY_MODEL", "llama-3.3-70b-versatile"),
    os.getenv("PATHLY_ROUTER_MODEL", "llama-3.1-8b-instant"),
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
]
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")


def clean_json_string(raw: str) -> str:
    """Extract clean JSON string from LLM output, removing fences and fixing common syntax defects."""
    if not raw:
        return "{}"
    text = raw.strip()
    # Strip markdown code blocks ```json ... ``` or ``` ... ```
    match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text, re.IGNORECASE)
    if match:
        text = match.group(1).strip()
    else:
        # Find the first { and the last }
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            text = text[start : end + 1]

    # Remove trailing commas before closing braces/brackets
    text = re.sub(r",\s*(\}|\])", r"\1", text)
    return text


def parse_llm_json(raw: str) -> Dict[str, Any]:
    """Parse JSON string into dictionary with fallback heuristic cleaning."""
    cleaned = clean_json_string(raw)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Second attempt: remove unescaped newlines within quotes or control chars
        cleaned = re.sub(r"[\x00-\x1f]+", " ", cleaned)
        cleaned = re.sub(r",\s*(\}|\])", r"\1", cleaned)
        return json.loads(cleaned)


async def _call_groq(
    system_prompt: str,
    user_prompt: str,
    model: str = "qwen/qwen3.8-27b",
    temperature: float = 0.1,
    max_tokens: int = 4096,
    json_mode: bool = True,
) -> str:
    """Invoke Groq Chat Completions API via httpx."""
    key = os.getenv("GROQ_API_KEY", GROQ_API_KEY)
    if not key:
        raise ValueError("GROQ_API_KEY not set")

    headers = {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
    }
    payload: Dict[str, Any] = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    async with httpx.AsyncClient(timeout=45.0) as client:
        resp = await client.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]


async def _call_gemini(
    system_prompt: str,
    user_prompt: str,
    model: str = GEMINI_MODEL,
    temperature: float = 0.1,
    max_tokens: int = 4096,
    json_mode: bool = True,
) -> str:
    """Invoke Gemini REST API generateContent."""
    key = os.getenv("GEMINI_API_KEY", GEMINI_API_KEY)
    if not key:
        raise ValueError("GEMINI_API_KEY not set")

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    generation_config: Dict[str, Any] = {
        "temperature": temperature,
        "maxOutputTokens": max_tokens,
    }
    if json_mode:
        generation_config["responseMimeType"] = "application/json"

    contents = []
    if system_prompt:
        contents.append({"role": "user", "parts": [{"text": f"[SYSTEM INSTRUCTION]\n{system_prompt}"}]})
        contents.append({"role": "model", "parts": [{"text": "Understood. I will strictly follow the instructions."}]})
    contents.append({"role": "user", "parts": [{"text": user_prompt}]})

    payload = {
        "contents": contents,
        "generationConfig": generation_config,
    }

    async with httpx.AsyncClient(timeout=45.0) as client:
        resp = await client.post(url, json=payload)
        resp.raise_for_status()
        data = resp.json()
        candidates = data.get("candidates", [])
        if not candidates:
            raise ValueError(f"Gemini returned no candidates: {data}")
        parts = candidates[0].get("content", {}).get("parts", [])
        return "".join(p.get("text", "") for p in parts)


async def call_llm(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.1,
    max_tokens: int = 4096,
) -> Dict[str, Any]:
    """
    Call LLM with multi-provider fallback and return structured JSON dict.
    Order of execution:
    1. Groq (qwen/qwen3.8-27b)
    2. Groq (openai/gpt-oss-20b)
    3. Gemini REST API (gemini-3.8-flash)
    """
    errors = []

    # 1. Try Groq Primary
    for model in GROQ_MODELS:
        try:
            logger.info("Calling Groq with model: %s", model)
            raw = await _call_groq(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                model=model,
                temperature=temperature,
                max_tokens=max_tokens,
                json_mode=True,
            )
            return parse_llm_json(raw)
        except Exception as e:
            logger.warning("Groq model %s failed: %s", model, e)
            errors.append(f"Groq ({model}): {e}")

    # 2. Try Gemini
    try:
        logger.info("Falling back to Gemini model: %s", GEMINI_MODEL)
        raw = await _call_gemini(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            model=GEMINI_MODEL,
            temperature=temperature,
            max_tokens=max_tokens,
            json_mode=True,
        )
        return parse_llm_json(raw)
    except Exception as e:
        logger.warning("Gemini failed: %s", e)
        errors.append(f"Gemini: {e}")

    raise RuntimeError(f"All LLM providers failed: {'; '.join(errors)}")


async def call_llm_text(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.7,
    max_tokens: int = 4096,
) -> str:
    """
    Call LLM for freeform text (e.g. Chat/Pathly Career Advisor) with provider fallback.
    """
    errors = []

    for model in GROQ_MODELS:
        try:
            return await _call_groq(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                model=model,
                temperature=temperature,
                max_tokens=max_tokens,
                json_mode=False,
            )
        except Exception as e:
            errors.append(f"Groq ({model}): {e}")

    try:
        return await _call_gemini(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            model=GEMINI_MODEL,
            temperature=temperature,
            max_tokens=max_tokens,
            json_mode=False,
        )
    except Exception as e:
        errors.append(f"Gemini: {e}")

    raise RuntimeError(f"All LLM text providers failed: {'; '.join(errors)}")

