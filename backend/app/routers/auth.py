"""
Auth Router.
Verifies Supabase JWT token and extracts candidate ID.
"""

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from ..utils.auth_middleware import get_current_candidate_id

router = APIRouter(prefix="/auth", tags=["Authentication"])


class AuthVerifyResponse(BaseModel):
    candidate_id: str
    status: str = "authenticated"


@router.post("/verify", response_model=AuthVerifyResponse)
async def verify_auth(
    candidate_id: str = Depends(get_current_candidate_id)
) -> AuthVerifyResponse:
    """
    Validates Supabase authorization token and returns verified candidate identity.
    """
    return AuthVerifyResponse(candidate_id=candidate_id)
