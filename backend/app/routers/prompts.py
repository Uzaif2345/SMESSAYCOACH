from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException

from app.db.database import get_pool
from app.core.deps import get_current_user, require_admin
from app.schemas.prompt import PromptCreate, PromptOut

router = APIRouter(prefix="/api/prompts", tags=["prompts"])


@router.get("", response_model=list[PromptOut])
async def list_prompts(
    type: Optional[str] = None,
    topic_category: Optional[UUID] = None,
    year: Optional[int] = None,
    difficulty: Optional[str] = None,
    user: dict = Depends(get_current_user),
):
    conditions = []
    values = []

    def add_condition(column: str, value):
        values.append(value)
        conditions.append(f"{column} = ${len(values)}")

    if type:
        add_condition("type", type)
    if topic_category:
        add_condition("topic_category", topic_category)
    if year:
        add_condition("year", year)
    if difficulty:
        add_condition("difficulty", difficulty)

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""

    pool = get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(f"SELECT * FROM prompts {where_clause} ORDER BY created_at DESC", *values)

    return [PromptOut(**dict(r)) for r in rows]


@router.get("/{prompt_id}", response_model=PromptOut)
async def get_prompt(prompt_id: UUID, user: dict = Depends(get_current_user)):
    pool = get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow("SELECT * FROM prompts WHERE id = $1", prompt_id)

    if not row:
        raise HTTPException(status_code=404, detail="Prompt not found")
    return PromptOut(**dict(row))


@router.post("", response_model=PromptOut, status_code=201)
async def create_prompt(payload: PromptCreate, user: dict = Depends(require_admin)):
    pool = get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            """
            INSERT INTO prompts (title, type, topic_category, year, difficulty, source_paper, body_text)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
            """,
            payload.title, payload.type, payload.topic_category, payload.year,
            payload.difficulty, payload.source_paper, payload.body_text,
        )
    return PromptOut(**dict(row))
