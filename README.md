# InterviewAI 🎓

**AI-Powered Mock Interview Platform** — Final Year AI/ML Project

An intelligent interview simulator that conducts realistic job interviews, analyzes answers, detects confidence levels, and generates comprehensive performance reports.

---

## 🖥️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 + TypeScript + Vite |
| **Styling** | Tailwind CSS v4 + Custom Design System |
| **Charts** | Recharts |
| **Animations** | Framer Motion |
| **Backend** | FastAPI (Python) |
| **Database** | PostgreSQL + SQLAlchemy |
| **AI/LLM** | Google Gemini via LangChain |
| **Speech-to-Text** | Web Speech API + SpeechRecognition |

---

## 📋 Pages & Features

| Page | Route | Features |
|---|---|---|
| **Landing Page** | `/` | Hero, features, how it works, CTA |
| **Dashboard** | `/dashboard` | KPI cards, charts, AI insights, recent sessions |
| **Interview Setup** | `/interview/setup` | Role, level, type, difficulty, resume upload |
| **Live Interview** | `/interview/live` | AI avatar, voice recording, waveform, transcription |
| **Answer Analysis** | `/interview/analysis` | NLP scores, keywords, AI feedback |
| **Confidence Analysis** | `/confidence` | Voice stability, energy levels, radar chart |
| **Resume Analysis** | `/resume` | Upload, skill detection, AI suggestions |
| **Final Report** | `/report/:id` | Comprehensive report with radar chart |
| **Interview History** | `/history` | Searchable table with filters |
| **Question Bank** | `/question-bank` | Browse and practice common questions |
| **Settings** | `/settings` | Profile, notifications, API config |

---

## 🚀 Quick Start

### Frontend

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate     # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Environment Setup

Create `backend/.env` from `backend/.env.example`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/interviewai
SECRET_KEY=your-secret-key-here
GEMINI_API_KEY=your-gemini-api-key
```

---

## 🎨 Design System

| Token | Value |
|---|---|
| Background | `#0a0e17` (Deep Navy) |
| Primary | `#adc6ff` (AI Blue) |
| Secondary | `#ddb7ff` (Purple) |
| Success | `#4edea3` (Green) |
| Error | `#ffb4ab` (Red) |
| Font (Body) | Geist |
| Font (Code) | JetBrains Mono |

Design pattern: **Glassmorphism** — `backdrop-blur`, semi-transparent cards, subtle borders.

---

## 📦 Project Structure

```
InterviewAI/
├── frontend/
│   ├── src/
│   │   ├── pages/           # All 11 page components
│   │   ├── components/      # Sidebar, Topbar
│   │   ├── layouts/         # DashboardLayout
│   │   ├── services/        # API service layer
│   │   └── hooks/           # Custom React hooks
│   └── index.html
└── backend/
    ├── app/
    │   ├── main.py          # FastAPI entry point
    │   ├── database.py      # Database config
    │   ├── models/          # SQLAlchemy models
    │   ├── routes/          # API routes
    │   ├── ai/              # AI service modules
    │   └── schemas/         # Pydantic schemas
    └── requirements.txt
```

---

## 🤖 AI Features

- **Question Generation**: Gemini generates role-specific questions using LangChain
- **Answer Evaluation**: NLP-powered scoring for technical accuracy, relevance, clarity
- **Speech-to-Text**: Real-time transcription via Web Speech API
- **Confidence Analysis**: Voice stability, speaking pace, filler word detection
- **Resume Analysis**: Skill extraction, keyword matching, ATS scoring
- **Report Generation**: Comprehensive AI-written performance assessment

---

*Built for FYP 2024 🎓 — Using Google Gemini + FastAPI + React*
