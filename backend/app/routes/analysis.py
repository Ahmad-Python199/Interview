"""
Analysis routes:
  POST /analyze/answer     – NLP / Gemini answer evaluation
  POST /analyze/confidence – Text-based confidence scoring
"""

import logging
from fastapi import APIRouter, Depends

from app.schemas.schemas import (
    AnswerAnalysisRequest, AnswerAnalysisResponse,
    ConfidenceRequest, ConfidenceResponse,
)
from app.core.dependencies import get_current_user
from app.models.models import User
from app.ai.answer_evaluator import evaluate_answer
from app.ai.confidence_analyzer import analyze_confidence

logger = logging.getLogger(__name__)
router = APIRouter()


# ── POST /analyze/answer ──────────────────────────────────────────────────────
@router.post(
    "/answer",
    response_model=AnswerAnalysisResponse,
    summary="Evaluate an interview answer using NLP + Gemini",
)
async def analyze_answer(
    payload: AnswerAnalysisRequest,
    current_user: User = Depends(get_current_user),
):
    """
    Standalone answer analysis endpoint.
    Useful for live feedback without persisting to an interview session.
    """
    result = await evaluate_answer(
        question=payload.question,
        answer=payload.answer,
        role=payload.role,
        experience=payload.experience,
        interview_type=payload.interview_type,
    )

    return AnswerAnalysisResponse(
        technical_score=result["technical_score"],
        relevance_score=result["relevance_score"],
        communication_score=result["communication_score"],
        overall_score=result["overall_score"],
        keywords_matched=result["keywords_matched"],
        keywords_missing=result["keywords_missing"],
        feedback=result["feedback"],
        suggestions=result["suggestions"],
    )


# ── POST /analyze/confidence ──────────────────────────────────────────────────
@router.post(
    "/confidence",
    response_model=ConfidenceResponse,
    summary="Analyse speaking confidence from transcribed text",
)
async def confidence_analysis(
    payload: ConfidenceRequest,
    current_user: User = Depends(get_current_user),
):
    """
    Analyse text (and optional audio features) for confidence metrics.
    Returns filler word counts, hesitation markers, and a confidence score.
    """
    result = analyze_confidence(
        answer_text=payload.answer_text,
        audio_features=payload.audio_features,
    )

    return ConfidenceResponse(
        confidence_score=result["confidence_score"],
        hesitation_count=result["hesitation_count"],
        filler_words=result["filler_words"],
        speaking_pace=result.get("speaking_pace"),
        clarity_score=result["clarity_score"],
        suggestions=result["suggestions"],
    )
