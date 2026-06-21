"""
Confidence analyzer – detects speaking confidence from text (and optionally
from audio features such as speaking pace, pitch variance, etc.).

Metrics:
  • Filler-word detection  (um, uh, like, you know, …)
  • Hesitation markers  (I think, maybe, sort of, …)
  • Sentence-length consistency
  • Vocabulary richness
  • Confidence score  (0-100)
"""

from __future__ import annotations

import re
import math
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# ── Filler / hesitation word lists ────────────────────────────────────────────
_FILLER_WORDS = {
    "um", "uh", "er", "ah", "hmm", "like", "basically",
    "literally", "actually", "you know", "i mean",
    "kind of", "sort of", "right", "okay", "so yeah",
}

_HESITATION_PHRASES = [
    r"\bi think\b", r"\bi guess\b", r"\bmaybe\b", r"\bprobably\b",
    r"\bi'm not sure\b", r"\bi believe\b", r"\bif i remember\b",
    r"\bnot exactly\b", r"\bsomething like\b", r"\baround\b",
]
_HESITATION_RE = re.compile("|".join(_HESITATION_PHRASES), re.IGNORECASE)


def analyze_confidence(
    answer_text: str,
    audio_features: Optional[dict] = None,
) -> dict:
    """
    Analyse the confidence level of a spoken/typed answer.

    Parameters
    ----------
    answer_text:
        The transcribed (or typed) answer.
    audio_features:
        Optional dict from the speech pipeline:
        ``{"speaking_rate_wpm": 140, "pitch_variance": 0.4, "pause_count": 3}``

    Returns a dict matching ``ConfidenceResponse``.
    """
    cleaned = answer_text.strip().lower()
    is_empty = (
        not cleaned or
        cleaned in ("no answer provided.", "skipped question.", "skipped", "none", "null", "no answer", "n/a", ".") or
        len(cleaned.split()) < 2
    )
    if is_empty:
        return {
            "confidence_score": 0.0,
            "hesitation_count": 0,
            "filler_words": [],
            "speaking_pace": None,
            "clarity_score": 0.0,
            "suggestions": ["Please record or type an answer to evaluate confidence."]
        }

    text = answer_text.strip()
    words = text.lower().split()
    word_count = max(len(words), 1)

    # ── Filler words ──────────────────────────────────────────────────────────
    filler_hits: list[str] = []
    for fw in _FILLER_WORDS:
        pattern = re.compile(r"\b" + re.escape(fw) + r"\b", re.IGNORECASE)
        hits = pattern.findall(text)
        filler_hits.extend(hits)

    filler_ratio = len(filler_hits) / word_count

    # ── Hesitation phrases ────────────────────────────────────────────────────
    hesitation_count = len(_HESITATION_RE.findall(text))

    # ── Vocabulary richness  (type-token ratio) ───────────────────────────────
    unique_words = len(set(words))
    ttr = unique_words / word_count            # 0-1; higher is richer

    # ── Sentence length variance ──────────────────────────────────────────────
    sentences = re.split(r"[.!?]+", text)
    sentences = [s.strip() for s in sentences if s.strip()]
    sent_lengths = [len(s.split()) for s in sentences] if sentences else [word_count]
    mean_len = sum(sent_lengths) / len(sent_lengths)
    variance = sum((l - mean_len) ** 2 for l in sent_lengths) / len(sent_lengths)
    length_score = max(0, 100 - math.sqrt(variance) * 3)

    # ── Base confidence score ─────────────────────────────────────────────────
    filler_penalty = min(40, filler_ratio * 200)
    hesitation_penalty = min(20, hesitation_count * 4)
    richness_bonus = ttr * 20

    base_score = 70 - filler_penalty - hesitation_penalty + richness_bonus
    base_score = max(0.0, min(100.0, base_score))

    # ── Audio feature adjustments (if provided) ───────────────────────────────
    speaking_pace: Optional[str] = None
    if audio_features:
        wpm = audio_features.get("speaking_rate_wpm", 0)
        if wpm:
            if wpm < 100:
                speaking_pace = "slow"
                base_score -= 5
            elif wpm > 180:
                speaking_pace = "fast"
                base_score -= 5
            else:
                speaking_pace = "normal"

        pause_count = audio_features.get("pause_count", 0)
        base_score -= min(10, pause_count * 1.5)

    confidence_score = round(max(0.0, min(100.0, base_score)), 1)

    # ── Clarity score (based on sentence structure) ───────────────────────────
    clarity_score = round(
        min(100.0, (length_score * 0.5 + (1 - filler_ratio) * 50)), 1
    )

    # ── Suggestions ───────────────────────────────────────────────────────────
    suggestions: list[str] = []
    if filler_ratio > 0.05:
        suggestions.append(
            f"Reduce filler words ('{filler_hits[0]}' detected {len(filler_hits)} times)."
        )
    if hesitation_count > 2:
        suggestions.append(
            "Speak with more conviction; avoid phrases like 'I think' or 'maybe'."
        )
    if ttr < 0.4:
        suggestions.append("Expand your vocabulary – use precise technical terminology.")
    if word_count < 50:
        suggestions.append("Provide more detailed answers – aim for at least 50-100 words.")
    if not suggestions:
        suggestions.append("Great confidence! Keep maintaining clear, assertive communication.")

    return {
        "confidence_score": confidence_score,
        "hesitation_count": hesitation_count,
        "filler_words": list(set(filler_hits))[:10],
        "speaking_pace": speaking_pace,
        "clarity_score": clarity_score,
        "suggestions": suggestions,
    }
