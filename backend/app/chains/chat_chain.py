"""
LangChain conversational chain for the AI Career Advisor with retrieval context.
"""

import os
from typing import Any
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_groq import ChatGroq
from ..prompts.chat_system_prompt import CAREER_ADVISOR_SYSTEM_PROMPT


def create_chat_chain() -> Any:
    """
    Construct streaming-compatible conversational chain for AI Career Advisor.
    """
    groq_api_key = os.getenv("GROQ_API_KEY", "")

    llm = ChatGroq(
        groq_api_key=groq_api_key,
        model_name="llama-3.1-70b-versatile",
        temperature=0.3,
        streaming=True,
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", CAREER_ADVISOR_SYSTEM_PROMPT),
        MessagesPlaceholder(variable_name="chat_history"),
        ("human", "{user_message}"),
    ])

    chain = prompt | llm
    return chain
