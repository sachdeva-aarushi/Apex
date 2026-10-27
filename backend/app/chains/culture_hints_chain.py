"""
LangChain chain for extracting culture and workplace signals from unstructured text.
"""

import os
from typing import Any
from langchain_core.output_parsers import JsonOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq
from ..prompts.culture_hints_prompt import (
    CULTURE_HINTS_SYSTEM_PROMPT,
    CULTURE_HINTS_HUMAN_PROMPT,
)


def create_culture_hints_chain() -> Any:
    """
    Construct runnable pipeline for extracting culture indicators.
    """
    groq_api_key = os.getenv("GROQ_API_KEY", "")

    llm = ChatGroq(
        groq_api_key=groq_api_key,
        model_name="llama-3.1-8b-instant",
        temperature=0.2,
    )

    parser = JsonOutputParser()

    prompt = ChatPromptTemplate.from_messages([
        ("system", CULTURE_HINTS_SYSTEM_PROMPT),
        ("human", CULTURE_HINTS_HUMAN_PROMPT),
    ])

    chain = prompt | llm | parser
    return chain
