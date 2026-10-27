"""
Scoring utilities for APEX: weighted average, cosine similarity, score normalization.
"""

from typing import Dict, List
import numpy as np


def normalize_score(value: float, min_val: float = 0.0, max_val: float = 10.0, target_max: float = 100.0) -> float:
    """Normalize a value from [min_val, max_val] to [0, target_max]."""
    if max_val == min_val:
        return 0.0
    clamped = max(min_val, min(value, max_val))
    return round(((clamped - min_val) / (max_val - min_val)) * target_max, 2)


def calculate_weighted_average(scores: Dict[str, float], weights: Dict[str, float]) -> float:
    """
    Calculate weighted average score given a dictionary of scores and weights.
    
    Args:
        scores: Dict mapping category/feature key to numerical score.
        weights: Dict mapping category/feature key to weight value.
        
    Returns:
        Weighted average as a float.
    """
    total_weight = 0.0
    weighted_sum = 0.0
    for key, score in scores.items():
        w = weights.get(key, 1.0)
        weighted_sum += score * w
        total_weight += w

    if total_weight == 0.0:
        return 0.0
    return round(weighted_sum / total_weight, 2)


def cosine_similarity_scores(vec_a: List[float], vec_b: List[float]) -> float:
    """
    Compute cosine similarity between two numeric vectors, returning 0.0 - 100.0.
    """
    a = np.array(vec_a, dtype=float)
    b = np.array(vec_b, dtype=float)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)

    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0

    dot = np.dot(a, b)
    similarity = float(dot / (norm_a * norm_b))
    # Clip between -1 and 1 to prevent precision errors
    similarity = max(-1.0, min(1.0, similarity))
    # Map [-1, 1] to [0, 100]
    scaled = (similarity + 1.0) / 2.0 * 100.0
    return round(scaled, 2)
