"""
Companies Router.
Provides list of seeded benchmark companies for UI selectors and dropdowns.
"""

from typing import List
from fastapi import APIRouter
from pydantic import BaseModel
from ..services.best_fit_service import SEEDED_COMPANIES_BENCHMARKS

router = APIRouter(prefix="/companies", tags=["Companies"])


class CompanyOption(BaseModel):
    id: str
    name: str


@router.get("", response_model=List[CompanyOption])
async def list_companies() -> List[CompanyOption]:
    """
    Returns seeded benchmark company identifiers and display names.
    """
    return [
        CompanyOption(id=c["id"], name=c["name"])
        for c in SEEDED_COMPANIES_BENCHMARKS
    ]
