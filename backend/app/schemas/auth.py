from pydantic import BaseModel, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    exam_type: Optional[str] = None  # "CSS" or "PMS"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: UUID
    name: str
    email: EmailStr
    role: str
    exam_type: Optional[str]
    created_at: Optional[datetime] = None


class TokenResponse(BaseModel):
    user: UserOut
    token: str
