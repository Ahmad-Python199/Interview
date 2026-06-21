import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { resumeApi } from '../services/api';

export default function ResumeAnalysis() {
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (selectedFile: File) => {
    setFile(selectedFile);
    setAnalyzing(true);
    setAnalyzed(false);
    setError(null);
    try {
      const res = await resumeApi.upload(selectedFile);
      setAnalysisData(res);
      setAnalyzed(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to analyze resume. Please check your API configurations.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleUpload(f);
  };

  // Extract dynamic values
  const score = Math.round(analysisData?.score ?? analysisData?.analysis?.score ?? 70);
  const detectedSkills = analysisData?.skills?.list ?? analysisData?.analysis?.skills ?? [];
  const missingSkills = analysisData?.analysis?.missing_skills ?? [];
  const experienceYears = analysisData?.experience_years ?? analysisData?.analysis?.experience_years ?? 0;
  const education = analysisData?.education ?? analysisData?.analysis?.education ?? "Not detected";
  const summaryText = analysisData?.analysis?.summary ?? "Professional profile analyzed successfully.";

  // Format AI recommendations
  const rawSuggestions = analysisData?.analysis?.suggestions ?? [];
  const mappedSuggestions = rawSuggestions.map((s: any, idx: number) => {
    const styling = [
      { icon: 'edit_note', color: '#adc6ff' },
      { icon: 'school', color: '#4edea3' },
      { icon: 'code', color: '#ddb7ff' },
      { icon: 'auto_stories', color: '#adc6ff' }
    ];
    const style = styling[idx % styling.length];
    return {
      icon: style.icon,
      color: style.color,
      title: s.title || "Resume Tip",
      desc: s.desc || s.description || (typeof s === 'string' ? s : '')
    };
  });

  const suggestionsList = mappedSuggestions.length > 0 ? mappedSuggestions : [
    { icon: 'edit_note', color: '#adc6ff', title: 'Improve Project Explanations', desc: 'Quantify your project impact with metrics (e.g., improved accuracy by 15%).' },
    { icon: 'school', color: '#4edea3', title: 'Add Cloud Certifications', desc: 'AWS Machine Learning Specialty or Google Professional ML Engineer.' },
    { icon: 'code', color: '#ddb7ff', title: 'Showcase Deployment Skills', desc: 'Add projects with Flask/FastAPI deployment and Docker containerization.' },
    { icon: 'auto_stories', color: '#adc6ff', title: 'Better Action Verbs', desc: 'Replace "worked on" with "developed", "architected", "optimized".' },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          RESUME ANALYSIS
        </span>
        <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '32px', letterSpacing: '-0.02em', color: '#dfe2ef', marginBottom: '8px', marginTop: '4px' }}>
          AI Resume Analyzer
        </h2>
        <p style={{ fontSize: '15px', color: '#c2c6d6', fontFamily: 'Geist' }}>
          Upload your resume to get AI-powered skill analysis and improvement suggestions.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl border border-[#ffb4ab]/20 bg-[#ffb4ab]/5 flex items-center gap-3 text-[#ffb4ab]">
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>error</span>
          <p style={{ fontSize: '14px', fontFamily: 'Geist' }}>{error}</p>
        </div>
      )}

      {!analyzed ? (
        /* Upload Section */
        <div className="max-w-2xl mx-auto space-y-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('resumeFileInput')?.click()}
            className="rounded-3xl p-16 text-center cursor-pointer transition-all"
            style={{
              border: `2px dashed ${dragOver ? '#adc6ff' : 'rgba(255,255,255,0.12)'}`,
              background: dragOver ? 'rgba(173,198,255,0.05)' : 'rgba(255,255,255,0.02)',
            }}>
            <input
              id="resumeFileInput"
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={(e) => e.target.files && handleUpload(e.target.files[0])}
              style={{ display: 'none' }}
            />
            {analyzing ? (
              <div className="space-y-4">
                <span className="material-symbols-outlined spin-slow" style={{ fontSize: '56px', color: '#adc6ff' }}>psychology</span>
                <p style={{ fontSize: '18px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist' }}>
                  Analyzing your resume...
                </p>
                <p style={{ fontSize: '14px', color: '#8c909f', fontFamily: 'Geist' }}>
                  AI is extracting skills, experiences, and opportunities
                </p>
                <div className="flex items-center justify-center gap-2 mt-4">
                  {['Extracting skills', 'Checking keywords', 'Generating insights'].map((step, i) => (
                    <div key={step} className="flex items-center gap-2">
                      <span className="material-symbols-outlined material-symbols-filled" style={{ fontSize: '14px', color: '#4edea3' }}>check_circle</span>
                      <span style={{ fontSize: '12px', color: '#4edea3', fontFamily: 'Geist' }}>{step}</span>
                      {i < 2 && <span style={{ color: '#424754', margin: '0 4px' }}>→</span>}
                    </div>
                  ))}
                </div>
              </div>
            ) : file ? (
              <div className="space-y-4">
                <span className="material-symbols-outlined material-symbols-filled" style={{ fontSize: '56px', color: '#4edea3' }}>description</span>
                <p style={{ fontSize: '18px', fontWeight: 600, color: '#4edea3', fontFamily: 'Geist' }}>{file.name}</p>
                <p style={{ fontSize: '14px', color: '#8c909f', fontFamily: 'Geist' }}>Ready to analyze</p>
              </div>
            ) : (
              <div className="space-y-4">
                <span className="material-symbols-outlined" style={{ fontSize: '56px', color: '#8c909f' }}>cloud_upload</span>
                <p style={{ fontSize: '20px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist' }}>
                  Drop your resume here
                </p>
                <p style={{ fontSize: '14px', color: '#8c909f', fontFamily: 'Geist' }}>
                  or click to browse files
                </p>
                <div className="flex items-center justify-center gap-4 pt-4">
                  {['PDF', 'DOCX', 'TXT'].map(fmt => (
                    <span key={fmt} className="px-3 py-1 rounded-full text-xs"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#8c909f', fontFamily: 'JetBrains Mono' }}>
                      {fmt}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Analysis Results */
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            
            {/* Resume Score */}
            <div className="glass-card rounded-2xl p-6 flex items-center justify-between">
              <div>
                <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
                  RESUME SCORE
                </p>
                <div className="flex items-baseline gap-3">
                  <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '56px', color: '#adc6ff' }}>{score}</span>
                  <span style={{ fontSize: '24px', color: '#8c909f', fontFamily: 'Geist' }}>/100</span>
                </div>
                <p style={{ fontSize: '14px', color: score >= 80 ? '#4edea3' : '#adc6ff', fontFamily: 'Geist', fontWeight: 600, marginTop: '4px' }}>
                  {score >= 80 ? '🏆 Excellent Profile — Strong candidate' : '📈 Good Foundation — Follow recommendations below to improve'}
                </p>
              </div>
              <div className="flex gap-4">
                {[
                  { label: 'ATS Score', value: `${score}%`, color: '#4edea3' },
                  { label: 'Experience Years', value: `${experienceYears} yrs`, color: '#adc6ff' },
                ].map(item => (
                  <div key={item.label} className="text-center px-4">
                    <p style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '24px', color: item.color }}>{item.value}</p>
                    <p style={{ fontSize: '11px', color: '#8c909f', fontFamily: 'Geist' }}>{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Summary */}
            <div className="glass-card rounded-2xl p-6">
              <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef', marginBottom: '12px' }}>
                AI Profile Summary
              </h4>
              <p style={{ fontSize: '14px', color: '#c2c6d6', fontFamily: 'Geist', lineHeight: '22px' }}>
                {summaryText}
              </p>
            </div>

            {/* Skills Grid */}
            <div className="glass-card rounded-2xl p-6">
              <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef', marginBottom: '20px' }}>
                Detected Skills
              </h4>
              <div className="flex flex-wrap gap-2 mb-8">
                {detectedSkills.length > 0 ? (
                  detectedSkills.map((skill: string) => (
                    <div key={skill} className="flex items-center gap-2 px-3 py-2 rounded-full"
                      style={{ background: 'rgba(78,222,163,0.08)', border: '1px solid rgba(78,222,163,0.2)' }}>
                      <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#4edea3', fontSize: '14px' }}>check_circle</span>
                      <span style={{ fontSize: '13px', color: '#4edea3', fontFamily: 'Geist', fontWeight: 500 }}>{skill}</span>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>No skills detected.</p>
                )}
              </div>

              <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '16px', color: '#dfe2ef', marginBottom: '16px' }}>
                Missing / Recommended Domain Skills
              </h4>
              <div className="flex flex-wrap gap-2">
                {missingSkills.length > 0 ? (
                  missingSkills.map((skill: string) => (
                    <div key={skill} className="flex items-center gap-2 px-3 py-2 rounded-full"
                      style={{ background: 'rgba(255,180,171,0.08)', border: '1px solid rgba(255,180,171,0.2)' }}>
                      <span className="material-symbols-outlined" style={{ color: '#ffb4ab', fontSize: '14px' }}>add_circle</span>
                      <span style={{ fontSize: '13px', color: '#ffb4ab', fontFamily: 'Geist', fontWeight: 500 }}>{skill}</span>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>All core domain skills are well represented.</p>
                )}
              </div>
            </div>

            {/* AI Suggestions */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined material-symbols-filled ai-pulse" style={{ color: '#ddb7ff', fontSize: '20px' }}>auto_awesome</span>
                <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef' }}>AI Suggestions</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suggestionsList.map((s: any, i: number) => (
                  <div key={i} className="p-5 rounded-xl space-y-3"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background: `${s.color}15`, border: `1px solid ${s.color}30` }}>
                        <span className="material-symbols-outlined" style={{ color: s.color, fontSize: '18px' }}>{s.icon}</span>
                      </div>
                      <h5 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '14px', color: '#dfe2ef' }}>{s.title}</h5>
                    </div>
                    <p style={{ fontSize: '13px', color: '#c2c6d6', fontFamily: 'Geist', lineHeight: '20px' }}>{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            
            {/* File Info */}
            <div className="glass-card rounded-2xl p-5">
              <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
                UPLOADED FILE
              </p>
              <div className="flex items-center gap-4 p-4 rounded-xl"
                style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.05)' }}>
                <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#adc6ff', fontSize: '32px' }}>description</span>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist' }}>
                    {file?.name || 'resume.pdf'}
                  </p>
                  <p style={{ fontSize: '12px', color: '#8c909f', fontFamily: 'Geist' }}>
                    {file ? `${(file.size / 1024).toFixed(1)} KB` : '245 KB'}
                  </p>
                </div>
              </div>
            </div>

            {/* Profile Insights */}
            <div className="glass-card rounded-2xl p-6">
              <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
                PROFILE DETAILS
              </p>
              <div className="space-y-4">
                <div>
                  <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f' }}>EXPERIENCE YEARS</span>
                  <p style={{ fontSize: '16px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist', marginTop: '2px' }}>
                    {experienceYears} Year{experienceYears !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/5">
                  <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f' }}>HIGHEST EDUCATION</span>
                  <p style={{ fontSize: '14px', fontWeight: 500, color: '#dfe2ef', fontFamily: 'Geist', marginTop: '2px', lineHeight: '18px' }}>
                    {education}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button className="w-full py-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all hover:bg-white/5"
                style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#c2c6d6', fontFamily: 'Geist' }}
                onClick={() => setAnalyzed(false)}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>upload_file</span>
                Upload New Resume
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
