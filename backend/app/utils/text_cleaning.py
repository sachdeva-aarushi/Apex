"""
Text cleaning and skill name canonicalization utilities.
"""

import re
from typing import Set

COMMON_STOPWORDS: Set[str] = {
    "a", "an", "the", "and", "or", "in", "on", "at", "to", "for", "with",
    "by", "about", "against", "between", "into", "through", "during", "before",
    "after", "above", "below", "from", "up", "down", "is", "are", "was", "were"
}

SKILL_CANONICAL_MAP = {
    "reactjs": "React",
    "react.js": "React",
    "nextjs": "Next.js",
    "next.js": "Next.js",
    "nodejs": "Node.js",
    "node.js": "Node.js",
    "typescript": "TypeScript",
    "javascript": "JavaScript",
    "js": "JavaScript",
    "ts": "TypeScript",
    "py": "Python",
    "python3": "Python",
    "golang": "Go",
    "k8s": "Kubernetes",
    "postgres": "PostgreSQL",
    "psql": "PostgreSQL",
    "mongo": "MongoDB",
    "aws": "AWS",
    "gcp": "Google Cloud Platform",
    "docker": "Docker",
}


def normalize_skill_name(raw_name: str) -> str:
    """Normalize skill name string to canonical form."""
    cleaned = raw_name.strip()
    lowered = cleaned.lower()
    if lowered in SKILL_CANONICAL_MAP:
        return SKILL_CANONICAL_MAP[lowered]
    # Clean multiple spaces and return title case if standard string
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned.title() if len(cleaned) > 3 else cleaned.upper()


def clean_text_corpus(raw_text: str) -> str:
    """Remove boilerplate noise, excessive whitespace, and normalize Unicode."""
    if not raw_text:
        return ""
    # Normalize line breaks and tabs
    text = re.sub(r"[\r\t]+", " ", raw_text)
    # Remove excessive blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Strip leading/trailing whitespaces
    return text.strip()
