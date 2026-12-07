"""
SatyaCheck Backend — FastAPI Application Entry Point
"""
import asyncio
import logging
import os
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse

try:
    from slowapi import Limiter, _rate_limit_exceeded_handler
    from slowapi.util import get_remote_address
    from slowapi.errors import RateLimitExceeded
    from slowapi.middleware import SlowAPIMiddleware
    SLOWAPI_AVAILABLE = True
except ImportError:
    SLOWAPI_AVAILABLE = False

from app.core.config import settings, BASE_DIR
from app.core.database import init_db
from app.core.security import get_current_user, get_optional_user
from app.api import detect, dashboard, whatsapp, registry, viral, auth, cases, chat

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

if SLOWAPI_AVAILABLE:
    limiter = Limiter(key_func=get_remote_address, default_limits=["200/minute"])
else:
    limiter = None


def _cleanup_old_uploads() -> int:
    """Remove uploaded media older than UPLOAD_RETENTION_HOURS."""
    upload_dir = settings.UPLOAD_DIR
    if not os.path.isdir(upload_dir):
        return 0
    cutoff = time.time() - max(1, settings.UPLOAD_RETENTION_HOURS) * 3600
    removed = 0
    for entry in os.scandir(upload_dir):
        try:
            if entry.is_file() and entry.stat().st_mtime < cutoff:
                os.remove(entry.path)
                removed += 1
        except OSError:
            pass
    if removed:
        logger.info("Cleaned up %d expired upload file(s) from %s", removed, upload_dir)
    return removed


async def _periodic_upload_cleanup():
    while True:
        await asyncio.sleep(3600)
        _cleanup_old_uploads()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await _seed_default_users()
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(BASE_DIR / "models", exist_ok=True)
    _cleanup_old_uploads()
    cleanup_task = asyncio.create_task(_periodic_upload_cleanup())
    if settings.APP_ENV == "production" and "CHANGE-THIS" in settings.SECRET_KEY:
        logger.warning("SECURITY WARNING: Default SECRET_KEY is in use. Set a strong SECRET_KEY in .env!")
    logger.info("SatyaCheck API started — %s mode", settings.APP_ENV)
    try:
        yield
    finally:
        cleanup_task.cancel()
        logger.info("SatyaCheck API shutting down")


async def _seed_default_users():
    """Create default admin/analyst/viewer users if they do not exist."""
    from app.core.database import AsyncSessionLocal
    from app.core.security import hash_password
    from app.models.user import User
    from sqlalchemy import select

    defaults = [
        {"email": "admin@satyacheck.in", "name": "System Admin", "password": "Admin@SatyaCheck2026!", "role": "admin", "designation": "Chief Electoral Officer", "state": "Maharashtra", "avatar": "SA"},
        {"email": "chowdhuryrohit1011@gmail.com", "name": "Rohit Chowdhury", "password": "Admin@123", "role": "admin", "designation": "Chief Electoral Officer", "state": "Maharashtra", "avatar": "RC"},
        {"email": "analyst@eci.gov.in", "name": "Rahul Verma", "password": "Analyst@123", "role": "analyst", "designation": "Senior Forensic Analyst", "state": "Uttar Pradesh", "avatar": "RV"},
        {"email": "viewer@gmail.com", "name": "Souvik Saha", "password": "Viewer@123", "role": "viewer", "designation": "Citizen", "state": "Delhi", "avatar": "SS"},
        {"email": "viewer@eci.gov.in", "name": "ECI Viewer", "password": "Viewer@ECI2026!", "role": "viewer", "designation": "Observer", "state": "Delhi", "avatar": "EV"},
    ]

    async with AsyncSessionLocal() as db:
        existing_q = await db.execute(select(User.email))
        existing_emails = {row[0] for row in existing_q.all()}
        added = 0
        for d in defaults:
            if d["email"] in existing_emails:
                continue
            user = User(
                email=d["email"], name=d["name"],
                password_hash=hash_password(d["password"]),
                role=d["role"], designation=d["designation"],
                state=d["state"], avatar=d["avatar"],
            )
            db.add(user)
            added += 1
        if added:
            await db.commit()
            logger.info("Seeded %d default user(s).", added)


app = FastAPI(
    title="SatyaCheck API",
    description="Real-Time Deepfake Election Content Detection for India",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else "/docs",   # Available for testing
    redoc_url="/redoc" if settings.DEBUG else None,
)

if SLOWAPI_AVAILABLE and limiter:
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
    app.add_middleware(SlowAPIMiddleware)

# ── CORS — only allow configured origins ──────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "X-Requested-With"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth.router,      prefix="/api/auth",      tags=["Authentication"])
app.include_router(detect.router,    prefix="/api/detect",    tags=["Detection"],      dependencies=[Depends(get_optional_user)])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"],      dependencies=[Depends(get_current_user)])
app.include_router(whatsapp.router,  prefix="/api/whatsapp",  tags=["WhatsApp"])       # webhook has own validation
app.include_router(registry.router,  prefix="/api/registry",  tags=["Registry"],       dependencies=[Depends(get_current_user)])
app.include_router(viral.router,     prefix="/api/viral",     tags=["Viral Tracker"],  dependencies=[Depends(get_current_user)])
app.include_router(cases.router,     prefix="/api/cases",     tags=["Cases"],          dependencies=[Depends(get_current_user)])
app.include_router(chat.router,      prefix="/api/chat",      tags=["SatyaBot"],       dependencies=[Depends(get_optional_user)])


@app.get("/")
async def root():
    return {"name": "SatyaCheck API", "version": "1.0.0", "status": "running"}


@app.get("/api/events/stream", tags=["Live Events"])
async def stream_events():
    """Server-Sent Events (SSE) stream for live deepfake & incident notifications."""
    from app.core.events import event_bus
    return StreamingResponse(
        event_bus.subscribe(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/health")
@app.get("/api/health")
async def health():
    """Health check with dependency status."""
    from app.core.database import engine
    from sqlalchemy import text
    db_ok = False
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        db_ok = True
    except Exception as exc:
        logger.error("DB health check failed: %s", exc)

    return {
        "status": "ok" if db_ok else "degraded",
        "database": "ok" if db_ok else "error",
        "version": "1.0.0",
    }
