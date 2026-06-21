"""
LangChain + Gemini question generator for InterviewAI.
Produces contextually-aware interview questions based on role, experience,
difficulty, and conversation history.
"""

from __future__ import annotations

import logging
import json
import re
from typing import Optional, Any

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage

from app.core.config import settings
from app.ai.llm import get_llm

logger = logging.getLogger(__name__)


def _get_llm(api_key: Optional[str] = None, model: Optional[str] = None):
    return get_llm(temperature=0.7, max_tokens=1024, use_pro=False, api_key=api_key, model=model)


_SYSTEM_PROMPT = """You are an expert technical interviewer at a top-tier software company.
Your job is to conduct a realistic, rigorous, and fair interview for the specified role.
Generate ONE focused interview question per request.

Rules:
- Every question generated, including introductory and behavioral ones, MUST be explicitly customized to the target Role (field/domain) and Experience Level. Avoid generic, plain questions.
- If the question number is 1, generate a warm introductory question tailored specifically to the Role and Experience Level (e.g., "Could you introduce yourself and explain how your experience as a [Experience Level] [Role] makes you a strong fit for this position?").
- If the question number is 2, generate a motivational/behavioral question tailored specifically to the Role and Experience Level (e.g., "Given your background, why should we hire you as a [Experience Level] [Role] for this role, and what unique value will you bring to our team?").
- For subsequent questions, focus deeply on technical/domain-specific topics matching the role, experience level, and difficulty.
- Match the difficulty and experience level exactly.
- For technical interviews: focus on coding, system design, algorithms, and domain knowledge.
- For behavioral interviews: use the STAR method framing.
- For mixed interviews: alternate between technical and behavioral.
- Do NOT repeat topics from previous questions.
- Return ONLY valid JSON with fields: question, category, hint (optional, for easy mode only).
"""


async def generate_question(
    role: str,
    experience: str,
    interview_type: str,
    difficulty: str,
    question_index: int,
    total_questions: int,
    previous_questions: list[str] | None = None,
    job_description: str | None = None,
    resume_skills: list[str] | None = None,
    api_key: Optional[str] = None,
    model: Optional[str] = None,
) -> dict:
    """
    Generate the next interview question.

    Returns a dict with keys:
        question, category, hint (optional)
    """
    llm = _get_llm(api_key=api_key, model=model)

    prev_q_text = ""
    if previous_questions:
        numbered = "\n".join(
            f"{i+1}. {q}" for i, q in enumerate(previous_questions)
        )
        prev_q_text = f"\nPrevious questions asked (DO NOT repeat these topics):\n{numbered}"

    jd_text = f"\nJob Description:\n{job_description}" if job_description else ""
    skills_text = (
        f"\nCandidate's resume skills: {', '.join(resume_skills)}"
        if resume_skills
        else ""
    )

    user_prompt = f"""
Role: {role}
Experience level: {experience}
Interview type: {interview_type}
Difficulty: {difficulty}
Question number: {question_index + 1} of {total_questions}
{prev_q_text}{jd_text}{skills_text}

Generate question #{question_index + 1}. Make sure it strictly complies with the system prompt rules and is highly tailored to Role: {role} and Experience level: {experience}.
Return ONLY JSON like:
{{
  "question": "<the interview question>",
  "category": "<topic category e.g. algorithms|system design|behavioral|python|sql>",
  "hint": "<brief hint only if difficulty is easy, else null>"
}}
"""

    try:
        messages = [
            SystemMessage(content=_SYSTEM_PROMPT),
            HumanMessage(content=user_prompt),
        ]
        response = await llm.ainvoke(messages)
        raw = response.content.strip()

        # Strip markdown fences if present
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

        data = json.loads(raw)
        return {
            "question": data.get("question", "Tell me about yourself."),
            "category": data.get("category", "general"),
            "hint": data.get("hint"),
        }

    except json.JSONDecodeError as e:
        logger.error("JSON parse error from Gemini: %s | raw=%s", e, raw)
        return _fallback_question(role, experience, interview_type, question_index)
    except Exception as e:
        logger.exception("Gemini question generation failed: %s", e)
        return _fallback_question(role, experience, interview_type, question_index)


def _fallback_question(role: str, experience: str, interview_type: str, index: int) -> dict:
    """Return a sensible fallback if the LLM call fails."""
    # Warm intro for Q1 / Q2
    if index == 0:
        return {
            "question": f"Could you please introduce yourself and walk me through your background and key achievements as a {experience} {role}?",
            "category": "behavioral",
            "hint": "Briefly summarize your experience, key projects, and expertise."
        }
    if index == 1:
        return {
            "question": f"Given your background as a {experience} {role}, why do you believe we should hire you for this position, and what unique value do you bring?",
            "category": "behavioral",
            "hint": "Highlight your key skills, technical accomplishments, and how they match this role."
        }

    # Technical fallbacks tailored to role
    tech_fallbacks = [
        f"What are some of the most critical design patterns or best practices you use when building applications as a {role}?",
        f"Explain a highly complex technical challenge you faced while working as a {role} and how you resolved it.",
        f"How do you approach testing, debugging, and optimizing performance in your work as a {role}?",
        f"What tools, frameworks, and libraries do you prefer using for a {experience} level project, and why?",
        f"Can you explain the difference between synchronous and asynchronous execution in the context of the technologies you use for {role}?"
    ]
    
    # Behavioral fallbacks
    behavioral_fallbacks = [
        "Tell me about a time you had a technical disagreement with a team member. How did you resolve it?",
        "Describe a project you worked on where the requirements changed mid-way. How did you adapt?",
        "How do you keep your skills up to date with new developments and trends in the field?",
        "Tell me about a time you had to explain a complex technical concept to a non-technical stakeholder.",
        "Describe a situation where you had to work under a tight deadline with incomplete information."
    ]
    
    if interview_type == "behavioral":
        pool = behavioral_fallbacks
    elif interview_type == "mixed":
        pool = tech_fallbacks if index % 2 == 0 else behavioral_fallbacks
    else:
        pool = tech_fallbacks
        
    q = pool[(index - 2) % len(pool)] if index >= 2 else pool[index]
    return {"question": q, "category": interview_type, "hint": None}
