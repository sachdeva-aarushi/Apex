"""Utility functions and middleware package."""
from .scoring import calculate_weighted_average, cosine_similarity_scores, normalize_score
from .text_cleaning import normalize_skill_name, clean_text_corpus
from .auth_middleware import get_current_candidate_id
from .validators import validate_uploaded_file

__all__ = [
    "calculate_weighted_average",
    "cosine_similarity_scores",
    "normalize_score",
    "normalize_skill_name",
    "clean_text_corpus",
    "get_current_candidate_id",
    "validate_uploaded_file",
]
