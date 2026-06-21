"""
Application configuration via pydantic-settings.
Values are read from the .env file or environment variables.
"""

from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import List


class Settings(BaseSettings):
    # ── App ───────────────────────────────────────────────
    APP_NAME: str = "InterviewAI"
    APP_ENV: str = "development"
    DEBUG: bool = True

    # ── Security ──────────────────────────────────────────
    SECRET_KEY: str = "change-me-to-something-secure"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # ── Database ──────────────────────────────────────────
    DATABASE_URL: str = "postgresql://postgres:password@localhost:5432/interviewai"

    # ── AI providers ──────────────────────────────────────
    GOOGLE_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    OPENROUTER_API_KEY: str = ""

    # ── File storage ──────────────────────────────────────
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE_MB: int = 10

    # ── CORS ──────────────────────────────────────────────
    ALLOWED_ORIGINS: str = ""
    FRONTEND_URL: str = "http://localhost:5173"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


settings = Settings()
