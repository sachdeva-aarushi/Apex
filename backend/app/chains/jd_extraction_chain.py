"""
LangChain chain for Job Description extraction using Groq LLM and structured JSON parsing.
"""

import os
from typing import Any
from langchain_core.output_parsers import JsonOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq
from ..models.contract import JDExtraction
from ..prompts.jd_extraction_prompt import (
    JD_EXTRACTION_SYSTEM_PROMPT,
    JD_EXTRACTION_HUMAN_PROMPT,
)


def create_jd_extraction_chain() -> Any:
    """
    Construct runnable pipeline for parsing JDs into structured JDExtraction model.
    """
    groq_api_key = os.getenv("GROQ_API_KEY", "")

    llm = ChatGroq(
        groq_api_key=groq_api_key,
        model_name="qwen/qwen3.8-27b",
        temperature=0.1,
        max_tokens=4096,
    )

    parser = JsonOutputParser(pydantic_object=JDExtraction)

    prompt = ChatPromptTemplate.from_messages([
        ("system", JD_EXTRACTION_SYSTEM_PROMPT),
        ("human", JD_EXTRACTION_HUMAN_PROMPT),
    ])

    chain = prompt | llm | parser
    return chain
