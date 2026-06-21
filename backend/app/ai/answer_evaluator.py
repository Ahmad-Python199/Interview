"""
AI answer evaluator – scores a candidate's answer using Gemini.

Evaluates:
  • Technical correctness  (0-100)
  • Relevance to the question  (0-100)
  • Communication clarity  (0-100)
  • Overall composite score
  • Matched / missing keywords
  • Actionable feedback
"""

from __future__ import annotations

import json
import logging
import re
from typing import Optional, Any

from langchain_core.messages import HumanMessage, SystemMessage

from app.core.config import settings
from app.ai.llm import get_llm

logger = logging.getLogger(__name__)


def _get_llm(api_key: Optional[str] = None):
    return get_llm(temperature=0.3, max_tokens=2048, use_pro=False, api_key=api_key)


_SYSTEM_PROMPT = """You are a senior technical interviewer and answer evaluator.
Evaluate the candidate's answer objectively and return ONLY valid JSON.
Be strict but fair. Consider the role and experience level when calibrating scores.

Return this exact JSON structure (no markdown, no extra text):
{
  "technical_score": <0-100 int>,
  "relevance_score": <0-100 int>,
  "communication_score": <0-100 int>,
  "overall_score": <0-100 int>,
  "keywords_matched": ["kw1", "kw2"],
  "keywords_missing": ["kw1", "kw2"],
  "feedback": "<2-3 sentence constructive feedback>",
  "suggestions": ["<actionable suggestion 1>", "<actionable suggestion 2>"]
}
"""


async def evaluate_answer(
    question: str,
    answer: str,
    role: str,
    experience: str,
    interview_type: str = "technical",
    api_key: Optional[str] = None,
) -> dict:
    """
    Evaluate *answer* against *question* in the context of *role* / *experience*.

    Returns a dict matching ``AnswerAnalysisResponse``.
    """
    cleaned = answer.strip().lower()
    is_empty = (
        not cleaned or
        cleaned in ("no answer provided.", "skipped question.", "skipped", "none", "null", "no answer", "n/a", ".") or
        len(cleaned.split()) < 2
    )
    if is_empty:
        return {
            "technical_score": 0.0,
            "relevance_score": 0.0,
            "communication_score": 0.0,
            "overall_score": 0.0,
            "keywords_matched": [],
            "keywords_missing": [],
            "feedback": "No response was provided for this question. Skipping or leaving questions unanswered results in a score of 0.",
            "suggestions": [
                "Be sure to record an answer using your microphone or type a response.",
                "If you are unsure of the answer, try to explain your thought process or what you know."
            ]
        }

    llm = _get_llm(api_key=api_key)

    user_prompt = f"""
Role being interviewed: {role}
Candidate experience: {experience}
Interview type: {interview_type}

QUESTION:
{question}

CANDIDATE'S ANSWER:
{answer}

Evaluate the answer strictly according to the JSON schema. Be calibrated to {experience} level.
"""

    try:
        messages = [
            SystemMessage(content=_SYSTEM_PROMPT),
            HumanMessage(content=user_prompt),
        ]
        response = await llm.ainvoke(messages)
        raw = response.content.strip()

        # Strip markdown fences
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

        data = json.loads(raw)
        return _normalise(data)

    except json.JSONDecodeError as e:
        logger.error("JSON parse error in answer evaluator: %s | raw=%s", e, raw)
        return _fallback_evaluation(answer)
    except Exception as e:
        logger.exception("Gemini answer evaluation failed: %s", e)
        return _fallback_evaluation(answer)


def _normalise(data: dict) -> dict:
    """Clamp all scores to 0-100 and ensure required keys exist."""

    def clamp(v, lo=0, hi=100):
        try:
            return max(lo, min(hi, float(v)))
        except (TypeError, ValueError):
            return 50.0

    return {
        "technical_score": clamp(data.get("technical_score", 50)),
        "relevance_score": clamp(data.get("relevance_score", 50)),
        "communication_score": clamp(data.get("communication_score", 50)),
        "overall_score": clamp(data.get("overall_score", 50)),
        "keywords_matched": data.get("keywords_matched") or [],
        "keywords_missing": data.get("keywords_missing") or [],
        "feedback": data.get("feedback", "No feedback available."),
        "suggestions": data.get("suggestions") or [],
    }


def _fallback_evaluation(answer: str) -> dict:
    """Heuristic fallback when LLM is unavailable."""
    word_count = len(answer.split())
    base = min(60, 30 + word_count * 0.5)
    return {
        "technical_score": base,
        "relevance_score": base,
        "communication_score": 55.0,
        "overall_score": base,
        "keywords_matched": [],
        "keywords_missing": [],
        "feedback": (
            "Your answer has been recorded. "
            "Please provide detailed, structured responses to improve your score."
        ),
        "suggestions": [
            "Use the STAR method to structure behavioral answers.",
            "Include concrete examples and metrics in technical answers.",
            "Explain your thought process step-by-step.",
        ],
    }
