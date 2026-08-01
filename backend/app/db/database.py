import asyncpg
from app.core.config import settings

_pool: asyncpg.Pool | None = None


async def connect_db():
    global _pool
    _pool = await asyncpg.create_pool(dsn=settings.DATABASE_URL, min_size=1, max_size=10)


async def disconnect_db():
    global _pool
    if _pool:
        await _pool.close()


def get_pool() -> asyncpg.Pool:
    if _pool is None:
        raise RuntimeError("Database pool not initialized. Did startup run?")
    return _pool
