"""
APEX (Adaptive Profile & Experience eXaminer) Backend Application.
FastAPI entrypoint with CORS, healthchecks, and router mounts.
"""

import os
from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Routers
from app.routers.pathly import router as pathly_router
from app.routers import interview
from app.routers.job_discovery import router as job_discovery_router
from app.routers.helper import router as helper_router
from app.routers.chat_room import router as chat_room_router
from app.routers import (
    jd_router,
    resume_router,
    profile_router,
    talent_check_router,
    skill_match_router,
    best_fit_router,
    chat_router,
    companies_router,
    auth_router,
    rag_router,
)

load_dotenv()

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan context manager for startup and shutdown routines."""
    print("RADIX / APEX Backend initialized successfully.")
    yield
    print("RADIX / APEX Backend shutting down.")


app = FastAPI(
    title="RADIX Career Intelligence API",
    description="Adaptive Profile & Experience eXaminer API for candidate talent checks, JD analytics, and career intelligence.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration -- allow localhost, custom frontend URL, and all Vercel domains
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4000",
    "http://127.0.0.1:4000",
]

# Support comma-separated FRONTEND_URL from environment and trim trailing slashes
if FRONTEND_URL:
    for url in FRONTEND_URL.split(","):
        trimmed = url.strip().rstrip("/")
        if trimmed and trimmed not in origins:
            origins.append(trimmed)

# Also support ADDITIONAL_ALLOWED_ORIGINS
additional_origins = os.getenv("ADDITIONAL_ALLOWED_ORIGINS", "")
if additional_origins:
    for url in additional_origins.split(","):
        trimmed = url.strip().rstrip("/")
        if trimmed and trimmed not in origins:
            origins.append(trimmed)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"^https://.*\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,
)

# Mount primary API v1 feature routers
app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(jd_router)
app.include_router(resume_router)
app.include_router(rag_router)
app.include_router(talent_check_router)
app.include_router(skill_match_router)
app.include_router(best_fit_router)
app.include_router(chat_router)
app.include_router(companies_router)
app.include_router(pathly_router)
app.include_router(interview.router)
app.include_router(job_discovery_router)
app.include_router(helper_router)
app.include_router(chat_room_router)

# Mount backward-compatible un-prefixed aliases for frontend fetchApi
from app.routers.resume_parser import upload_resume
from app.routers.jd_analytics import upload_job_description
from app.models.contract import ResumeExtraction, JDExtraction
from fastapi import APIRouter

legacy_resume_router = APIRouter(prefix="/resume", tags=["Legacy Aliases"])
legacy_resume_router.add_api_route("/upload", upload_resume, methods=["POST"], response_model=ResumeExtraction)

legacy_jd_router = APIRouter(prefix="/jd", tags=["Legacy Aliases"])
legacy_jd_router.add_api_route("/upload", upload_job_description, methods=["POST"], response_model=JDExtraction)

app.include_router(legacy_resume_router)
app.include_router(legacy_jd_router)


@app.get("/", tags=["System"])
async def root():
    """Root ping endpoint for cloud health checks (Render, Vercel)."""
    return {
        "status": "healthy",
        "service": "RADIX Career Intelligence Platform",
        "version": "1.0.0",
    }


@app.get("/health", tags=["System"])
async def health_check():
    """Service health and readiness check."""
    return {
        "status": "healthy",
        "service": "RADIX Career Intelligence Platform",
        "version": "1.0.0",
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
