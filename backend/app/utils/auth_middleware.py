"""
Authentication middleware and FastAPI dependency for Supabase JWT verification.
"""

import os
from typing import Optional
from fastapi import Header, HTTPException, status
import jwt

SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET", "super-secret-jwt-token-with-at-least-32-characters-long")


async def get_current_candidate_id(authorization: Optional[str] = Header(None)) -> str:
    """
    FastAPI dependency that extracts and verifies Supabase JWT, returning candidate_id.
    Falls back to a demo ID during development if no header is supplied.
    """
    if not authorization:
        # Development fallback when auth is bypassed or running local tests
        return "demo-candidate-123e4567-e89b"

    try:
        parts = authorization.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid Authorization header format. Expected 'Bearer <token>'"
            )
        token = parts[1]
        payload = jwt.decode(
            token,
            SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            options={"verify_aud": False}
        )
        candidate_id: str = payload.get("sub", "")
        if not candidate_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token payload missing subject (candidate_id)"
            )
        return candidate_id
    except jwt.PyJWTError as err:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"JWT verification failed: {str(err)}"
        )
