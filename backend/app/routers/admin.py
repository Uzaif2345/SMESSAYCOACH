from fastapi import APIRouter, Depends

from app.db.database import get_pool
from app.core.deps import require_admin

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/rubric")
async def get_rubric(user: dict = Depends(require_admin)):
    pool = get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("SELECT * FROM rubric_dimensions ORDER BY submission_type, weight_percent DESC")
    return [dict(r) for r in rows]


@router.put("/rubric/{dimension_id}")
async def update_rubric_dimension(dimension_id: str, weight_percent: float, user: dict = Depends(require_admin)):
    pool = get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            "UPDATE rubric_dimensions SET weight_percent = $1 WHERE id = $2 RETURNING *",
            weight_percent, dimension_id,
        )
    return dict(row) if row else {"error": "Dimension not found"}
