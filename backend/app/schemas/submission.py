from pydantic import BaseModel
from typing import Optional, Any
from uuid import UUID
from datetime import datetime


class SubmissionCreate(BaseModel):
    prompt_id: UUID
    type: str  # "essay" or "precis"
    content: str


class SubmissionOut(BaseModel):
    id: UUID
    user_id: UUID
    prompt_id: UUID
    type: str
    content: str
    word_count: int
    submitted_at: datetime


class FeedbackReportOut(BaseModel):
    id: UUID
    submission_id: UUID
    grammar_score: Optional[float]
    structure_score: Optional[float]
    argument_score: Optional[float]
    vocabulary_score: Optional[float]
    compression_score: Optional[float]
    overall_score: Optional[float]
    feedback_json: Any
    generated_at: datetime


class SubmissionWithFeedback(BaseModel):
    submission: SubmissionOut
    feedback_report: FeedbackReportOut
