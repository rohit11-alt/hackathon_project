"""
SatyaCheck — Application Configuration
Reads from .env file using pydantic-settings
"""
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional
from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "SatyaCheck"
    APP_ENV: str = "production"
    SECRET_KEY: str = "CHANGE-THIS-SECRET-KEY-IN-DOT-ENV-PRODUCTION"
    DEBUG: bool = False

    # JWT
    ACCESS_TOKEN_EXPIRE_HOURS: int = 8

    # Database — defaults to SQLite for local dev; set DATABASE_URL in .env for PostgreSQL
    DATABASE_URL: str = f"sqlite+aiosqlite:///{str(BASE_DIR / 'satyacheck.db').replace(os.sep, '/')}"

    # Twilio WhatsApp
    TWILIO_ACCOUNT_SID: Optional[str] = None
    TWILIO_AUTH_TOKEN: Optional[str] = None
    TWILIO_WHATSAPP_NUMBER: str = "whatsapp:+14155238886"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # CORS — set this to your actual frontend domain in production
    FRONTEND_URL: str = "http://localhost:5173"
    ALLOWED_ORIGINS: str = ""  # comma-separated extra origins

    # File Upload
    MAX_UPLOAD_SIZE_MB: int = 100
    UPLOAD_DIR: str = str(BASE_DIR / "uploads")
    UPLOAD_RETENTION_HOURS: int = 24

    # Optional LLM for SatyaBot (get a free key from Google AI Studio)
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-3.8-flash"

    # Model paths
    VIDEO_MODEL_PATH: str = str(BASE_DIR / "models" / "video_deepfake_model")
    AUDIO_MODEL_PATH: str = str(BASE_DIR / "models" / "audio_deepfake_model")

    # Email / SMTP (for ECI Command Cyber Alert dispatch)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    SMTP_FROM: Optional[str] = None
    SMTP_USE_TLS: bool = True

    def get_allowed_origins(self) -> list[str]:
        base = [self.FRONTEND_URL, "http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"]
        if self.ALLOWED_ORIGINS:
            base += [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]
        return list(set(base))


settings = Settings()
