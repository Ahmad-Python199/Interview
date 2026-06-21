"""
AI report generator – synthesises all answer scores into a comprehensive
performance report using Gemini.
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
    return get_llm(temperature=0.4, max_tokens=4096, use_pro=True, api_key=api_key)


_SYSTEM_PROMPT = """You are a career coach and interview expert.
Given aggregated interview performance data, generate a comprehensive, personalised
performance report.

Return ONLY valid JSON (no markdown fences) with this schema:
{
  "overall_score": <0-100 float>,
  "technical_score": <0-100 float>,
  "communication_score": <0-100 float>,
  "confidence_score": <0-100 float>,
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "ai_feedback": "<3-5 paragraph narrative feedback>",
  "recommendations": [
    "<specific actionable recommendation 1>",
    "<specific actionable recommendation 2>",
    "<specific actionable recommendation 3>"
  ]
}
"""


async def generate_report(
    role: str,
    experience: str,
    interview_type: str,
    difficulty: str,
    answers_data: list[dict],
    api_key: Optional[str] = None,
) -> dict:
    """
    Generate a comprehensive interview report.

    Parameters
    ----------
    answers_data:
        List of dicts, each containing:
        ``{question, answer_text, technical_score, relevance_score,
           communication_score, confidence_score, feedback}``
    """
    llm = _get_llm(api_key=api_key)

    # Compute aggregate metrics
    def avg(key: str) -> float:
        vals = [a.get(key) for a in answers_data if a.get(key) is not None]
        return round(sum(vals) / len(vals), 1) if vals else 0.0

    avg_tech = avg("technical_score")
    avg_comm = avg("communication_score")
    avg_conf = avg("confidence_score")
    avg_rel = avg("relevance_score")

    # Summarise answers for the prompt
    answer_summary = "\n\n".join(
        f"Q{i+1}: {a['question']}\n"
        f"Answer (excerpt): {a['answer_text'][:300]}...\n"
        f"Scores → Technical: {a.get('technical_score', 'N/A')}, "
        f"Relevance: {a.get('relevance_score', 'N/A')}, "
        f"Communication: {a.get('communication_score', 'N/A')}, "
        f"Confidence: {a.get('confidence_score', 'N/A')}\n"
        f"Individual feedback: {a.get('feedback', 'N/A')}"
        for i, a in enumerate(answers_data)
    )

    user_prompt = f"""
Role: {role}
Experience: {experience}
Interview type: {interview_type}
Difficulty: {difficulty}

Aggregate scores:
  • Average technical score: {avg_tech}/100
  • Average relevance score: {avg_rel}/100
  • Average communication score: {avg_comm}/100
  • Average confidence score: {avg_conf}/100
  • Total questions answered: {len(answers_data)}

Individual Q&A breakdown:
{answer_summary}

Generate the comprehensive performance report JSON.
"""

    try:
        messages = [
            SystemMessage(content=_SYSTEM_PROMPT),
            HumanMessage(content=user_prompt),
        ]
        response = await llm.ainvoke(messages)
        raw = response.content.strip()
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

        data = json.loads(raw)
        return _normalise(data, avg_tech, avg_comm, avg_conf)

    except json.JSONDecodeError as e:
        logger.error("JSON parse error in report generator: %s", e)
        return _fallback_report(avg_tech, avg_comm, avg_conf, role)
    except Exception as e:
        logger.exception("Gemini report generation failed: %s", e)
        return _fallback_report(avg_tech, avg_comm, avg_conf, role)


def _normalise(data: dict, avg_tech: float, avg_comm: float, avg_conf: float) -> dict:
    def clamp(v, lo=0, hi=100):
        try:
            return round(max(lo, min(hi, float(v))), 1)
        except (TypeError, ValueError):
            return 50.0

    return {
        "overall_score": clamp(data.get("overall_score", (avg_tech + avg_comm + avg_conf) / 3)),
        "technical_score": clamp(data.get("technical_score", avg_tech)),
        "communication_score": clamp(data.get("communication_score", avg_comm)),
        "confidence_score": clamp(data.get("confidence_score", avg_conf)),
        "strengths": data.get("strengths") or [],
        "weaknesses": data.get("weaknesses") or [],
        "ai_feedback": data.get("ai_feedback", "Report generation incomplete."),
        "recommendations": data.get("recommendations") or [],
    }


def _fallback_report(
    avg_tech: float, avg_comm: float, avg_conf: float, role: str
) -> dict:
    overall = round((avg_tech + avg_comm + avg_conf) / 3, 1)
    return {
        "overall_score": overall,
        "technical_score": avg_tech,
        "communication_score": avg_comm,
        "confidence_score": avg_conf,
        "strengths": ["Completed the interview session", "Provided answers to all questions"],
        "weaknesses": ["Report generation temporarily unavailable"],
        "ai_feedback": (
            f"You completed the {role} interview with an overall score of {overall}/100. "
            "Your technical responses showed knowledge of the domain, though there is room "
            "to improve depth and clarity. Work on structuring your answers using frameworks "
            "like STAR or problem → approach → solution. Continue practising to build confidence."
        ),
        "recommendations": [
            "Review core concepts for your target role",
            "Practice mock interviews weekly",
            "Study system design patterns and trade-offs",
        ],
    }
