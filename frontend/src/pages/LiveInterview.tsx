import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { interviewApi } from '../services/api';
import { useSpeechRecognition } from '../hooks/useInterview';

export default function LiveInterview() {
  const navigate = useNavigate();
  const location = useLocation();
  const interviewId = location.state?.interviewId || parseInt(localStorage.getItem('current_interview_id') || '1', 10);
  const [userName, setUserName] = useState(() => localStorage.getItem('user_name') || 'User');

  useEffect(() => {
    const cached = localStorage.getItem('user_name');
    if (cached) {
      setUserName(cached);
    }
  }, []);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questionText, setQuestionText] = useState('Generating question...');
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [loadingQuestion, setLoadingQuestion] = useState(true);

  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [timer, setTimer] = useState(0);
  const [answerTimer, setAnswerTimer] = useState(0);
  const [transcribedText, setTranscribedText] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [waveHeights, setWaveHeights] = useState(Array(20).fill(8));
  const [showEndModal, setShowEndModal] = useState(false);
  const intervalRef = useRef<any>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [aiWaveHeights, setAiWaveHeights] = useState(Array(12).fill(4));

  const { transcript, startListening, stopListening } = useSpeechRecognition();

  // Speak question helper
  const speakQuestion = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (!text || text === 'Generating question...' || text.startsWith("Failed to generate")) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural'))) ||
                  voices.find(v => v.lang.startsWith('en'));
    if (voice) {
      utterance.voice = voice;
    }
    window.speechSynthesis.speak(utterance);
  };

  // Trigger speech when question changes
  useEffect(() => {
    if (questionText && questionText !== 'Generating question...' && !questionText.startsWith("Failed to generate")) {
      const t = setTimeout(() => speakQuestion(questionText), 200);
      return () => clearTimeout(t);
    }
  }, [questionText]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Animate AI speaking waveform
  useEffect(() => {
    if (isSpeaking) {
      const interval = setInterval(() => {
        setAiWaveHeights(prev => prev.map(() => Math.random() * 24 + 4));
      }, 150);
      return () => clearInterval(interval);
    } else {
      setAiWaveHeights(Array(12).fill(4));
    }
  }, [isSpeaking]);

  // Load question dynamically from backend
  const fetchQuestion = async (index: number) => {
    setLoadingQuestion(true);
    setQuestionText('Generating question...');
    try {
      const q = await interviewApi.getQuestion(interviewId, index);
      setQuestionText(q.question);
      setTotalQuestions(q.total_questions);
    } catch (err) {
      console.error(err);
      setQuestionText("Failed to generate question. Please click next to retry.");
    } finally {
      setLoadingQuestion(false);
    }
  };

  useEffect(() => {
    fetchQuestion(currentQuestionIndex);
  }, [currentQuestionIndex]);

  // Sync transcription state with speech recognition hook
  useEffect(() => {
    setTranscribedText(transcript);
  }, [transcript]);

  // Session timer
  useEffect(() => {
    const t = setInterval(() => setTimer(prev => prev + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // Waveform animation when recording
  useEffect(() => {
    if (isRecording) {
      const waveInterval = setInterval(() => {
        setWaveHeights(prev => prev.map(() => Math.random() * 28 + 4));
      }, 200);
      return () => clearInterval(waveInterval);
    } else {
      setWaveHeights(Array(20).fill(5));
    }
  }, [isRecording]);

  // Answer timer
  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => setAnswerTimer(prev => prev + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRecording]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    setAnswerTimer(0);
    setTranscribedText('');
    startListening();
  };

  const handleStopRecording = async () => {
    setIsRecording(false);
    stopListening();
    setAiThinking(true);

    try {
      // Submit answer to backend
      await interviewApi.submitAnswer({
        interview_id: interviewId,
        question_index: currentQuestionIndex,
        question: questionText,
        answer_text: transcript || "No answer provided.",
      });

      // Move to next question or complete
      if (currentQuestionIndex < totalQuestions - 1) {
        setAiThinking(false);
        setCurrentQuestionIndex(prev => prev + 1);
        setTranscribedText('');
        setAnswerTimer(0);
      } else {
        // Complete the interview and navigate to final report
        await interviewApi.complete(interviewId);
        setAiThinking(false);
        navigate(`/report/${interviewId}`);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to submit answer. Moving to next question.');
      setAiThinking(false);
      if (currentQuestionIndex < totalQuestions - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setTranscribedText('');
        setAnswerTimer(0);
      } else {
        navigate(`/dashboard`);
      }
    }
  };

  const handleNextQuestion = async () => {
    setIsRecording(false);
    stopListening();
    setAiThinking(true);

    try {
      // Submit skipped answer
      await interviewApi.submitAnswer({
        interview_id: interviewId,
        question_index: currentQuestionIndex,
        question: questionText,
        answer_text: "Skipped question.",
      });

      if (currentQuestionIndex < totalQuestions - 1) {
        setAiThinking(false);
        setCurrentQuestionIndex(prev => prev + 1);
        setTranscribedText('');
        setAnswerTimer(0);
      } else {
        await interviewApi.complete(interviewId);
        setAiThinking(false);
        navigate(`/report/${interviewId}`);
      }
    } catch (err) {
      console.error(err);
      setAiThinking(false);
      if (currentQuestionIndex < totalQuestions - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setTranscribedText('');
        setAnswerTimer(0);
      } else {
        navigate(`/dashboard`);
      }
    }
  };

  const handleEndAndAnalyze = async () => {
    setShowEndModal(false);
    setAiThinking(true);
    try {
      await interviewApi.complete(interviewId);
      navigate(`/report/${interviewId}`);
    } catch (err) {
      console.error(err);
      navigate('/dashboard');
    } finally {
      setAiThinking(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0a0e17' }}>
      {/* Top Bar */}
      <header className="flex justify-between items-center px-8 py-4 border-b border-white/5"
        style={{ background: 'rgba(15,19,28,0.95)' }}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#4d8eff' }}>
              <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#00285d', fontSize: '16px' }}>psychology</span>
            </div>
            <span style={{ color: '#adc6ff', fontWeight: 700, fontFamily: 'Geist' }}>InterviewAI</span>
          </div>
          <div className="h-5 w-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full recording-pulse" style={{ background: '#ffb4ab' }} />
            <span style={{ fontSize: '12px', fontFamily: 'JetBrains Mono', color: '#ffb4ab', letterSpacing: '0.1em' }}>
              LIVE SESSION
            </span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          {/* Question Progress */}
          <div className="flex items-center gap-2">
            {Array.from({ length: totalQuestions }).map((_, i) => (
              <div key={i} className="w-2 h-2 rounded-full transition-all"
                style={{ background: i < currentQuestionIndex ? '#4edea3' : i === currentQuestionIndex ? '#adc6ff' : 'rgba(255,255,255,0.1)' }} />
            ))}
            <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', marginLeft: '8px' }}>
              {currentQuestionIndex + 1}/{totalQuestions}
            </span>
          </div>
          {/* Session Timer */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.08)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '14px', color: '#8c909f' }}>timer</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: '14px', color: '#dfe2ef', fontWeight: 600 }}>
              {formatTime(timer)}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-12 gap-0 overflow-hidden">
        
        {/* LEFT - AI Interviewer */}
        <div className="col-span-12 lg:col-span-7 flex flex-col p-6 gap-5 border-r border-white/5">
          
          {/* AI Avatar Area */}
          <div className="glass-card rounded-3xl p-8 flex flex-col items-center gap-6">
            <div className="flex items-center justify-between w-full">
              <div>
                <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                  AI INTERVIEWER
                </p>
                <h3 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef' }}>
                  Aria — Senior Recruiter AI
                </h3>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                style={{ background: 'rgba(78,222,163,0.1)', border: '1px solid rgba(78,222,163,0.2)' }}>
                <div className="w-2 h-2 rounded-full bg-[#4edea3] animate-pulse" />
                <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#4edea3', letterSpacing: '0.08em' }}>ACTIVE</span>
              </div>
            </div>

            {/* AI Avatar */}
            <div className="relative">
              <div className="absolute inset-0 rounded-full blur-3xl opacity-20" style={{ background: '#4d8eff' }} />
              <div className="relative w-32 h-32 rounded-full flex items-center justify-center border-2"
                style={{ background: 'linear-gradient(135deg, #4d8eff, #6f00be)', borderColor: 'rgba(173,198,255,0.3)' }}>
                <span className="material-symbols-outlined material-symbols-filled" style={{ fontSize: '64px', color: 'white' }}>smart_toy</span>
              </div>
              {/* AI Speaking indicator */}
              {isSpeaking && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full ai-pulse bg-gradient-to-r from-[#4d8eff] to-[#ddb7ff]"
                  style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: 'white', letterSpacing: '0.1em' }}>
                  SPEAKING
                </div>
              )}
            </div>

            {/* AI Waveform */}
            <div className="flex items-center justify-center gap-1 h-10">
              {aiWaveHeights.map((h, i) => (
                <div key={i} className="rounded-full transition-all duration-150"
                  style={{
                    width: '3px',
                    height: `${h}px`,
                    background: isSpeaking ? '#adc6ff' : '#4d8eff',
                    opacity: 0.6 + (i % 3) * 0.15,
                  }} />
              ))}
            </div>
          </div>

          {/* Question Card */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: '18px' }}>quiz</span>
                <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  QUESTION {currentQuestionIndex + 1} OF {totalQuestions}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => speakQuestion(questionText)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:scale-105 active:scale-95 ${
                    isSpeaking 
                      ? 'bg-[#adc6ff]/20 border border-[#adc6ff]/40 text-[#adc6ff]' 
                      : 'bg-white/5 border border-white/10 text-[#c2c6d6] hover:bg-white/10'
                  }`}
                  style={{ fontFamily: 'Geist' }}
                  title="Read question aloud"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                    {isSpeaking ? 'volume_up' : 'volume_mute'}
                  </span>
                  {isSpeaking ? 'Speaking...' : 'Read Aloud'}
                </button>
                {aiThinking && (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full"
                    style={{ background: 'rgba(221,183,255,0.1)', border: '1px solid rgba(221,183,255,0.2)' }}>
                    <span className="material-symbols-outlined ai-pulse" style={{ color: '#ddb7ff', fontSize: '14px' }}>auto_awesome</span>
                    <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#ddb7ff' }}>AI Processing...</span>
                  </div>
                )}
              </div>
            </div>
            <p style={{ fontFamily: 'Geist', fontSize: '18px', fontWeight: 600, color: '#dfe2ef', lineHeight: '28px' }}>
              "{questionText}"
            </p>
          </div>

          {/* Transcription Area */}
          <div className="glass-card rounded-2xl p-5 flex-1 min-h-[120px]">
            <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>
              LIVE TRANSCRIPTION
            </p>
            {transcribedText ? (
              <p style={{ fontFamily: 'Geist', fontSize: '14px', color: '#dfe2ef', lineHeight: '22px' }}>
                {transcribedText}
                {isRecording && <span className="inline-block w-0.5 h-4 bg-[#adc6ff] ml-1 animate-pulse" />}
              </p>
            ) : (
              <p style={{ fontSize: '14px', color: '#424754', fontFamily: 'Geist', fontStyle: 'italic' }}>
                {isRecording ? 'Listening to your answer...' : 'Press the microphone button to start answering.'}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT - Candidate Area */}
        <div className="col-span-12 lg:col-span-5 flex flex-col p-6 gap-5">
          
          {/* Camera Preview */}
          <div className="glass-card rounded-2xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
            {isCameraOff ? (
              <div className="w-full h-full flex items-center justify-center"
                style={{ background: '#1c1f29' }}>
                <div className="text-center">
                  <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#424754' }}>videocam_off</span>
                  <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist', marginTop: '8px' }}>Camera is off</p>
                </div>
              </div>
            ) : (
              <div className="w-full h-full relative" style={{ background: 'linear-gradient(135deg, #1c1f29, #262a34)' }}>
                {/* Candidate placeholder */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#4d8eff] to-[#6f00be] flex items-center justify-center text-white font-bold text-3xl">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                </div>
                {/* Camera label */}
                <div className="absolute top-3 left-3 flex items-center gap-2 px-2 py-1 rounded-lg"
                  style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '12px', color: '#4edea3' }}>videocam</span>
                  <span style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#dfe2ef', letterSpacing: '0.08em' }}>YOU</span>
                </div>
              </div>
            )}
          </div>

          {/* Stats Panel */}
          <div className="glass-card rounded-2xl p-5 grid grid-cols-2 gap-4">
            <div className="text-center py-2">
              <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
                ANSWER TIME
              </p>
              <p style={{ fontFamily: 'JetBrains Mono', fontSize: '24px', fontWeight: 700, color: '#adc6ff' }}>
                {formatTime(answerTimer)}
              </p>
            </div>
            <div className="text-center py-2">
              <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
                MIC STATUS
              </p>
              <div className="flex items-center justify-center gap-2">
                {isRecording ? (
                  <>
                    <div className="w-2 h-2 rounded-full recording-pulse" style={{ background: '#ffb4ab' }} />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffb4ab', fontFamily: 'Geist' }}>Recording</span>
                  </>
                ) : (
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#8c909f', fontFamily: 'Geist' }}>Standby</span>
                )}
              </div>
            </div>
          </div>

          {/* Waveform Visualization */}
          {isRecording && (
            <div className="glass-card rounded-2xl p-5">
              <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>
                VOICE WAVEFORM
              </p>
              <div className="flex items-center justify-center gap-1 h-16">
                {waveHeights.map((h, i) => (
                  <div key={i} className="rounded-full transition-all duration-150"
                    style={{
                      width: '4px',
                      height: `${h}px`,
                      background: i % 3 === 0 ? '#adc6ff' : i % 3 === 1 ? '#ddb7ff' : '#4edea3',
                      opacity: 0.7 + (i % 4) * 0.08,
                    }} />
                ))}
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="glass-card rounded-2xl p-5">
            <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '16px' }}>
              CONTROLS
            </p>
            <div className="flex items-center gap-3 justify-center">
              {/* Mute */}
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="w-14 h-14 rounded-2xl flex items-center justify-center font-semibold transition-all hover:scale-110 active:scale-95"
                style={{
                  background: isMuted ? 'rgba(255,180,171,0.15)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${isMuted ? 'rgba(255,180,171,0.3)' : 'rgba(255,255,255,0.1)'}`,
                  color: isMuted ? '#ffb4ab' : '#c2c6d6',
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>{isMuted ? 'mic_off' : 'mic'}</span>
              </button>

              {/* Main Record Button */}
              <button
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                disabled={aiThinking || loadingQuestion}
                className="w-20 h-20 rounded-2xl flex flex-col items-center justify-center gap-1 font-bold transition-all hover:scale-105 active:scale-95"
                style={{
                  background: isRecording ? 'rgba(255,180,171,0.2)' : '#adc6ff',
                  border: `2px solid ${isRecording ? 'rgba(255,180,171,0.5)' : '#adc6ff'}`,
                  color: isRecording ? '#ffb4ab' : '#002e6a',
                  boxShadow: isRecording ? '0 0 20px rgba(255,180,171,0.3)' : '0 0 20px rgba(173,198,255,0.3)',
                }}>
                <span className="material-symbols-outlined material-symbols-filled" style={{ fontSize: '28px' }}>
                  {isRecording ? 'stop' : 'mic'}
                </span>
                <span style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', letterSpacing: '0.05em' }}>
                  {isRecording ? 'STOP' : 'RECORD'}
                </span>
              </button>

              {/* Camera */}
              <button
                onClick={() => setIsCameraOff(!isCameraOff)}
                className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                style={{
                  background: isCameraOff ? 'rgba(255,180,171,0.15)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${isCameraOff ? 'rgba(255,180,171,0.3)' : 'rgba(255,255,255,0.1)'}`,
                  color: isCameraOff ? '#ffb4ab' : '#c2c6d6',
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>{isCameraOff ? 'videocam_off' : 'videocam'}</span>
              </button>

              {/* Next */}
              <button
                onClick={handleNextQuestion}
                disabled={aiThinking || loadingQuestion}
                className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                style={{ background: 'rgba(78,222,163,0.1)', border: '1px solid rgba(78,222,163,0.2)', color: '#4edea3' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>skip_next</span>
              </button>
            </div>

            {/* End Interview */}
            <button
              onClick={() => setShowEndModal(true)}
              className="w-full mt-4 py-3 rounded-xl text-sm font-semibold transition-all hover:bg-[rgba(255,180,171,0.1)]"
              style={{ border: '1px solid rgba(255,180,171,0.2)', color: '#ffb4ab', fontFamily: 'Geist' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', verticalAlign: 'middle', marginRight: '6px' }}>call_end</span>
              End Interview
            </button>
          </div>
        </div>
      </div>

      {/* End Interview Modal */}
      {showEndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="glass-card rounded-3xl p-8 max-w-md w-full mx-4 text-center space-y-6">
            <span className="material-symbols-outlined material-symbols-filled" style={{ fontSize: '48px', color: '#ffb4ab' }}>warning</span>
            <div>
              <h3 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '22px', color: '#dfe2ef', marginBottom: '8px' }}>
                End Interview?
              </h3>
              <p style={{ fontSize: '14px', color: '#8c909f', fontFamily: 'Geist' }}>
                You've completed {currentQuestionIndex + 1} of {totalQuestions} questions. Your answers will be analyzed.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowEndModal(false)}
                className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all hover:bg-white/5"
                style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#c2c6d6', fontFamily: 'Geist' }}>
                Continue
              </button>
              <button
                onClick={handleEndAndAnalyze}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
                style={{ background: '#ffb4ab', color: '#690005', fontFamily: 'Geist' }}>
                End & Analyze
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
