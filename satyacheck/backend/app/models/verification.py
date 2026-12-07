"""
SatyaCheck — Verification ORM Model
"""
from sqlalchemy import Column, String, Float, DateTime, Text, Integer, Boolean
from sqlalchemy.sql import func
import uuid
from app.core.database import Base


class Verification(Base):
    __tablename__ = "verifications"

    id             = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    created_at     = Column(DateTime(timezone=True), server_default=func.now())

    # Input
    file_name      = Column(String, nullable=True)
    file_type      = Column(String, nullable=True)   # video | audio | image
    language       = Column(String, nullable=True)
    source         = Column(String, default="web")   # web | whatsapp | api

    # Result
    verdict        = Column(String, nullable=True)   # DEEPFAKE | AUTHENTIC | SUSPICIOUS
    confidence     = Column(Float, nullable=True)    # 0.0 – 1.0

    # Sub-scores
    facial_score   = Column(Float, nullable=True)
    audio_score    = Column(Float, nullable=True)
    lipsync_score  = Column(Float, nullable=True)
    blink_score    = Column(Float, nullable=True)

    # Forensic artifacts (stored as JSON string)
    artifacts_detected = Column(Text, nullable=True)
    xai_payload        = Column(Text, nullable=True)   # JSON list of per-frame/audio XAI anomalies
    forensic_overlay   = Column(Text, nullable=True)   # Base64 ELA/face-box heatmap overlay

    # Meta
    subject_name   = Column(String, nullable=True)
    constituency   = Column(String, nullable=True)
    state          = Column(String, nullable=True)
    is_reported    = Column(Boolean, default=False)
    report_notes   = Column(Text, nullable=True)

    # Content hash for deduplication
    perceptual_hash = Column(String, nullable=True, index=True)
