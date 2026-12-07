"""
SatyaCheck — Candidate Registry ORM Model
"""
from sqlalchemy import Column, String, Boolean, Integer, DateTime, JSON
from sqlalchemy.sql import func
import uuid
from app.core.database import Base


class Candidate(Base):
    __tablename__ = "candidates"

    id              = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
    updated_at      = Column(DateTime(timezone=True), onupdate=func.now())

    # Identity
    name            = Column(String, nullable=False, index=True)
    party           = Column(String, nullable=True)
    state           = Column(String, nullable=True)
    constituency    = Column(String, nullable=True)
    position        = Column(String, nullable=True)   # MP | MLA | CM | PM

    # Languages
    languages       = Column(JSON, default=list)      # ["Hindi", "Bhojpuri"]
    dialects        = Column(JSON, default=list)

    # Biometric Registry
    face_enrolled   = Column(Boolean, default=False)
    voice_enrolled  = Column(Boolean, default=False)
    face_frames     = Column(Integer, default=0)      # number of indexed frames
    voice_minutes   = Column(Integer, default=0)      # minutes of audio indexed
    face_embedding  = Column(JSON, nullable=True)     # normalized facial signature vector
    voice_embedding = Column(JSON, nullable=True)     # normalized MFCC voice signature vector

    # Deepfake incident count
    deepfake_count  = Column(Integer, default=0)
    risk_level      = Column(String, default="low")   # low | medium | high

    # ECI data
    eci_candidate_id = Column(String, nullable=True)
    eci_verified     = Column(Boolean, default=False)
