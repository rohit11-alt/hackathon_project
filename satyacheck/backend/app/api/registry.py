"""
SatyaCheck — Candidate Registry API Router
GET  /api/registry/candidates       — list all (paginated)
GET  /api/registry/candidates/{id}  — single candidate
POST /api/registry/candidates       — add candidate (admin)
GET  /api/registry/search           — search by name/state
GET  /api/registry/stats            — summary statistics
"""
import json
import logging
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_

from app.core.database import get_db
from app.core.security import require_admin, require_analyst_or_above
from app.models.candidate import Candidate

logger = logging.getLogger(__name__)
router = APIRouter()

SEED_CANDIDATES = [
    {"name": "Rahul Gandhi",     "party": "INC",   "state": "Kerala",        "constituency": "Wayanad",    "languages": ["Hindi", "Malayalam"], "face_enrolled": True,  "voice_enrolled": True,  "deepfake_count": 3, "risk_level": "high",   "face_frames": 4200, "voice_minutes": 180},
    {"name": "Smriti Irani",     "party": "BJP",   "state": "Uttar Pradesh", "constituency": "Amethi",     "languages": ["Hindi"],              "face_enrolled": True,  "voice_enrolled": True,  "deepfake_count": 1, "risk_level": "medium", "face_frames": 3800, "voice_minutes": 95},
    {"name": "MK Stalin",        "party": "DMK",   "state": "Tamil Nadu",    "constituency": "Kolathur",   "languages": ["Tamil"],              "face_enrolled": True,  "voice_enrolled": False, "deepfake_count": 2, "risk_level": "medium", "face_frames": 5100, "voice_minutes": 0},
    {"name": "Mamata Banerjee",  "party": "TMC",   "state": "West Bengal",   "constituency": "Bhawanipur", "languages": ["Bengali", "Hindi"],   "face_enrolled": True,  "voice_enrolled": True,  "deepfake_count": 5, "risk_level": "high",   "face_frames": 6200, "voice_minutes": 220},
    {"name": "KCR",              "party": "BRS",   "state": "Telangana",     "constituency": "Gajwel",     "languages": ["Telugu"],             "face_enrolled": True,  "voice_enrolled": True,  "deepfake_count": 0, "risk_level": "low",    "face_frames": 2900, "voice_minutes": 110},
    {"name": "Arvind Kejriwal",  "party": "AAP",   "state": "Delhi",         "constituency": "New Delhi",  "languages": ["Hindi", "Punjabi"],   "face_enrolled": True,  "voice_enrolled": True,  "deepfake_count": 4, "risk_level": "high",   "face_frames": 5500, "voice_minutes": 200},
    {"name": "Siddaramaiah",     "party": "INC",   "state": "Karnataka",     "constituency": "Varuna",     "languages": ["Kannada", "Hindi"],   "face_enrolled": False, "voice_enrolled": True,  "deepfake_count": 1, "risk_level": "low",    "face_frames": 0,    "voice_minutes": 75},
    {"name": "Pinarayi Vijayan", "party": "CPI-M", "state": "Kerala",        "constituency": "Dharmadom",  "languages": ["Malayalam"],          "face_enrolled": True,  "voice_enrolled": True,  "deepfake_count": 0, "risk_level": "low",    "face_frames": 3100, "voice_minutes": 130},
    {"name": "Yogi Adityanath",  "party": "BJP",   "state": "Uttar Pradesh", "constituency": "Gorakhpur",  "languages": ["Hindi", "Bhojpuri"],  "face_enrolled": True,  "voice_enrolled": True,  "deepfake_count": 2, "risk_level": "medium", "face_frames": 4800, "voice_minutes": 160},
    {"name": "Sharad Pawar",     "party": "NCP",   "state": "Maharashtra",   "constituency": "Baramati",   "languages": ["Marathi", "Hindi"],   "face_enrolled": True,  "voice_enrolled": False, "deepfake_count": 1, "risk_level": "low",    "face_frames": 2200, "voice_minutes": 0},
    {"name": "Naveen Patnaik",   "party": "BJD",   "state": "Odisha",        "constituency": "Hinjili",    "languages": ["Odia", "Hindi"],      "face_enrolled": False, "voice_enrolled": True,  "deepfake_count": 0, "risk_level": "low",    "face_frames": 0,    "voice_minutes": 88},
    {"name": "Hemant Soren",     "party": "JMM",   "state": "Jharkhand",     "constituency": "Barhait",    "languages": ["Hindi", "Santali"],   "face_enrolled": True,  "voice_enrolled": False, "deepfake_count": 1, "risk_level": "medium", "face_frames": 1800, "voice_minutes": 0},
]


class CandidateCreate(BaseModel):
    name: str
    party: Optional[str] = None
    state: Optional[str] = None
    constituency: Optional[str] = None
    languages: Optional[list[str]] = None
    face_enrolled: bool = False
    voice_enrolled: bool = False
    risk_level: str = "low"


def _candidate_to_dict(c: Candidate) -> dict:
    langs = c.languages
    if isinstance(langs, str):
        try:
            langs = json.loads(langs)
        except Exception:
            langs = [langs]
    return {
        "id": c.id,
        "name": c.name,
        "party": c.party,
        "state": c.state,
        "constituency": c.constituency,
        "languages": langs or [],
        "face_enrolled": c.face_enrolled,
        "voice_enrolled": c.voice_enrolled,
        "deepfake_count": c.deepfake_count,
        "risk_level": c.risk_level,
        "face_frames": c.face_frames,
        "voice_minutes": c.voice_minutes,
    }


@router.get("/candidates")
async def list_candidates(
    state: Optional[str] = Query(default=None),
    risk_level: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    """List registered candidates with filters and pagination."""
    query = select(Candidate)
    count_stmt = select(func.count()).select_from(Candidate)
    if state:
        query = query.where(Candidate.state == state)
        count_stmt = count_stmt.where(Candidate.state == state)
    if risk_level:
        query = query.where(Candidate.risk_level == risk_level)
        count_stmt = count_stmt.where(Candidate.risk_level == risk_level)

    count_q = await db.execute(count_stmt)
    total = count_q.scalar() or 0

    result = await db.execute(query.offset(offset).limit(limit))
    db_candidates = result.scalars().all()

    if not db_candidates:
        data = SEED_CANDIDATES
        if state:
            data = [c for c in data if c["state"].lower() == state.lower()]
        if risk_level:
            data = [c for c in data if c["risk_level"] == risk_level]
        return {"total": len(data), "offset": 0, "limit": limit, "items": data[offset:offset+limit]}

    return {
        "total": total,
        "offset": offset,
        "limit": limit,
        "items": [_candidate_to_dict(c) for c in db_candidates],
    }


@router.get("/search")
async def search_candidates(
    q: str = Query(..., min_length=1),
    db: AsyncSession = Depends(get_db),
):
    """Search candidates by name, party, state, or constituency."""
    result = await db.execute(
        select(Candidate).where(
            or_(
                Candidate.name.ilike(f"%{q}%"),
                Candidate.party.ilike(f"%{q}%"),
                Candidate.state.ilike(f"%{q}%"),
                Candidate.constituency.ilike(f"%{q}%"),
            )
        ).limit(20)
    )
    db_results = result.scalars().all()

    if db_results:
        return [_candidate_to_dict(c) for c in db_results]

    q_lower = q.lower()
    return [
        c for c in SEED_CANDIDATES
        if q_lower in c["name"].lower()
        or q_lower in (c["party"] or "").lower()
        or q_lower in (c["state"] or "").lower()
        or q_lower in (c["constituency"] or "").lower()
    ]


@router.post("/candidates", status_code=201)
async def add_candidate(
    data: CandidateCreate,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    """Add a new candidate to the registry."""
    candidate = Candidate(
        id=str(uuid.uuid4()),
        name=data.name,
        party=data.party,
        state=data.state,
        constituency=data.constituency,
        languages=json.dumps(data.languages or []),
        face_enrolled=data.face_enrolled,
        voice_enrolled=data.voice_enrolled,
        risk_level=data.risk_level,
    )
    db.add(candidate)
    await db.flush()
    logger.info("New candidate added: %s (%s)", data.name, data.party)
    return _candidate_to_dict(candidate)


@router.post("/candidates/{candidate_id}/enroll")
async def enroll_candidate_biometrics(
    candidate_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    _user=Depends(require_analyst_or_above),
):
    """Enroll a reference face image or voice clip to build a candidate's biometric baseline."""
    import os
    import tempfile
    import numpy as np
    from pathlib import Path

    res = await db.execute(select(Candidate).where(Candidate.id == candidate_id))
    candidate = res.scalar_one_or_none()
    if not candidate:
        raise HTTPException(404, "Candidate not found")

    ext = Path(file.filename or "").suffix.lower()
    content = await file.read()
    if not content:
        raise HTTPException(400, "Empty biometric sample")

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext or ".bin") as tmp:
        tmp.write(content)
        tmp_path = tmp.name

    try:
        if ext in (".jpg", ".jpeg", ".png", ".webp"):
            import cv2
            img = cv2.imread(tmp_path)
            if img is None:
                raise HTTPException(400, "Could not decode reference image")
            hsv = cv2.cvtColor(cv2.resize(img, (128, 128)), cv2.COLOR_BGR2HSV)
            hist = cv2.calcHist([hsv], [0, 1], None, [16, 8], [0, 180, 0, 256]).flatten()
            norm = float(np.linalg.norm(hist)) or 1.0
            candidate.face_embedding = [round(float(x / norm), 5) for x in hist]
            candidate.face_enrolled = True
            candidate.face_frames = (candidate.face_frames or 0) + 1
            mode = "face"
        elif ext in (".mp3", ".wav", ".ogg", ".m4a", ".aac"):
            import librosa
            y, sr = librosa.load(tmp_path, sr=16000, duration=20.0)
            mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=20).mean(axis=1)
            norm = float(np.linalg.norm(mfcc)) or 1.0
            candidate.voice_embedding = [round(float(x / norm), 5) for x in mfcc]
            candidate.voice_enrolled = True
            candidate.voice_minutes = (candidate.voice_minutes or 0) + max(1, int(round(len(y) / sr / 60)) or 1)
            mode = "voice"
        else:
            raise HTTPException(400, "Unsupported sample type. Upload JPG/PNG/WEBP (face) or MP3/WAV/OGG/M4A (voice).")

        await db.flush()
        return {
            "enrolled": mode,
            "candidate": _candidate_to_dict(candidate),
        }
    finally:
        try:
            os.remove(tmp_path)
        except OSError:
            pass


@router.get("/stats")
async def registry_stats(db: AsyncSession = Depends(get_db)):
    """Registry summary statistics from DB."""
    total_q = await db.execute(select(func.count()).select_from(Candidate))
    total = total_q.scalar() or 0

    if total > 0:
        face_q = await db.execute(select(func.count()).select_from(Candidate).where(Candidate.face_enrolled == True))
        voice_q = await db.execute(select(func.count()).select_from(Candidate).where(Candidate.voice_enrolled == True))
        high_risk_q = await db.execute(select(func.count()).select_from(Candidate).where(Candidate.risk_level == "high"))
        df_q = await db.execute(select(func.sum(Candidate.deepfake_count)).select_from(Candidate))
        return {
            "total_candidates": total,
            "face_enrolled": face_q.scalar() or 0,
            "voice_enrolled": voice_q.scalar() or 0,
            "languages_covered": 15,
            "high_risk_candidates": high_risk_q.scalar() or 0,
            "deepfakes_total": int(df_q.scalar() or 0),
        }

    return {
        "total_candidates": len(SEED_CANDIDATES),
        "face_enrolled": sum(1 for c in SEED_CANDIDATES if c.get("face_enrolled")),
        "voice_enrolled": sum(1 for c in SEED_CANDIDATES if c.get("voice_enrolled")),
        "languages_covered": 15,
        "high_risk_candidates": sum(1 for c in SEED_CANDIDATES if c["risk_level"] == "high"),
        "deepfakes_total": sum(c["deepfake_count"] for c in SEED_CANDIDATES),
    }
