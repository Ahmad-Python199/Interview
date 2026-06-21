"""
Resume upload and AI analysis route.
  POST /resume/upload  – multipart upload, text extraction, AI skill parsing
  GET  /resume/        – list user's resumes
  GET  /resume/{id}    – get resume details
"""

from __future__ import annotations

import logging
import os
import uuid
from pathlib import Path

import aiofiles
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.models import Resume, User
from app.schemas.schemas import ResumeOut
from app.utils.helpers import extract_text_from_file, analyze_resume_with_ai

logger = logging.getLogger(__name__)
router = APIRouter()

_ALLOWED_TYPES = {
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
}


# ── POST /resume/upload ───────────────────────────────────────────────────────
@router.post(
    "/upload",
    response_model=ResumeOut,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a resume (PDF / DOCX / TXT) for AI analysis",
)
async def upload_resume(
    request: Request,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # ── Validate file type ────────────────────────────────────────────────────
    if file.content_type not in _ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type: {file.content_type}. Upload PDF, DOCX, or TXT.",
        )

    # ── Validate file size ────────────────────────────────────────────────────
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    contents = await file.read()
    if len(contents) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )

    # ── Save to disk ──────────────────────────────────────────────────────────
    upload_dir = Path(settings.UPLOAD_DIR) / "resumes" / str(current_user.id)
    upload_dir.mkdir(parents=True, exist_ok=True)

    ext = Path(file.filename or "resume.pdf").suffix.lower()
    filename = f"{uuid.uuid4().hex}{ext}"
    file_path = upload_dir / filename

    async with aiofiles.open(file_path, "wb") as f:
        await f.write(contents)

    file_url = f"/uploads/resumes/{current_user.id}/{filename}"

    # ── Extract text ──────────────────────────────────────────────────────────
    raw_text = extract_text_from_file(file_path, file.content_type)

    # ── AI analysis ───────────────────────────────────────────────────────────
    api_key = request.headers.get("x-user-api-key")
    analysis = await analyze_resume_with_ai(raw_text, api_key=api_key)

    # ── Persist ───────────────────────────────────────────────────────────────
    resume = Resume(
        user_id=current_user.id,
        file_url=file_url,
        original_filename=file.filename,
        skills={"list": analysis.get("skills", [])},
        experience_years=analysis.get("experience_years"),
        education=analysis.get("education"),
        raw_text=raw_text[:5000],   # store first 5 k chars
        score=analysis.get("score", 70.0),
        analysis=analysis,
    )
    db.add(resume)
    await db.flush()
    await db.refresh(resume)
    logger.info("Resume %s uploaded for user %s", resume.id, current_user.id)
    return ResumeOut.model_validate(resume)


# ── GET /resume/ ──────────────────────────────────────────────────────────────
@router.get("/", response_model=list[ResumeOut])
async def list_resumes(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Resume)
        .where(Resume.user_id == current_user.id)
        .order_by(Resume.created_at.desc())
    )
    return [ResumeOut.model_validate(r) for r in result.scalars().all()]


# ── GET /resume/{id} ──────────────────────────────────────────────────────────
@router.get("/{resume_id}", response_model=ResumeOut)
async def get_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Resume).where(
            Resume.id == resume_id, Resume.user_id == current_user.id
        )
    )
    resume = result.scalar_one_or_none()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")
    return ResumeOut.model_validate(resume)
