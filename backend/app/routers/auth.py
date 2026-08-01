from fastapi import APIRouter, HTTPException, status

from app.db.database import get_pool
from app.core.security import hash_password, verify_password, create_access_token
from app.schemas.auth import RegisterRequest, LoginRequest, TokenResponse, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest):
    pool = get_pool()
    async with pool.acquire() as conn:
        existing = await conn.fetchrow("SELECT id FROM users WHERE email = $1", payload.email)
        if existing:
            raise HTTPException(status_code=409, detail="An account with this email already exists")

        password_hash = hash_password(payload.password)

        row = await conn.fetchrow(
            """
            INSERT INTO users (name, email, password_hash, exam_type)
            VALUES ($1, $2, $3, $4)
            RETURNING id, name, email, role, exam_type, created_at
            """,
            payload.name, payload.email, password_hash, payload.exam_type,
        )

    user = UserOut(**dict(row))
    token = create_access_token({"sub": str(user.id), "role": user.role, "exam_type": user.exam_type})
    return TokenResponse(user=user, token=token)


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest):
    pool = get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow("SELECT * FROM users WHERE email = $1", payload.email)

    if not row or not verify_password(payload.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user = UserOut(
        id=row["id"], name=row["name"], email=row["email"],
        role=row["role"], exam_type=row["exam_type"], created_at=row["created_at"],
    )
    token = create_access_token({"sub": str(user.id), "role": user.role, "exam_type": user.exam_type})
    return TokenResponse(user=user, token=token)
