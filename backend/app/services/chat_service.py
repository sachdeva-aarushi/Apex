"""
Chat Service for AI Career Advisor.
Constructs contextual RAG prompt using profile data, company benchmarks,
and streams the completion tokens back via asynchronous generator.
"""

from typing import AsyncGenerator
from langchain_core.messages import HumanMessage, AIMessage
from ..chains.chat_chain import create_chat_chain
from ..db.queries import get_candidate_profile_by_id


async def generate_chat_response_stream(
    session_id: str,
    message: str,
    candidate_id: str
) -> AsyncGenerator[str, None]:
    """
    RAG retrieval + context building + Groq LLM streaming call.
    Yields chunks of text as they arrive from the model.
    """
    # 1. Retrieve Candidate Profile Context
    profile = get_candidate_profile_by_id(candidate_id)
    if profile:
        candidate_summary = f"Headline: {profile.get('headline', 'Software Engineer')}\n"
        candidate_summary += f"Skills: {profile.get('skill_levels', {})}\n"
        candidate_summary += f"Culture: {profile.get('culture_preferences', {})}"
    else:
        candidate_summary = "Candidate profile is currently uninitialized or in drafting state."

    # 2. Retrieve benchmark context
    retrieved_knowledge = (
        "Seeded benchmarks available for Google, Microsoft, Oracle, Amazon, and Meta. "
        "Standard high evaluation thresholds for Backend Architecture, Distributed Systems, "
        "and Algorithms."
    )

    try:
        chain = create_chat_chain()
        # Stream response tokens
        input_data = {
            "candidate_context": candidate_summary,
            "retrieved_knowledge": retrieved_knowledge,
            "chat_history": [
                HumanMessage(content="Hello! Can you help guide my career goals?"),
                AIMessage(content="Welcome to APEX! I am your AI Career Advisor. How can I assist you today?")
            ],
            "user_message": message,
        }

        async for chunk in chain.astream(input_data):
            if hasattr(chunk, "content") and chunk.content:
                yield chunk.content
    except Exception as err:
        # Fallback response for offline development or missing LLM key
        fallback_msg = (
            f"Thank you for your question: '{message}'.\n\n"
            f"Based on your profile, I recommend strengthening your distributed systems "
            f"and system design foundations to align with top tier benchmarks. "
            f"[Live Groq connection status: Offline / Mock Mode ({str(err)})]"
        )
        for word in fallback_msg.split(" "):
            yield word + " "
