import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import InterviewSetup from './pages/InterviewSetup';
import LiveInterview from './pages/LiveInterview';
import AnswerAnalysis from './pages/AnswerAnalysis';
import ConfidenceAnalysis from './pages/ConfidenceAnalysis';
import ResumeAnalysis from './pages/ResumeAnalysis';
import FinalReport from './pages/FinalReport';
import InterviewHistory from './pages/InterviewHistory';
import Settings from './pages/Settings';
import QuestionBank from './pages/QuestionBank';
import Login from './pages/Login';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/interview/setup" element={<InterviewSetup />} />
        <Route path="/interview/live" element={<LiveInterview />} />
        <Route path="/interview/analysis" element={<AnswerAnalysis />} />
        <Route path="/confidence" element={<ConfidenceAnalysis />} />
        <Route path="/resume" element={<ResumeAnalysis />} />
        <Route path="/report/:id" element={<FinalReport />} />
        <Route path="/history" element={<InterviewHistory />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/question-bank" element={<QuestionBank />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;
