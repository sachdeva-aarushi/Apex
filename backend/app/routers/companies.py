"""
Companies Router.
Provides list of seeded benchmark companies for UI selectors and dropdowns.
"""

from typing import List
from fastapi import APIRouter
from pydantic import BaseModel
from ..services.best_fit_service import COMPANY_BENCHMARKS

router = APIRouter(prefix="/companies", tags=["Companies"])


class CompanyOption(BaseModel):
    company_id: str
    company_name: str
    id: str = ""
    name: str = ""

    def model_post_init(self, __context) -> None:
        if not self.id:
            self.id = self.company_id
        if not self.name:
            self.name = self.company_name


@router.get("", response_model=List[CompanyOption])
async def list_companies() -> List[CompanyOption]:
    """
    Returns seeded benchmark company identifiers and display names.
    """
    return [
        CompanyOption(
            company_id=company_id,
            company_name=data["company_name"]
        )
        for company_id, data in COMPANY_BENCHMARKS.items()
    ]
