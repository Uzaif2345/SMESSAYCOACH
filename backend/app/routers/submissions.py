from uuid import UUID
import json

from fastapi import APIRouter, Depends, HTTPException

from app.db.database import get_pool
from app.core.deps import get_current_user
from app.schemas.submission import SubmissionCreate, SubmissionWithFeedback
from app.services.feedback_engine import generate_feedback

router = APIRouter(prefix="/api/submissions", tags=["submissions"])

WORD_COUNT_LIMITS = {
    "essay": (400, 2500),
    "precis": (50, 400),
}


def count_words(text: str) -> int:
    return len(text.strip().split())


@router.post("", response_model=SubmissionWithFeedback, status_code=201)
async def create_submission(payload: SubmissionCreate, user: dict = Depends(get_current_user)):
    if payload.type not in ("essay", "precis"):
        raise HTTPException(status_code=400, detail='type must be "essay" or "precis"')

    word_count = count_words(payload.content)
    min_words, max_words = WORD_COUNT_LIMITS[payload.type]
    if not (min_words <= word_count <= max_words):
        raise HTTPException(
            status_code=422,
            detail=f"Word count out of range for {payload.type}. Got {word_count}, expected between {min_words} and {max_words}.",
        )

    pool = get_pool()
    async with pool.acquire() as conn:
        prompt = await conn.fetchrow("SELECT * FROM prompts WHERE id = $1", payload.prompt_id)
        if not prompt:
            raise HTTPException(status_code=404, detail="Prompt not found")

        submission_row = await conn.fetchrow(
            """
            INSERT INTO submissions (user_id, prompt_id, type, content, word_count)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
            """,
            UUID(user["sub"]), payload.prompt_id, payload.type, payload.content, word_count,
        )

        # Run the AI Feedback Engine (see app/services/feedback_engine.py)
        try:
            feedback = generate_feedback(
                submission_type=payload.type,
                submission_content=payload.content,
                prompt_title=prompt["title"],
                prompt_body=prompt["body_text"],
            )
        except Exception as exc:
            raise HTTPException(
                status_code=502,
                detail=f"AI Feedback Engine failed to generate a report: {exc}",
            )

        feedback_row = await conn.fetchrow(
            """
            INSERT INTO feedback_reports
                (submission_id, grammar_score, structure_score, argument_score,
                 vocabulary_score, compression_score, overall_score, feedback_json)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *
            """,
            submission_row["id"],
            feedback["grammar_score"], feedback["structure_score"], feedback["argument_score"],
            feedback["vocabulary_score"], feedback["compression_score"], feedback["overall_score"],
            json.dumps(feedback["details"]),
        )

    return SubmissionWithFeedback(
        submission=dict(submission_row),
        feedback_report={**dict(feedback_row), "feedback_json": feedback["details"]},
    )


@router.get("/{submission_id}")
async def get_submission(submission_id: UUID, user: dict = Depends(get_current_user)):
    pool = get_pool()
    async with pool.acquire() as conn:
        submission = await conn.fetchrow(
            "SELECT * FROM submissions WHERE id = $1 AND user_id = $2",
            submission_id, UUID(user["sub"]),
        )
        if not submission:
            raise HTTPException(status_code=404, detail="Submission not found")

        feedback = await conn.fetchrow(
            "SELECT * FROM feedback_reports WHERE submission_id = $1",
            submission_id,
        )

    feedback_dict = None
    if feedback:
        feedback_dict = dict(feedback)
        raw_json = feedback_dict.get("feedback_json")
        if isinstance(raw_json, str):
            feedback_dict["feedback_json"] = json.loads(raw_json)

    return {
        "submission": dict(submission),
        "feedback_report": feedback_dict,
    }


@router.get("")
async def list_my_submissions(user: dict = Depends(get_current_user)):
    pool = get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            """
            SELECT s.*, f.overall_score, f.generated_at
            FROM submissions s
            LEFT JOIN feedback_reports f ON f.submission_id = s.id
            WHERE s.user_id = $1
            ORDER BY s.submitted_at DESC
            """,
            UUID(user["sub"]),
        )
    return [dict(r) for r in rows]
