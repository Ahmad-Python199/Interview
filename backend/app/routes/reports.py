"""
Report routes:
  GET /report/{interview_id}  – fetch the performance report for an interview
  GET /report/                – list all reports for the current user
"""

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.models import Report, Interview, User
from app.schemas.schemas import ReportOut
from app.core.dependencies import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()


# ── GET /report/{interview_id} ────────────────────────────────────────────────
@router.get(
    "/{interview_id}",
    response_model=ReportOut,
    summary="Get the performance report for a completed interview",
)
async def get_report(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify the interview belongs to the current user
    interview_result = await db.execute(
        select(Interview).where(
            Interview.id == interview_id,
            Interview.user_id == current_user.id,
        )
    )
    interview = interview_result.scalar_one_or_none()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found.")

    # Fetch the report
    report_result = await db.execute(
        select(Report)
        .where(Report.interview_id == interview_id)
        .options(selectinload(Report.interview))
    )
    report = report_result.scalar_one_or_none()
    if not report:
        raise HTTPException(
            status_code=404,
            detail=(
                "Report not yet generated. "
                "Please complete the interview first via POST /interview/{id}/complete."
            ),
        )

    return ReportOut.model_validate(report)


# ── GET /report/ ──────────────────────────────────────────────────────────────
@router.get(
    "/",
    response_model=list[ReportOut],
    summary="List all performance reports for the current user",
)
async def list_reports(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 20,
):
    result = await db.execute(
        select(Report)
        .join(Interview, Report.interview_id == Interview.id)
        .where(Interview.user_id == current_user.id)
        .order_by(Report.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    return [ReportOut.model_validate(r) for r in result.scalars().all()]
