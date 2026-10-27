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
)

load_dotenv()

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan context manager for startup and shutdown routines."""
    print("🚀 APEX Backend initialized successfully.")
    yield
    print("🛑 APEX Backend shutting down.")


app = FastAPI(
    title="APEX Career Intelligence API",
    description="Adaptive Profile & Experience eXaminer API for candidate talent checks, JD analytics, and career intelligence.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
origins = [
    FRONTEND_URL,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount feature routers
app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(jd_router)
app.include_router(resume_router)
app.include_router(talent_check_router)
app.include_router(skill_match_router)
app.include_router(best_fit_router)
app.include_router(chat_router)
app.include_router(companies_router)


@app.get("/health", tags=["System"])
async def health_check():
    """Service health and readiness check."""
    return {
        "status": "healthy",
        "service": "APEX Career Intelligence Platform",
        "version": "1.0.0",
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
