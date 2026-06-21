"""
Utility helpers for InterviewAI backend.

  extract_text_from_file()   – extract plain text from PDF / DOCX / TXT
  analyze_resume_with_ai()   – AI-powered resume analysis via Gemini
  sanitize_text()            – strip sensitive PII markers
  score_to_grade()           – convert numeric score to letter grade
  truncate_text()            – limit text to N words
  flatten_keywords()         – deduplicate and normalise keyword lists
"""

from __future__ import annotations

import io
import json
import logging
import re
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


# ── Text extraction ───────────────────────────────────────────────────────────
def extract_text_from_file(file_path: Path, content_type: str) -> str:
    """
    Extract raw text from a file depending on its MIME type.
    Falls back to empty string on any error.
    """
    try:
        if content_type == "application/pdf":
            return _extract_pdf(file_path)
        elif content_type in (
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ):
            return _extract_docx(file_path)
        else:
            # Plain text
            return file_path.read_text(encoding="utf-8", errors="ignore")
    except Exception as e:
        logger.error("Text extraction failed for %s: %s", file_path, e)
        return ""


def _extract_pdf(path: Path) -> str:
    """Extract text from a PDF using PyPDF2 (installed as pypdf)."""
    try:
        import pypdf  # type: ignore
        reader = pypdf.PdfReader(str(path))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages)
    except ImportError:
        logger.warning("pypdf not installed – PDF text extraction unavailable.")
        return ""


def _extract_docx(path: Path) -> str:
    """Extract text from a DOCX file using python-docx."""
    try:
        import docx  # type: ignore
        doc = docx.Document(str(path))
        return "\n".join(p.text for p in doc.paragraphs)
    except ImportError:
        logger.warning("python-docx not installed – DOCX text extraction unavailable.")
        return ""


# ── AI resume analysis ────────────────────────────────────────────────────────
async def analyze_resume_with_ai(raw_text: str, api_key: Optional[str] = None) -> dict:
    """
    Use unified LLM factory to extract structured data from resume text.

    Returns a dict with keys:
        skills, experience_years, education, score, summary, missing_skills, suggestions
    """
    if not raw_text.strip():
        return _empty_resume_analysis()

    try:
        from langchain.schema import HumanMessage, SystemMessage
        from app.ai.llm import get_llm

        # Get LLM instance using the unified model factory
        llm = get_llm(temperature=0.15, max_tokens=2048, api_key=api_key)

        system = (
            "You are an expert ATS (Applicant Tracking System) parser and resume analyzer. "
            "Extract structured information from the provided resume text. "
            "Identify candidate's technical skills, estimate total years of professional experience, "
            "extract education details, rate the overall quality of the resume from 0 to 100, "
            "provide a concise 2-sentence professional summary, list standard industry skills "
            "that the candidate is missing/weak in for their target domain, and provide 3-4 highly actionable "
            "suggestions for improving their resume.\n\n"
            "Return ONLY a valid JSON object (do not wrap in markdown or any other text) matching this schema:\n"
            "{\n"
            '  "skills": ["Python", "Machine Learning", "SQL"],\n'
            '  "experience_years": 3.5,\n'
            '  "education": "Master of Science in Computer Science, Stanford University",\n'
            '  "score": 85.0,\n'
            '  "summary": "...",\n'
            '  "missing_skills": ["AWS", "Docker", "MLOps"],\n'
            '  "suggestions": [\n'
            '    {\n'
            '      "title": "Quantify Impact",\n'
            '      "desc": "Add metrics to show the business impact of your ML projects, e.g. increased accuracy by 15%."\n'
            '    }\n'
            '  ]\n'
            "}"
        )

        user = f"RESUME TEXT:\n{raw_text[:4000]}"

        response = await llm.ainvoke([
            SystemMessage(content=system),
            HumanMessage(content=user),
        ])
        raw = response.content.strip()
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

        data = json.loads(raw)
        return {
            "skills": data.get("skills", []),
            "experience_years": float(data.get("experience_years", 0)),
            "education": data.get("education", ""),
            "score": max(0.0, min(100.0, float(data.get("score", 70.0)))),
            "summary": data.get("summary", ""),
            "missing_skills": data.get("missing_skills", []),
            "suggestions": data.get("suggestions", []),
        }

    except Exception as e:
        logger.exception("Resume AI analysis failed: %s", e)
        return _empty_resume_analysis()


def _empty_resume_analysis() -> dict:
    return {
        "skills": [],
        "experience_years": 0.0,
        "education": "",
        "score": 50.0,
        "summary": "",
        "missing_skills": [],
        "suggestions": [],
    }


# ── Text utilities ────────────────────────────────────────────────────────────
def sanitize_text(text: str) -> str:
    """
    Remove common PII patterns (phone numbers, SSNs, email) from text.
    """
    # Phone numbers
    text = re.sub(r"\+?[\d\s\-\(\)]{10,}", "[PHONE]", text)
    # Email addresses
    text = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+", "[EMAIL]", text)
    # SSN-like patterns
    text = re.sub(r"\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b", "[SSN]", text)
    return text


def truncate_text(text: str, max_words: int = 200) -> str:
    """Truncate *text* to at most *max_words* words."""
    words = text.split()
    if len(words) <= max_words:
        return text
    return " ".join(words[:max_words]) + " …"


def score_to_grade(score: float) -> str:
    """
    Convert a numeric score (0-100) to a letter grade.

    Returns one of: A+, A, B+, B, C+, C, D, F
    """
    if score >= 97:   return "A+"
    if score >= 90:   return "A"
    if score >= 87:   return "B+"
    if score >= 80:   return "B"
    if score >= 77:   return "C+"
    if score >= 70:   return "C"
    if score >= 60:   return "D"
    return "F"


def flatten_keywords(keyword_lists: list[list[str]]) -> list[str]:
    """Merge multiple keyword lists, deduplicate, and lowercase-normalise."""
    seen: set[str] = set()
    result: list[str] = []
    for kw_list in keyword_lists:
        for kw in kw_list:
            norm = kw.strip().lower()
            if norm and norm not in seen:
                seen.add(norm)
                result.append(kw.strip())
    return result


def compute_composite_score(
    technical: Optional[float],
    relevance: Optional[float],
    communication: Optional[float],
    confidence: Optional[float],
    weights: Optional[dict] = None,
) -> float:
    """
    Compute a weighted composite score from individual dimensions.
    Default weights: technical 40%, relevance 30%, communication 20%, confidence 10%.
    """
    w = weights or {
        "technical": 0.40,
        "relevance": 0.30,
        "communication": 0.20,
        "confidence": 0.10,
    }

    components = [
        (technical, w.get("technical", 0.4)),
        (relevance, w.get("relevance", 0.3)),
        (communication, w.get("communication", 0.2)),
        (confidence, w.get("confidence", 0.1)),
    ]

    total_weight = sum(wt for val, wt in components if val is not None)
    if total_weight == 0:
        return 0.0

    weighted_sum = sum(val * wt for val, wt in components if val is not None)
    return round(weighted_sum / total_weight, 1)
