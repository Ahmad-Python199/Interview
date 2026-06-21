import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { reportsApi } from '../services/api';

export default function FinalReport() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!id) {
        setError("Report ID is required");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const data = await reportsApi.getReport(id);
        setReport(data);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Failed to load performance report");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-[#adc6ff]/20 border-t-[#adc6ff] animate-spin" />
          <p style={{ fontFamily: 'Geist', color: '#8c909f', fontSize: '15px' }}>
            Analyzing interview performance and generating report...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !report) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#ffb4ab' }}>error</span>
          <p style={{ fontFamily: 'Geist', color: '#dfe2ef', fontSize: '18px', fontWeight: 600 }}>
            {error || "Report not found"}
          </p>
          <button onClick={() => navigate('/dashboard')}
            className="px-5 py-2.5 rounded-xl font-bold text-sm bg-white/5 hover:bg-white/10 transition-all text-[#adc6ff]"
            style={{ border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'Geist' }}>
            Return to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const overallScore = Math.round(report.overall_score);
  const techScore = Math.round(report.technical_score);
  const commScore = Math.round(report.communication_score);
  const confScore = Math.round(report.confidence_score);

  // Compute average relevance from answers if available
  const avgRelevance = report.answer_breakdown && report.answer_breakdown.length > 0
    ? Math.round(report.answer_breakdown.reduce((sum: number, item: any) => sum + (item.scores?.relevance ?? 0), 0) / report.answer_breakdown.length)
    : Math.round((techScore + commScore) / 2);

  const skillScores = [
    { category: 'Technical Skills', score: techScore, color: '#adc6ff', icon: 'code', detail: 'Evaluates your technical depth, domain concepts, and code architecture correctness.' },
    { category: 'Communication', score: commScore, color: '#4edea3', icon: 'record_voice_over', detail: 'Evaluates your verbal clarity, structure of responses, and storytelling.' },
    { category: 'Confidence', score: confScore, color: '#ddb7ff', icon: 'psychology', detail: 'Analyzes pause indicators, pace consistency, and filler word counts.' },
    { category: 'Relevance', score: avgRelevance, color: '#adc6ff', icon: 'lightbulb', detail: 'Measures how directly and effectively you addressed each question.' },
  ];

  const radarData = [
    { subject: 'Technical', score: techScore },
    { subject: 'Communication', score: commScore },
    { subject: 'Confidence', score: confScore },
    { subject: 'Relevance', score: avgRelevance },
  ];

  let performanceRating = "Needs Practice";
  let ratingColor = "#ffb4ab";
  if (overallScore >= 80) {
    performanceRating = "Strong Performance — Ready for Interviews";
    ratingColor = "#4edea3";
  } else if (overallScore >= 60) {
    performanceRating = "Good Performance — Solid Foundation";
    ratingColor = "#adc6ff";
  }

  const role = report.interview?.role || 'Interviewee';
  const experience = report.interview?.experience || 'All Levels';
  const difficulty = report.interview?.difficulty || 'Medium';
  const totalQ = report.interview?.total_questions || 5;

  const strengths: string[] = report.strengths && report.strengths.length > 0
    ? report.strengths
    : ["Completed all questions in the mock interview.", "Attempted technical and behavioral scenarios."];

  const weakAreas: string[] = report.weaknesses && report.weaknesses.length > 0
    ? report.weaknesses
    : ["No critical weaknesses flagged. Keep practicing to maintain excellence."];

  const recommendations: string[] = report.recommendations && report.recommendations.length > 0
    ? report.recommendations
    : [
        "Structure behavioral answers using the STAR method (Situation, Task, Action, Result).",
        "Deepen technical answers by adding metrics, scale considerations, and trade-offs.",
        "Practice speaking continuously without long pauses to reduce filler word usage."
      ];

  const formattedDate = new Date(report.created_at).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <button onClick={() => navigate('/dashboard')} className="text-[#8c909f] hover:text-[#dfe2ef] transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span>
            </button>
            <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              INTERVIEW REPORT
            </span>
          </div>
          <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '32px', letterSpacing: '-0.02em', color: '#dfe2ef', marginBottom: '6px' }}>
            Final Interview Report
          </h2>
          <div className="flex items-center gap-3">
            <span style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>
              📅 {formattedDate}
            </span>
            <span style={{ color: '#424754' }}>•</span>
            <span style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>
              🎯 {role} • {experience}
            </span>
            <span style={{ color: '#424754' }}>•</span>
            <span style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>
              ⚡ Difficulty: {difficulty}
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all hover:bg-white/5"
            style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#c2c6d6', fontFamily: 'Geist' }}
            onClick={() => window.print()}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>print</span>
            Print Report
          </button>
          <button onClick={() => navigate('/interview/setup')}
            className="px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-105 glow-primary"
            style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>replay</span>
            Retry Interview
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          
          {/* Overall Score Banner */}
          <div className="glass-card rounded-2xl p-8"
            style={{ background: 'linear-gradient(135deg, rgba(77,142,255,0.08), rgba(111,0,190,0.08))' }}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  OVERALL PERFORMANCE SCORE
                </p>
                <div className="flex items-baseline gap-3">
                  <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '64px', color: '#adc6ff', lineHeight: 1 }}>
                    {overallScore}
                  </span>
                  <span style={{ fontSize: '24px', color: '#8c909f', fontFamily: 'Geist' }}>/100</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined material-symbols-filled" style={{ color: ratingColor, fontSize: '18px' }}>verified</span>
                  <span style={{ fontSize: '14px', color: ratingColor, fontWeight: 600, fontFamily: 'Geist' }}>
                    {performanceRating}
                  </span>
                </div>
              </div>
              <div className="flex gap-6">
                {[
                  { label: 'Questions', value: `${report.answer_breakdown?.length || totalQ}/${totalQ}` },
                  { label: 'Session Type', value: report.interview?.type || 'mixed' },
                  { label: 'Level', value: report.interview?.experience || 'All' },
                ].map(stat => (
                  <div key={stat.label} className="text-center">
                    <p style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '20px', color: '#dfe2ef' }}>{stat.value}</p>
                    <p style={{ fontSize: '11px', color: '#8c909f', fontFamily: 'Geist', marginTop: '2px' }}>{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Category Scores */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skillScores.map((skill) => (
              <div key={skill.category} className="glass-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${skill.color}15`, border: `1px solid ${skill.color}30` }}>
                      <span className="material-symbols-outlined" style={{ color: skill.color, fontSize: '20px' }}>{skill.icon}</span>
                    </div>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist' }}>{skill.category}</p>
                    </div>
                  </div>
                  <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '24px', color: skill.color }}>{skill.score}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: '#1c1f29' }}>
                  <div className="h-full rounded-full progress-bar" style={{ width: `${skill.score}%`, background: skill.color }} />
                </div>
                <p style={{ fontSize: '12px', color: '#8c909f', fontFamily: 'Geist', lineHeight: '18px' }}>{skill.detail}</p>
              </div>
            ))}
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#4edea3', fontSize: '20px' }}>thumb_up</span>
                <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '16px', color: '#dfe2ef' }}>Strengths</h4>
              </div>
              <div className="space-y-3">
                {strengths.map((s, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#4edea3', fontSize: '16px', marginTop: '1px', flexShrink: 0 }}>star</span>
                    <p style={{ fontSize: '13px', color: '#c2c6d6', fontFamily: 'Geist', lineHeight: '20px' }}>{s}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined" style={{ color: '#ffb4ab', fontSize: '20px' }}>trending_up</span>
                <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '16px', color: '#dfe2ef' }}>Areas to Improve</h4>
              </div>
              <div className="space-y-3">
                {weakAreas.map((w, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="material-symbols-outlined" style={{ color: '#ffb4ab', fontSize: '16px', marginTop: '1px', flexShrink: 0 }}>arrow_upward</span>
                    <p style={{ fontSize: '13px', color: '#c2c6d6', fontFamily: 'Geist', lineHeight: '20px' }}>{w}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Final Feedback */}
          <div className="glass-card rounded-2xl p-6"
            style={{ background: 'linear-gradient(135deg, rgba(221,183,255,0.05), rgba(173,198,255,0.05))' }}>
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined material-symbols-filled ai-pulse" style={{ color: '#ddb7ff', fontSize: '22px' }}>auto_awesome</span>
              <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef' }}>AI Final Assessment</h4>
            </div>
            <div className="p-5 rounded-xl bg-white/[0.02] border border-white/5">
              <p style={{ fontFamily: 'Geist', fontSize: '15px', color: '#c2c6d6', lineHeight: '24px', whiteSpace: 'pre-wrap' }}>
                {report.ai_feedback}
              </p>
            </div>
          </div>

          {/* Detailed Question-by-Question Breakdown */}
          {report.answer_breakdown && report.answer_breakdown.length > 0 && (
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: '20px' }}>list_alt</span>
                <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef' }}>Question Breakdown</h4>
              </div>
              <div className="space-y-6">
                {report.answer_breakdown.map((item: any, idx: number) => {
                  const scores = item.scores || {};
                  return (
                    <div key={idx} className="p-5 rounded-xl border border-white/5 space-y-4"
                      style={{ background: 'rgba(255,255,255,0.01)' }}>
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-3">
                        <div>
                          <span style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#adc6ff', letterSpacing: '0.1em' }}>
                            QUESTION #{idx + 1}
                          </span>
                          <h5 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '15px', color: '#dfe2ef', marginTop: '2px' }}>
                            {item.question}
                          </h5>
                        </div>
                        <div className="flex gap-4">
                          {[
                            { name: 'Technical', val: scores.technical, color: '#adc6ff' },
                            { name: 'Relevance', val: scores.relevance, color: '#4edea3' },
                            { name: 'Communication', val: scores.communication, color: '#ddb7ff' },
                          ].map(s => (
                            <div key={s.name} className="text-center min-w-[70px]">
                              <p style={{ fontSize: '9px', color: '#8c909f', textTransform: 'uppercase', fontFamily: 'Geist' }}>{s.name}</p>
                              <p style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '14px', color: s.color }}>{s.val ?? 0}%</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p style={{ fontSize: '13px', color: '#dfe2ef', fontFamily: 'Geist' }}>
                          <strong style={{ color: '#8c909f' }}>Answer Given:</strong>
                          <span className="block mt-1 p-3 rounded bg-white/[0.01] border border-white/5 italic text-sm text-[#c2c6d6]">
                            "{item.answer_text || 'No answer recorded.'}"
                          </span>
                        </p>
                        <p style={{ fontSize: '13px', color: '#c2c6d6', fontFamily: 'Geist', lineHeight: '20px' }}>
                          <strong style={{ color: '#8c909f' }}>AI Feedback:</strong> {item.feedback || "Feedback not generated."}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          
          {/* Radar Chart */}
          <div className="glass-card rounded-2xl p-6">
            <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
              SKILL RADAR
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#8c909f', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                <Radar name="Score" dataKey="score" stroke="#adc6ff" fill="#adc6ff" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Actionable Recommendations Plan */}
          <div className="glass-card rounded-2xl p-6">
            <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
              RECOMMENDED ACTIONS
            </p>
            <div className="space-y-4">
              {recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: '18px', marginTop: '2px' }}>
                    {i === 0 ? 'assignment_turned_in' : i === 1 ? 'school' : 'auto_graph'}
                  </span>
                  <div>
                    <p style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase' }}>ACTION {i + 1}</p>
                    <p style={{ fontSize: '13px', fontWeight: 500, color: '#dfe2ef', fontFamily: 'Geist', lineHeight: '18px' }}>{rec}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Next Steps Buttons */}
          <div className="space-y-3">
            <button onClick={() => navigate('/interview/setup')}
              className="w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:scale-105 glow-primary"
              style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>replay</span>
              Start New Interview
            </button>
            <button onClick={() => navigate('/confidence', { state: { interviewId: report.interview_id } })}
              className="w-full py-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all hover:bg-white/5"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#c2c6d6', fontFamily: 'Geist' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>analytics</span>
              View Confidence Report
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
