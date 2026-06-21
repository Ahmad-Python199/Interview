import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const features = [
  {
    icon: 'record_voice_over',
    color: '#adc6ff',
    bg: 'rgba(173,198,255,0.08)',
    title: 'AI Voice Interview',
    desc: 'Practice realistic interviews with an AI interviewer that asks contextual follow-up questions.',
  },
  {
    icon: 'psychology',
    color: '#ddb7ff',
    bg: 'rgba(221,183,255,0.08)',
    title: 'Smart Answer Analysis',
    desc: 'Get instant AI evaluation of your answers with detailed NLP-powered feedback.',
  },
  {
    icon: 'speed',
    color: '#4edea3',
    bg: 'rgba(78,222,163,0.08)',
    title: 'Confidence Tracking',
    desc: 'Measure your speaking confidence, pace, and detect filler words in real time.',
  },
  {
    icon: 'trending_up',
    color: '#adc6ff',
    bg: 'rgba(173,198,255,0.08)',
    title: 'Career Improvement',
    desc: 'Track your progress and get personalized action plans to improve interview skills.',
  },
];

const stats = [
  { value: '12,000+', label: 'Professionals' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '50+', label: 'Job Roles' },
  { value: '4.9★', label: 'Rating' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [waveHeights, setWaveHeights] = useState([8, 16, 24, 32, 20, 14, 28, 10, 22, 18]);

  useEffect(() => {
    const interval = setInterval(() => {
      setWaveHeights(prev => prev.map(() => Math.random() * 28 + 6));
    }, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: '#0a0e17' }}>
      {/* Ambient bg shaders */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #4d8eff 0%, transparent 70%)' }} />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full opacity-8"
          style={{ background: 'radial-gradient(circle, #6f00be 0%, transparent 70%)' }} />
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 rounded-full opacity-6"
          style={{ background: 'radial-gradient(circle, #00a572 0%, transparent 70%)' }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 w-full py-5 px-6 border-b border-white/5">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center glow-primary"
              style={{ background: '#4d8eff' }}>
              <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#00285d' }}>psychology</span>
            </div>
            <div>
              <span className="font-bold tracking-tight" style={{ color: '#adc6ff', fontSize: '20px', fontFamily: 'Geist' }}>
                InterviewAI
              </span>
              <span className="hidden sm:block text-xs ml-2" style={{ color: '#8c909f', fontFamily: 'JetBrains Mono', letterSpacing: '0.1em' }}>
                Smart Simulator
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="px-4 py-2 rounded-lg text-sm transition-all hover:bg-white/5"
              style={{ color: '#c2c6d6', fontFamily: 'Geist' }}>
              Dashboard
            </Link>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105 glow-primary"
              style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
              Sign In
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 max-w-[1280px] mx-auto px-6 pt-16 pb-24 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-8"
        >
          <div className="space-y-4">
            <span className="inline-block px-3 py-1 rounded-full border text-xs font-medium tracking-[0.2em]"
              style={{
                color: '#6ffbbe',
                borderColor: 'rgba(111,251,190,0.3)',
                background: 'rgba(111,251,190,0.05)',
                fontFamily: 'JetBrains Mono',
              }}>
              NEXT-GEN MOCK INTERVIEWS
            </span>
            <h1 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '48px', lineHeight: '56px', letterSpacing: '-0.02em', color: '#dfe2ef' }}>
              AI Interview{' '}
              <span style={{ color: '#adc6ff', fontStyle: 'italic' }}>Practice Platform</span>
            </h1>
            <p style={{ fontSize: '16px', lineHeight: '24px', color: '#c2c6d6', fontFamily: 'Geist', maxWidth: '480px' }}>
              Practice realistic interviews, improve your communication, and get AI-powered feedback. 
              Master the art of the perfect response with our advanced neural simulator.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate('/interview/setup')}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 glow-primary"
              style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist', fontSize: '15px' }}>
              <span className="material-symbols-outlined">play_circle</span>
              Start Mock Interview
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
            <button
              onClick={() => navigate('/resume')}
              className="glass-card flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold transition-all hover:bg-white/10"
              style={{ color: '#dfe2ef', fontFamily: 'Geist', fontSize: '15px' }}>
              <span className="material-symbols-outlined">description</span>
              Analyze Resume
            </button>
          </div>

          {/* Social Proof */}
          <div className="flex items-center gap-6 pt-2">
            <div className="flex -space-x-3">
              {['#4d8eff', '#6f00be', '#00a572'].map((color, i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-white font-bold text-sm"
                  style={{ background: `linear-gradient(135deg, ${color}, ${color}90)`, borderColor: '#0a0e17' }}>
                  {['A', 'S', 'M'][i]}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '14px', color: '#c2c6d6', fontFamily: 'Geist' }}>
              Joined by <span style={{ color: '#dfe2ef', fontWeight: 700 }}>12,000+</span> professionals
            </p>
          </div>
        </motion.div>

        {/* Right: AI Interface Mockup */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative flex items-center justify-center"
        >
          <div className="glass-card w-full max-w-md rounded-3xl p-6 relative overflow-hidden float-animation">
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: 'linear-gradient(to bottom, rgba(173,198,255,0.05) 0%, transparent 100%)' }} />

            {/* AI Avatar */}
            <div className="flex flex-col items-center py-6 gap-6">
              <div className="relative">
                <div className="absolute inset-0 rounded-full blur-3xl opacity-30"
                  style={{ background: '#4d8eff' }} />
                <div className="relative w-24 h-24 rounded-full border-2 flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #4d8eff, #6f00be)', borderColor: 'rgba(173,198,255,0.3)' }}>
                  <span className="material-symbols-outlined material-symbols-filled" style={{ fontSize: '48px', color: 'white' }}>smart_toy</span>
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2"
                  style={{ background: '#4edea3', borderColor: '#0a0e17' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '12px', color: '#003824' }}>mic</span>
                </div>
              </div>

              {/* AI Label */}
              <div className="text-center">
                <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                  AI INTERVIEWER
                </p>
                <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist' }}>
                  Aria — Senior Recruiter AI
                </h3>
              </div>

              {/* Question Card */}
              <div className="w-full rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#adc6ff', letterSpacing: '0.1em', marginBottom: '8px' }}>
                  CURRENT QUESTION
                </p>
                <p style={{ fontSize: '14px', color: '#dfe2ef', fontFamily: 'Geist', lineHeight: '20px' }}>
                  "Explain the difference between supervised and unsupervised learning with examples."
                </p>
              </div>

              {/* Waveform */}
              <div className="flex items-center gap-1 h-10">
                {waveHeights.map((h, i) => (
                  <div
                    key={i}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: '4px',
                      height: `${h}px`,
                      background: i % 3 === 0 ? '#adc6ff' : i % 3 === 1 ? '#ddb7ff' : '#4edea3',
                      opacity: 0.7 + (i % 3) * 0.1,
                    }}
                  />
                ))}
              </div>

              {/* Score Preview */}
              <div className="w-full grid grid-cols-3 gap-2">
                {[
                  { label: 'Accuracy', value: '87%', color: '#adc6ff' },
                  { label: 'Relevance', value: '92%', color: '#4edea3' },
                  { label: 'Clarity', value: '79%', color: '#ddb7ff' },
                ].map(item => (
                  <div key={item.label} className="rounded-xl p-3 text-center"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <p style={{ fontSize: '18px', fontWeight: 700, color: item.color, fontFamily: 'Geist' }}>{item.value}</p>
                    <p style={{ fontSize: '10px', color: '#8c909f', fontFamily: 'JetBrains Mono', textTransform: 'uppercase' }}>{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <section className="relative z-10 border-y border-white/5 py-8">
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p style={{ fontSize: '28px', fontWeight: 700, color: '#adc6ff', fontFamily: 'Geist', letterSpacing: '-0.02em' }}>
                {stat.value}
              </p>
              <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 max-w-[1280px] mx-auto px-6 py-24">
        <div className="text-center mb-16 space-y-4">
          <span className="inline-block px-3 py-1 rounded-full border text-xs font-medium tracking-[0.2em]"
            style={{ color: '#ddb7ff', borderColor: 'rgba(221,183,255,0.3)', background: 'rgba(221,183,255,0.05)', fontFamily: 'JetBrains Mono' }}>
            PLATFORM FEATURES
          </span>
          <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '36px', color: '#dfe2ef', letterSpacing: '-0.02em' }}>
            Everything You Need to Ace Your Interview
          </h2>
          <p style={{ fontSize: '16px', color: '#c2c6d6', fontFamily: 'Geist', maxWidth: '600px', margin: '0 auto' }}>
            Our AI-powered platform gives you the tools to practice, analyze, and improve your interview performance.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass-card rounded-2xl p-6 space-y-4 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: f.bg, border: `1px solid ${f.color}30` }}>
                <span className="material-symbols-outlined" style={{ color: f.color, fontSize: '24px' }}>{f.icon}</span>
              </div>
              <h3 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '17px', color: '#dfe2ef' }}>{f.title}</h3>
              <p style={{ fontSize: '14px', color: '#c2c6d6', fontFamily: 'Geist', lineHeight: '20px' }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 py-20" style={{ background: 'rgba(255,255,255,0.01)' }}>
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center mb-16 space-y-4">
            <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '36px', color: '#dfe2ef', letterSpacing: '-0.02em' }}>
              How InterviewAI Works
            </h2>
            <p style={{ fontSize: '16px', color: '#c2c6d6', fontFamily: 'Geist' }}>
              Three simple steps to interview mastery
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: 'tune', title: 'Setup Your Session', desc: 'Select your job role, experience level, and interview type. Upload your resume for personalized questions.' },
              { step: '02', icon: 'mic', title: 'Practice with AI', desc: 'Answer questions using your voice. Our AI conducts a realistic mock interview with follow-up questions.' },
              { step: '03', icon: 'insights', title: 'Get AI Feedback', desc: 'Receive detailed analysis of your answers, confidence score, and actionable improvement suggestions.' },
            ].map((step) => (
              <div key={step.step} className="glass-card rounded-2xl p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto border"
                  style={{ background: 'rgba(173,198,255,0.05)', borderColor: 'rgba(173,198,255,0.2)' }}>
                  <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: '26px' }}>{step.icon}</span>
                </div>
                <div>
                  <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em' }}>
                    STEP {step.step}
                  </p>
                  <h3 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef', marginTop: '4px' }}>
                    {step.title}
                  </h3>
                </div>
                <p style={{ fontSize: '14px', color: '#c2c6d6', fontFamily: 'Geist', lineHeight: '20px' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 max-w-[1280px] mx-auto px-6 py-24 text-center">
        <div className="glass-card rounded-3xl p-12 space-y-6 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(circle at 50% 50%, rgba(77,142,255,0.08) 0%, transparent 70%)' }} />
          <span className="material-symbols-outlined material-symbols-filled" style={{ fontSize: '48px', color: '#adc6ff' }}>rocket_launch</span>
          <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '36px', color: '#dfe2ef', letterSpacing: '-0.02em' }}>
            Ready to Ace Your Next Interview?
          </h2>
          <p style={{ fontSize: '16px', color: '#c2c6d6', fontFamily: 'Geist', maxWidth: '500px', margin: '0 auto' }}>
            Join thousands of professionals who use InterviewAI to land their dream jobs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button
              onClick={() => navigate('/interview/setup')}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold transition-all hover:scale-105 glow-primary"
              style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist', fontSize: '15px' }}>
              <span className="material-symbols-outlined">play_circle</span>
              Start Free Interview
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="glass-card flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold transition-all hover:bg-white/10"
              style={{ color: '#dfe2ef', fontFamily: 'Geist', fontSize: '15px' }}>
              View Dashboard
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-12">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#4d8eff' }}>
                  <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#00285d', fontSize: '18px' }}>psychology</span>
                </div>
                <span style={{ color: '#adc6ff', fontWeight: 700, fontFamily: 'Geist' }}>InterviewAI</span>
              </div>
              <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist', lineHeight: '20px' }}>
                AI-powered mock interview platform for professionals and students.
              </p>
            </div>
            {[
              { title: 'Product', links: ['Dashboard', 'Start Interview', 'Resume Analysis', 'Question Bank'] },
              { title: 'Analytics', links: ['Performance', 'Confidence', 'History', 'Reports'] },
              { title: 'Company', links: ['About', 'Blog', 'Privacy', 'Terms'] },
            ].map(col => (
              <div key={col.title} className="space-y-3">
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#dfe2ef', fontFamily: 'Geist' }}>{col.title}</h4>
                {col.links.map(link => (
                  <p key={link} style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist', cursor: 'pointer' }}
                    className="hover:text-[#adc6ff] transition-colors">{link}</p>
                ))}
              </div>
            ))}
          </div>
          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>
              © 2024 InterviewAI. All rights reserved. Built for FYP 🎓
            </p>
            <div className="flex items-center gap-4">
              {['github', 'linkedin', 'twitter'].map(social => (
                <button key={social} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all"
                  style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#8c909f' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>link</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
