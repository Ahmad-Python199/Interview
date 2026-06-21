"""
Pydantic v2 schemas (request / response DTOs) for InterviewAI.
"""

from datetime import datetime
from typing import Optional, List, Any, Dict
from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ── Shared ────────────────────────────────────────────────────────────────────
class OrmBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ═══════════════════════════════════════════════════════════════════════════════
#  AUTH
# ═══════════════════════════════════════════════════════════════════════════════
class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int  # seconds
    user: "UserOut"


class UserOut(OrmBase):
    id: int
    name: str
    email: EmailStr
    is_active: bool
    created_at: datetime


TokenResponse.model_rebuild()  # resolve forward ref


# ═══════════════════════════════════════════════════════════════════════════════
#  RESUME
# ═══════════════════════════════════════════════════════════════════════════════
class ResumeOut(OrmBase):
    id: int
    user_id: int
    file_url: str
    original_filename: Optional[str] = None
    skills: Optional[Dict[str, Any]] = None
    experience_years: Optional[float] = None
    education: Optional[str] = None
    score: Optional[float] = None
    analysis: Optional[Dict[str, Any]] = None
    created_at: datetime


# ═══════════════════════════════════════════════════════════════════════════════
#  INTERVIEW
# ═══════════════════════════════════════════════════════════════════════════════
class InterviewCreate(BaseModel):
    role: str = Field(..., min_length=2, max_length=120, example="Senior Python Engineer")
    experience: str = Field(..., example="3 years")
    type: str = Field("mixed", example="technical")
    difficulty: str = Field("medium", example="medium")
    total_questions: int = Field(10, ge=3, le=30)
    resume_id: Optional[int] = None
    job_description: Optional[str] = None


class InterviewOut(OrmBase):
    id: int
    user_id: int
    role: str
    experience: str
    type: str
    difficulty: str
    total_questions: int
    overall_score: Optional[float] = None
    confidence_score: Optional[float] = None
    technical_score: Optional[float] = None
    communication_score: Optional[float] = None
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None


class QuestionRequest(BaseModel):
    interview_id: int
    question_index: int = Field(0, ge=0)
    previous_answers: Optional[List[Dict[str, Any]]] = None  # for adaptive follow-ups


class QuestionResponse(BaseModel):
    question: str
    question_index: int
    total_questions: int
    category: Optional[str] = None   # e.g. "algorithms", "behavioral"
    hint: Optional[str] = None
    is_last: bool = False


class AnswerSubmit(BaseModel):
    interview_id: int
    question_index: int
    question: str
    answer_text: str = Field(..., min_length=1)
    audio_url: Optional[str] = None


class AnswerOut(OrmBase):
    id: int
    interview_id: int
    question_index: int
    question: str
    answer_text: str
    technical_score: Optional[float] = None
    relevance_score: Optional[float] = None
    communication_score: Optional[float] = None
    confidence_score: Optional[float] = None
    keywords: Optional[Dict[str, Any]] = None
    feedback: Optional[str] = None
    created_at: datetime


# ═══════════════════════════════════════════════════════════════════════════════
#  ANALYSIS
# ═══════════════════════════════════════════════════════════════════════════════
class AnswerAnalysisRequest(BaseModel):
    question: str
    answer: str
    role: str
    experience: str
    interview_type: str = "technical"


class AnswerAnalysisResponse(BaseModel):
    technical_score: float = Field(..., ge=0, le=100)
    relevance_score: float = Field(..., ge=0, le=100)
    communication_score: float = Field(..., ge=0, le=100)
    overall_score: float = Field(..., ge=0, le=100)
    keywords_matched: List[str] = []
    keywords_missing: List[str] = []
    feedback: str
    suggestions: List[str] = []


class ConfidenceRequest(BaseModel):
    answer_text: str
    audio_features: Optional[Dict[str, Any]] = None  # optional speech metrics


class ConfidenceResponse(BaseModel):
    confidence_score: float = Field(..., ge=0, le=100)
    hesitation_count: int = 0
    filler_words: List[str] = []
    speaking_pace: Optional[str] = None   # "slow" | "normal" | "fast"
    clarity_score: float = Field(..., ge=0, le=100)
    suggestions: List[str] = []


# ═══════════════════════════════════════════════════════════════════════════════
#  REPORT
# ═══════════════════════════════════════════════════════════════════════════════
class ReportOut(OrmBase):
    id: int
    interview_id: int
    overall_score: float
    technical_score: float
    communication_score: float
    confidence_score: float
    strengths: Optional[List[str]] = None
    weaknesses: Optional[List[str]] = None
    ai_feedback: Optional[str] = None
    recommendations: Optional[List[str]] = None
    answer_breakdown: Optional[List[Dict[str, Any]]] = None
    created_at: datetime
    interview: Optional[InterviewOut] = None


# ═══════════════════════════════════════════════════════════════════════════════
#  GENERIC
# ═══════════════════════════════════════════════════════════════════════════════
class MessageResponse(BaseModel):
    message: str
    success: bool = True


class ErrorResponse(BaseModel):
    detail: str
    code: Optional[str] = None
