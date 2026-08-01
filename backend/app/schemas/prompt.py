from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime


class PromptCreate(BaseModel):
    title: str
    type: str  # "essay" or "precis"
    topic_category: Optional[UUID] = None
    year: Optional[int] = None
    difficulty: Optional[str] = None  # "easy" | "medium" | "hard"
    source_paper: Optional[str] = None
    body_text: str


class PromptOut(BaseModel):
    id: UUID
    title: str
    type: str
    topic_category: Optional[UUID]
    year: Optional[int]
    difficulty: Optional[str]
    source_paper: Optional[str]
    body_text: str
    created_at: datetime
