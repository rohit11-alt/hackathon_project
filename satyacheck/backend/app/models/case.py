"""
SatyaCheck — Case ORM Model
"""
import uuid
from sqlalchemy import Column, String, DateTime, Text, Float
from sqlalchemy.sql import func
from app.core.database import Base


class Case(Base):
    __tablename__ = "cases"

    id              = Column(String, primary_key=True, default=lambda: f"CASE-{str(uuid.uuid4())[:6].upper()}")
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
    updated_at      = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    case_type       = Column(String, nullable=False, default="Deepfake Video")
    platform        = Column(String, nullable=False, default="WhatsApp")
    constituency    = Column(String, nullable=True)
    state           = Column(String, nullable=True)
    status          = Column(String, nullable=False, default="open")       # open | investigating | escalated | closed
    priority        = Column(String, nullable=False, default="medium")     # low | medium | high | critical
    subject         = Column(String, nullable=True)
    confidence      = Column(Float, default=0.0)
    assigned_to     = Column(String, nullable=True)
    assigned_name   = Column(String, nullable=True)
    description     = Column(Text, nullable=True)
    evidence_json   = Column(Text, default="[]")
    notes_json      = Column(Text, default="[]")
    verification_id = Column(String, nullable=True)
    it_act          = Column(String, default="66D")
