"""
SatyaCheck — Case Management API Router
GET   /api/cases                  — list all cases
POST  /api/cases                  — create a new case
PATCH /api/cases/{id}/status      — update case status
POST  /api/cases/{id}/notes       — append an analyst note
"""
import json
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user, require_analyst_or_above
from app.models.case import Case

router = APIRouter()


class CaseCreate(BaseModel):
    type: str = "Deepfake Video"
    platform: str = "WhatsApp"
    constituency: Optional[str] = None
    state: Optional[str] = None
    status: str = "open"
    priority: str = "medium"
    subject: Optional[str] = None
    confidence: float = 0.0
    assignedTo: Optional[str] = None
    assignedName: Optional[str] = None
    description: Optional[str] = None
    evidence: list[str] = []
    verificationId: Optional[str] = None
    itAct: str = "66D"


class CaseStatusUpdate(BaseModel):
    status: str


class CaseNoteCreate(BaseModel):
    note: str


def _case_to_dict(c: Case) -> dict:
    try:
        evidence = json.loads(c.evidence_json or "[]")
    except Exception:
        evidence = []
    try:
        notes = json.loads(c.notes_json or "[]")
    except Exception:
        notes = []
    return {
        "id": c.id,
        "type": c.case_type,
        "platform": c.platform,
        "constituency": c.constituency,
        "state": c.state,
        "status": c.status,
        "priority": c.priority,
        "subject": c.subject,
        "confidence": c.confidence,
        "assignedTo": c.assigned_to,
        "assignedName": c.assigned_name,
        "createdAt": c.created_at.isoformat() if c.created_at else None,
        "updatedAt": c.updated_at.isoformat() if c.updated_at else None,
        "description": c.description,
        "evidence": evidence,
        "notes": notes,
        "verificationId": c.verification_id,
        "itAct": c.it_act,
    }


@router.get("")
async def list_cases(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Case).order_by(desc(Case.created_at)))
    return [_case_to_dict(c) for c in res.scalars().all()]


@router.post("", status_code=201)
async def create_case(
    payload: CaseCreate,
    db: AsyncSession = Depends(get_db),
    _user=Depends(require_analyst_or_above),
):
    case_id = f"CASE-{str(uuid.uuid4())[:6].upper()}"
    c = Case(
        id=case_id,
        case_type=payload.type,
        platform=payload.platform,
        constituency=payload.constituency,
        state=payload.state,
        status=payload.status,
        priority=payload.priority,
        subject=payload.subject,
        confidence=payload.confidence,
        assigned_to=payload.assignedTo,
        assigned_name=payload.assignedName,
        description=payload.description,
        evidence_json=json.dumps(payload.evidence),
        notes_json="[]",
        verification_id=payload.verificationId,
        it_act=payload.itAct,
    )
    db.add(c)
    await db.commit()
    await db.refresh(c)
    return _case_to_dict(c)


@router.patch("/{case_id}/status")
async def update_case_status(
    case_id: str,
    payload: CaseStatusUpdate,
    db: AsyncSession = Depends(get_db),
    _user=Depends(require_analyst_or_above),
):
    res = await db.execute(select(Case).where(Case.id == case_id))
    c = res.scalar_one_or_none()
    if not c:
        raise HTTPException(404, "Case not found")
    c.status = payload.status
    await db.commit()
    await db.refresh(c)
    return _case_to_dict(c)


@router.post("/{case_id}/notes")
async def add_case_note(
    case_id: str,
    payload: CaseNoteCreate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    res = await db.execute(select(Case).where(Case.id == case_id))
    c = res.scalar_one_or_none()
    if not c:
        raise HTTPException(404, "Case not found")
    try:
        notes = json.loads(c.notes_json or "[]")
    except Exception:
        notes = []
    notes.append({
        "author": getattr(current_user, "name", "Analyst"),
        "role": getattr(current_user, "role", "analyst"),
        "text": payload.note.strip(),
        "ts": datetime.now(timezone.utc).isoformat(),
    })
    c.notes_json = json.dumps(notes)
    await db.commit()
    await db.refresh(c)
    return _case_to_dict(c)
