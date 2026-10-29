"""
LangChain chain for Resume parsing and structured entity extraction.
"""

import os
from typing import Any
from langchain_core.output_parsers import JsonOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq
from ..models.contract import ResumeExtraction
from ..prompts.resume_extraction_prompt import (
    RESUME_EXTRACTION_SYSTEM_PROMPT,
    RESUME_EXTRACTION_HUMAN_PROMPT,
)


def create_resume_extraction_chain() -> Any:
    """
    Construct runnable pipeline for parsing resumes into ResumeExtraction model.
    """
    groq_api_key = os.getenv("GROQ_API_KEY", "")

    llm = ChatGroq(
        groq_api_key=groq_api_key,
        model_name="qwen/qwen3.8-27b",
        temperature=0.1,
        max_tokens=4096,
    )

    parser = JsonOutputParser(pydantic_object=ResumeExtraction)

    prompt = ChatPromptTemplate.from_messages([
        ("system", RESUME_EXTRACTION_SYSTEM_PROMPT),
        ("human", RESUME_EXTRACTION_HUMAN_PROMPT),
    ])

    chain = prompt | llm | parser
    return chain
