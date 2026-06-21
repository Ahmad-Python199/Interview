import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { interviewApi } from '../services/api';

const jobRoles = ['AI Engineer', 'Python Developer', 'Data Scientist', 'Web Developer', 'ML Engineer', 'DevOps Engineer', 'Product Manager'];
const experienceLevels = ['Beginner', 'Intermediate', 'Advanced'];
const interviewTypes = ['Technical', 'HR', 'Mixed'];
const difficulties = ['Easy', 'Medium', 'Hard'];

export default function InterviewSetup() {
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!localStorage.getItem('auth_token')) {
      navigate('/login');
    }
  }, [navigate]);

  const [step] = useState(1);
  const [form, setForm] = useState({
    role: '',
    experience: '',
    type: '',
    difficulty: '',
    resumeFile: null as File | null,
  });
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (file: File) => {
    setForm(prev => ({ ...prev, resumeFile: file }));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleStartInterview = async () => {
    setLoading(true);
    try {
      const interview = await interviewApi.start({
        role: form.role,
        experience: form.experience,
        type: form.type === 'HR' ? 'behavioral' : form.type.toLowerCase(),
        difficulty: form.difficulty.toLowerCase(),
        total_questions: 5,
      });
      navigate('/interview/live', { state: { interviewId: interview.id } });
    } catch (err) {
      console.error(err);
      alert('Failed to start interview. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = form.role && form.experience && form.type && form.difficulty;

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate('/dashboard')} className="text-[#8c909f] hover:text-[#dfe2ef] transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>arrow_back</span>
          </button>
          <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            START INTERVIEW
          </span>
        </div>
        <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '32px', letterSpacing: '-0.02em', color: '#dfe2ef', marginBottom: '8px' }}>
          Setup Your Interview Session
        </h2>
        <p style={{ fontSize: '15px', color: '#c2c6d6', fontFamily: 'Geist' }}>
          Configure your mock interview to get the most relevant practice experience.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-2 mb-10">
        {['Configure', 'Upload Resume', 'Start'].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all`}
              style={{
                background: step > i + 1 ? 'rgba(78,222,163,0.1)' : step === i + 1 ? 'rgba(173,198,255,0.1)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${step > i + 1 ? 'rgba(78,222,163,0.3)' : step === i + 1 ? 'rgba(173,198,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
                color: step > i + 1 ? '#4edea3' : step === i + 1 ? '#adc6ff' : '#8c909f',
                fontFamily: 'JetBrains Mono',
              }}>
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                {step > i + 1 ? 'check_circle' : `looks_${i + 1}`}
              </span>
              {s}
            </div>
            {i < 2 && <div className="w-8 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Form Panel */}
        <div className="col-span-12 lg:col-span-8">
          <div className="glass-card rounded-2xl p-8 space-y-8">

            {/* Job Role */}
            <div className="space-y-3">
              <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                JOB ROLE
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '18px' }}>work</span>
                <select
                  value={form.role}
                  onChange={(e) => setForm(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full pl-12 pr-4 py-4 rounded-xl appearance-none cursor-pointer"
                  style={{
                    background: '#1c1f29',
                    border: `1px solid ${form.role ? 'rgba(173,198,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
                    color: form.role ? '#dfe2ef' : '#8c909f',
                    fontFamily: 'Geist',
                    fontSize: '15px',
                    outline: 'none',
                  }}>
                  <option value="">Select job role...</option>
                  {jobRoles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#8c909f', fontSize: '18px' }}>expand_more</span>
              </div>
            </div>

            {/* Experience Level */}
            <div className="space-y-3">
              <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                EXPERIENCE LEVEL
              </label>
              <div className="grid grid-cols-3 gap-3">
                {experienceLevels.map(level => (
                  <button
                    key={level}
                    onClick={() => setForm(prev => ({ ...prev, experience: level }))}
                    className="py-4 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02] active:scale-95"
                    style={{
                      background: form.experience === level ? 'rgba(173,198,255,0.1)' : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${form.experience === level ? 'rgba(173,198,255,0.4)' : 'rgba(255,255,255,0.08)'}`,
                      color: form.experience === level ? '#adc6ff' : '#c2c6d6',
                      fontFamily: 'Geist',
                    }}>
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Interview Type */}
            <div className="space-y-3">
              <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                INTERVIEW TYPE
              </label>
              <div className="grid grid-cols-3 gap-3">
                {interviewTypes.map((type) => {
                  const icons: Record<string, string> = { Technical: 'code', HR: 'group', Mixed: 'hub' };
                  return (
                    <button
                      key={type}
                      onClick={() => setForm(prev => ({ ...prev, type }))}
                      className="py-4 px-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95"
                      style={{
                        background: form.type === type ? 'rgba(221,183,255,0.1)' : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${form.type === type ? 'rgba(221,183,255,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        color: form.type === type ? '#ddb7ff' : '#c2c6d6',
                        fontFamily: 'Geist',
                      }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>{icons[type]}</span>
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty */}
            <div className="space-y-3">
              <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                DIFFICULTY LEVEL
              </label>
              <div className="grid grid-cols-3 gap-3">
                {difficulties.map((diff) => {
                  const colors: Record<string, string> = { Easy: '#4edea3', Medium: '#adc6ff', Hard: '#ffb4ab' };
                  return (
                    <button
                      key={diff}
                      onClick={() => setForm(prev => ({ ...prev, difficulty: diff }))}
                      className="py-4 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02] active:scale-95"
                      style={{
                        background: form.difficulty === diff ? `${colors[diff]}15` : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${form.difficulty === diff ? `${colors[diff]}50` : 'rgba(255,255,255,0.08)'}`,
                        color: form.difficulty === diff ? colors[diff] : '#c2c6d6',
                        fontFamily: 'Geist',
                      }}>
                      {diff}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Resume Upload */}
            <div className="space-y-3">
              <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                RESUME UPLOAD <span style={{ color: '#8c909f' }}>(OPTIONAL)</span>
              </label>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById('resumeInput')?.click()}
                className="relative rounded-2xl p-10 text-center cursor-pointer transition-all"
                style={{
                  border: `2px dashed ${dragOver ? '#adc6ff' : form.resumeFile ? 'rgba(78,222,163,0.4)' : 'rgba(255,255,255,0.1)'}`,
                  background: dragOver ? 'rgba(173,198,255,0.05)' : form.resumeFile ? 'rgba(78,222,163,0.03)' : 'rgba(255,255,255,0.02)',
                }}>
                <input
                  id="resumeInput"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])}
                  style={{ display: 'none' }}
                />
                {form.resumeFile ? (
                  <>
                    <span className="material-symbols-outlined material-symbols-filled" style={{ fontSize: '40px', color: '#4edea3' }}>description</span>
                    <p style={{ fontSize: '15px', fontWeight: 600, color: '#4edea3', fontFamily: 'Geist', marginTop: '12px' }}>
                      {form.resumeFile.name}
                    </p>
                    <p style={{ fontSize: '12px', color: '#8c909f', fontFamily: 'Geist', marginTop: '4px' }}>
                      {(form.resumeFile.size / 1024).toFixed(1)} KB • Click to change
                    </p>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined" style={{ fontSize: '40px', color: '#8c909f' }}>cloud_upload</span>
                    <p style={{ fontSize: '15px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist', marginTop: '12px' }}>
                      Drag & drop your resume here
                    </p>
                    <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist', marginTop: '4px' }}>
                      or click to browse • PDF, DOC, DOCX supported
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Preview Panel */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Session Preview */}
          <div className="glass-card rounded-2xl p-6">
            <h4 style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '16px' }}>
              SESSION PREVIEW
            </h4>
            <div className="space-y-4">
              {[
                { label: 'Role', value: form.role || 'Not selected', icon: 'work' },
                { label: 'Level', value: form.experience || 'Not selected', icon: 'signal_cellular_alt' },
                { label: 'Type', value: form.type || 'Not selected', icon: 'category' },
                { label: 'Difficulty', value: form.difficulty || 'Not selected', icon: 'tune' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-3 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#8c909f' }}>{item.icon}</span>
                    <span style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>{item.label}</span>
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: item.value !== 'Not selected' ? '#adc6ff' : '#424754', fontFamily: 'Geist' }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* What to Expect */}
          <div className="glass-card rounded-2xl p-6">
            <h4 style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '16px' }}>
              WHAT TO EXPECT
            </h4>
            <div className="space-y-3">
              {[
                { icon: 'quiz', text: '5-8 AI-generated questions' },
                { icon: 'mic', text: 'Voice recording & analysis' },
                { icon: 'timer', text: '~30 minute session' },
                { icon: 'analytics', text: 'Instant detailed report' },
              ].map(item => (
                <div key={item.text} className="flex items-center gap-3">
                  <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#4edea3' }}>{item.icon}</span>
                  <span style={{ fontSize: '13px', color: '#c2c6d6', fontFamily: 'Geist' }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={handleStartInterview}
            disabled={!isFormValid || loading}
            className="w-full py-5 rounded-2xl font-bold text-base flex items-center justify-center gap-3 transition-all"
            style={{
              background: isFormValid ? '#adc6ff' : 'rgba(255,255,255,0.05)',
              color: isFormValid ? '#002e6a' : '#424754',
              fontFamily: 'Geist',
              fontSize: '16px',
              cursor: isFormValid ? 'pointer' : 'not-allowed',
              boxShadow: isFormValid ? '0 0 20px rgba(173,198,255,0.3)' : 'none',
              transform: isFormValid ? 'scale(1)' : 'scale(1)',
            }}>
            {loading ? (
              <>
                <span className="material-symbols-outlined spin-slow">refresh</span>
                Setting up your session...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined material-symbols-filled">play_circle</span>
                Start Interview
                <span className="material-symbols-outlined">arrow_forward</span>
              </>
            )}
          </button>

          {!isFormValid && (
            <p style={{ fontSize: '12px', color: '#8c909f', fontFamily: 'Geist', textAlign: 'center' }}>
              Please select all options to continue
            </p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
