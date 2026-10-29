"""FastAPI routers package."""
from . import (
    auth,
    best_fit,
    chat,
    companies,
    jd_analytics,
    profile,
    resume_parser,
    skill_match,
    talent_check,
)
from .jd_analytics import router as jd_router
from .resume_parser import router as resume_router
from .profile import router as profile_router
from .talent_check import router as talent_check_router
from .skill_match import router as skill_match_router
from .best_fit import router as best_fit_router
from .chat import router as chat_router
from .companies import router as companies_router
from .auth import router as auth_router
from .rag_router import router as rag_router

__all__ = [
    "jd_analytics",
    "resume_parser",
    "profile",
    "talent_check",
    "skill_match",
    "best_fit",
    "companies",
    "chat",
    "auth",
    "jd_router",
    "resume_router",
    "profile_router",
    "talent_check_router",
    "skill_match_router",
    "best_fit_router",
    "chat_router",
    "companies_router",
    "auth_router",
    "rag_router",
]
