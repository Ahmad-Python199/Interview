"""
Interview routes:
  POST /interview/start    – create a new interview session
  POST /interview/question – fetch the next AI-generated question
  POST /interview/answer   – submit and evaluate an answer
  GET  /interview/{id}     – retrieve interview details
  GET  /interview/         – list user's interviews
  POST /interview/{id}/complete – mark interview as completed & generate report
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.models import Interview, Answer, Report, InterviewStatus, Resume
from app.schemas.schemas import (
    InterviewCreate, InterviewOut,
    QuestionRequest, QuestionResponse,
    AnswerSubmit, AnswerOut,
    ReportOut, MessageResponse,
)
from app.core.dependencies import get_current_user
from app.models.models import User
from app.ai.question_generator import generate_question
from app.ai.answer_evaluator import evaluate_answer
from app.ai.confidence_analyzer import analyze_confidence
from app.ai.report_generator import generate_report

logger = logging.getLogger(__name__)
router = APIRouter()


# ── POST /interview/start ─────────────────────────────────────────────────────
@router.post("/start", response_model=InterviewOut, status_code=status.HTTP_201_CREATED)
async def start_interview(
    payload: InterviewCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new interview session."""
    interview = Interview(
        user_id=current_user.id,
        role=payload.role,
        experience=payload.experience,
        type=payload.type,
        difficulty=payload.difficulty,
        total_questions=payload.total_questions,
        status=InterviewStatus.in_progress,
        resume_id=payload.resume_id,
        context={"job_description": payload.job_description} if payload.job_description else {},
    )
    db.add(interview)
    await db.flush()
    await db.refresh(interview)
    logger.info("Interview %s started for user %s", interview.id, current_user.id)
    return InterviewOut.model_validate(interview)


# ── POST /interview/question ──────────────────────────────────────────────────
@router.post("/question", response_model=QuestionResponse)
async def get_question(
    payload: QuestionRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get the next AI-generated interview question."""
    # Load interview
    result = await db.execute(
        select(Interview)
        .where(Interview.id == payload.interview_id, Interview.user_id == current_user.id)
        .options(selectinload(Interview.answers))
    )
    interview = result.scalar_one_or_none()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found.")
    if interview.status == InterviewStatus.completed:
        raise HTTPException(status_code=400, detail="Interview already completed.")

    # Gather previous questions for deduplication
    prev_questions = [a.question for a in interview.answers]

    # Load resume skills if attached
    resume_skills: list[str] = []
    if interview.resume_id:
        res_result = await db.execute(
            select(Resume).where(Resume.id == interview.resume_id)
        )
        resume = res_result.scalar_one_or_none()
        if resume and resume.skills:
            resume_skills = resume.skills.get("list", [])

    jd = (interview.context or {}).get("job_description")

    # Read the custom API key and model headers if present
    api_key = request.headers.get("x-user-api-key")
    api_model = request.headers.get("x-user-api-model")

    q_data = await generate_question(
        role=interview.role,
        experience=interview.experience,
        interview_type=interview.type,
        difficulty=interview.difficulty,
        question_index=payload.question_index,
        total_questions=interview.total_questions,
        previous_questions=prev_questions,
        job_description=jd,
        resume_skills=resume_skills,
        api_key=api_key,
        model=api_model,
    )

    is_last = payload.question_index >= interview.total_questions - 1

    return QuestionResponse(
        question=q_data["question"],
        question_index=payload.question_index,
        total_questions=interview.total_questions,
        category=q_data.get("category"),
        hint=q_data.get("hint"),
        is_last=is_last,
    )


# ── POST /interview/answer ────────────────────────────────────────────────────
@router.post("/answer", response_model=AnswerOut, status_code=status.HTTP_201_CREATED)
async def submit_answer(
    payload: AnswerSubmit,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit an answer for AI evaluation and persist the result."""
    # Load interview
    result = await db.execute(
        select(Interview).where(
            Interview.id == payload.interview_id,
            Interview.user_id == current_user.id,
        )
    )
    interview = result.scalar_one_or_none()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found.")
    if interview.status == InterviewStatus.completed:
        raise HTTPException(status_code=400, detail="Interview already completed.")

    # Read the custom API key header if present
    api_key = request.headers.get("x-user-api-key")

    # Evaluate answer
    eval_result = await evaluate_answer(
        question=payload.question,
        answer=payload.answer_text,
        role=interview.role,
        experience=interview.experience,
        interview_type=interview.type,
        api_key=api_key,
    )

    # Confidence analysis
    conf_result = analyze_confidence(answer_text=payload.answer_text)

    answer = Answer(
        interview_id=interview.id,
        question_index=payload.question_index,
        question=payload.question,
        answer_text=payload.answer_text,
        audio_url=payload.audio_url,
        technical_score=eval_result["technical_score"],
        relevance_score=eval_result["relevance_score"],
        communication_score=eval_result["communication_score"],
        confidence_score=conf_result["confidence_score"],
        keywords={
            "matched": eval_result["keywords_matched"],
            "missing": eval_result["keywords_missing"],
        },
        feedback=eval_result["feedback"],
    )
    db.add(answer)
    await db.flush()
    await db.refresh(answer)
    logger.info(
        "Answer saved: interview=%s q=%s overall=%.1f",
        interview.id, payload.question_index, eval_result["overall_score"],
    )
    return AnswerOut.model_validate(answer)


# ── POST /interview/{id}/complete ─────────────────────────────────────────────
@router.post("/{interview_id}/complete", response_model=ReportOut)
async def complete_interview(
    interview_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark interview as done and generate the final report."""
    result = await db.execute(
        select(Interview)
        .where(Interview.id == interview_id, Interview.user_id == current_user.id)
        .options(selectinload(Interview.answers))
    )
    interview = result.scalar_one_or_none()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found.")
    if interview.status == InterviewStatus.completed:
        raise HTTPException(status_code=400, detail="Interview already completed.")

    # Aggregate scores
    answers = interview.answers
    if not answers:
        raise HTTPException(status_code=400, detail="No answers submitted yet.")

    answers_data = [
        {
            "question": a.question,
            "answer_text": a.answer_text,
            "technical_score": a.technical_score,
            "relevance_score": a.relevance_score,
            "communication_score": a.communication_score,
            "confidence_score": a.confidence_score,
            "feedback": a.feedback,
        }
        for a in answers
    ]

    # Read the custom API key header if present
    api_key = request.headers.get("x-user-api-key")

    report_data = await generate_report(
        role=interview.role,
        experience=interview.experience,
        interview_type=interview.type,
        difficulty=interview.difficulty,
        answers_data=answers_data,
        api_key=api_key,
    )

    # Update interview
    interview.status = InterviewStatus.completed
    interview.completed_at = datetime.now(timezone.utc)
    interview.overall_score = report_data["overall_score"]
    interview.technical_score = report_data["technical_score"]
    interview.communication_score = report_data["communication_score"]
    interview.confidence_score = report_data["confidence_score"]

    # Create report
    report = Report(
        interview_id=interview.id,
        overall_score=report_data["overall_score"],
        technical_score=report_data["technical_score"],
        communication_score=report_data["communication_score"],
        confidence_score=report_data["confidence_score"],
        strengths=report_data["strengths"],
        weaknesses=report_data["weaknesses"],
        ai_feedback=report_data["ai_feedback"],
        recommendations=report_data["recommendations"],
        answer_breakdown=[
            {
                "question_index": i,
                "question": a.question,
                "scores": {
                    "technical": a.technical_score,
                    "relevance": a.relevance_score,
                    "communication": a.communication_score,
                    "confidence": a.confidence_score,
                },
                "feedback": a.feedback,
            }
            for i, a in enumerate(answers)
        ],
    )
    db.add(report)
    await db.flush()
    await db.refresh(report)
    logger.info("Interview %s completed. Overall score: %.1f", interview.id, report_data["overall_score"])
    return ReportOut.model_validate(report)


# ── GET /interview/{id} ───────────────────────────────────────────────────────
@router.get("/{interview_id}", response_model=InterviewOut)
async def get_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Interview).where(
            Interview.id == interview_id, Interview.user_id == current_user.id
        )
    )
    interview = result.scalar_one_or_none()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found.")
    return InterviewOut.model_validate(interview)


# ── GET /interview/ ───────────────────────────────────────────────────────────
@router.get("/", response_model=list[InterviewOut])
async def list_interviews(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 20,
):
    result = await db.execute(
        select(Interview)
        .where(Interview.user_id == current_user.id)
        .order_by(Interview.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    return [InterviewOut.model_validate(i) for i in result.scalars().all()]
