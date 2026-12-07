"""
SatyaCheck — Async Database Setup (SQLAlchemy + SQLite/PostgreSQL)
"""
import logging
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from app.core.config import settings

logger = logging.getLogger(__name__)

# Build engine kwargs — add connection pool settings for PostgreSQL
engine_kwargs: dict = {"echo": settings.DEBUG, "future": True}
if not settings.DATABASE_URL.startswith("sqlite"):
    engine_kwargs["pool_size"] = 10
    engine_kwargs["max_overflow"] = 20
    engine_kwargs["pool_pre_ping"] = True

engine = create_async_engine(settings.DATABASE_URL, **engine_kwargs)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


async def init_db():
    """Create all tables on startup and ensure new columns exist on SQLite."""
    from sqlalchemy import text
    async with engine.begin() as conn:
        from app.models import verification, candidate, incident, user, case  # noqa: F401
        await conn.run_sync(Base.metadata.create_all)
        if settings.DATABASE_URL.startswith("sqlite"):
            migrations = [
                ("verifications", "xai_payload", "TEXT"),
                ("verifications", "forensic_overlay", "TEXT"),
                ("candidates", "face_embedding", "JSON"),
                ("candidates", "voice_embedding", "JSON"),
            ]
            for table, col, col_type in migrations:
                res = await conn.execute(text(f"PRAGMA table_info({table})"))
                cols = {row[1] for row in res.fetchall()}
                if col not in cols:
                    await conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {col_type}"))
                    logger.info("Added column %s.%s", table, col)
    logger.info("Database initialized")


async def get_db():
    """Dependency: yields an async DB session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
