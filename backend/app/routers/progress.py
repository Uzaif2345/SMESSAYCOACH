from uuid import UUID

from fastapi import APIRouter, Depends

from app.db.database import get_pool
from app.core.deps import get_current_user

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.get("")
async def get_progress(user: dict = Depends(get_current_user)):
    """
    Returns score trend over time + a simple weak-area breakdown
    (average score per rubric dimension, lowest first).
    """
    pool = get_pool()
    user_id = UUID(user["sub"])

    async with pool.acquire() as conn:
        trend_rows = await conn.fetch(
            """
            SELECT s.submitted_at, f.overall_score
            FROM submissions s
            JOIN feedback_reports f ON f.submission_id = s.id
            WHERE s.user_id = $1
            ORDER BY s.submitted_at ASC
            """,
            user_id,
        )

        dimension_rows = await conn.fetch(
            """
            SELECT
                AVG(grammar_score) AS grammar_score,
                AVG(structure_score) AS structure_score,
                AVG(argument_score) AS argument_score,
                AVG(vocabulary_score) AS vocabulary_score,
                AVG(compression_score) AS compression_score,
                COUNT(*) AS total_submissions
            FROM feedback_reports f
            JOIN submissions s ON s.id = f.submission_id
            WHERE s.user_id = $1
            """,
            user_id,
        )

    dims = dict(dimension_rows[0]) if dimension_rows else {}
    total_submissions = dims.pop("total_submissions", 0)

    # Rank dimensions lowest-first to surface weak areas (skip nulls, e.g. compression for essays)
    weak_areas = sorted(
        ((k, float(v)) for k, v in dims.items() if v is not None),
        key=lambda kv: kv[1],
    )

    return {
        "score_trend": [{"date": r["submitted_at"], "overall_score": r["overall_score"]} for r in trend_rows],
        "weak_areas": [{"dimension": k, "average_score": v} for k, v in weak_areas],
        "total_submissions": total_submissions,
    }
