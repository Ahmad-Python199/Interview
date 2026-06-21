import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { interviewApi, authApi } from '../services/api';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px' }}>
        <p style={{ color: '#8c909f', fontSize: '11px', fontFamily: 'JetBrains Mono', marginBottom: '4px' }}>{label}</p>
        <p style={{ color: '#adc6ff', fontSize: '15px', fontWeight: 700, fontFamily: 'Geist' }}>
          {payload[0].value}{payload[0].name === 'score' || payload[0].name === 'confidence' ? '%' : ''}
        </p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState(() => localStorage.getItem('user_name') || 'User');
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('auth_token')) {
      navigate('/login');
      return;
    }

    async function loadDashboardData() {
      try {
        const user = await authApi.getMe();
        if (user && user.name) {
          setUserName(user.name);
          localStorage.setItem('user_name', user.name);
        }
      } catch (err) {
        console.error('Failed to load user profile', err);
      }

      try {
        const list = await interviewApi.list();
        setInterviews(list || []);
      } catch (err) {
        console.error('Failed to load interviews list', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  // Filter completed interviews
  const completedInterviews = interviews.filter(i => i.status === 'completed');
  const totalInterviewsCount = completedInterviews.length;

  let averageScoreValue = 0;
  let averageConfidenceValue = 0;

  if (totalInterviewsCount > 0) {
    const totalScore = completedInterviews.reduce((sum, i) => sum + (i.overall_score || 0), 0);
    const totalConfidence = completedInterviews.reduce((sum, i) => sum + (i.confidence_score || 0), 0);
    averageScoreValue = Math.round(totalScore / totalInterviewsCount);
    averageConfidenceValue = Math.round(totalConfidence / totalInterviewsCount);
  }

  // Calculate improvement rate: latest score - oldest score
  let improvementRateValue = 0;
  if (totalInterviewsCount > 1) {
    // completedInterviews is sorted by created_at desc (newest first)
    const latestScore = completedInterviews[0].overall_score || 0;
    const oldestScore = completedInterviews[totalInterviewsCount - 1].overall_score || 0;
    improvementRateValue = Math.round(latestScore - oldestScore);
  }

  const kpiCards = [
    { label: 'TOTAL INTERVIEWS', value: totalInterviewsCount.toString(), sub: 'Completed', icon: 'video_camera_front', color: '#adc6ff', glow: 'rgba(173,198,255,0.05)' },
    { label: 'AVERAGE SCORE', value: `${averageScoreValue}%`, sub: totalInterviewsCount > 1 ? `${improvementRateValue >= 0 ? '+' : ''}${improvementRateValue}% ↑` : 'No trend', icon: 'stars', color: '#4edea3', glow: 'rgba(78,222,163,0.05)' },
    { label: 'CONFIDENCE LEVEL', value: `${averageConfidenceValue}%`, sub: 'Target: 90%', icon: 'psychology', color: '#ddb7ff', glow: 'rgba(221,183,255,0.05)' },
    { label: 'IMPROVEMENT RATE', value: `${improvementRateValue >= 0 ? '+' : ''}${improvementRateValue}%`, sub: 'Overall trend', icon: 'trending_up', color: '#adc6ff', glow: 'rgba(173,198,255,0.05)' },
  ];

  // Dynamic Chart Data
  const scoreData = [...completedInterviews]
    .reverse() // oldest first
    .map((item, idx) => ({
      name: `S${idx + 1}`,
      score: item.overall_score || 0,
    }));
  const finalScoreData = scoreData.length > 0 ? scoreData : [{ name: 'None', score: 0 }];

  const confidenceData = [...completedInterviews]
    .reverse() // oldest first
    .map((item, idx) => ({
      name: `S${idx + 1}`,
      confidence: item.confidence_score || 0,
    }));
  const finalConfidenceData = confidenceData.length > 0 ? confidenceData : [{ name: 'None', confidence: 0 }];

  let avgTech = 0;
  let avgComm = 0;
  let avgConf = 0;
  if (totalInterviewsCount > 0) {
    avgTech = Math.round(completedInterviews.reduce((sum, i) => sum + (i.technical_score || 0), 0) / totalInterviewsCount);
    avgComm = Math.round(completedInterviews.reduce((sum, i) => sum + (i.communication_score || 0), 0) / totalInterviewsCount);
    avgConf = Math.round(completedInterviews.reduce((sum, i) => sum + (i.confidence_score || 0), 0) / totalInterviewsCount);
  }

  const skillData = [
    { skill: 'Technical', score: avgTech },
    { skill: 'Communication', score: avgComm },
    { skill: 'Confidence', score: avgConf },
  ];

  const recentInterviews = interviews.slice(0, 5).map(item => ({
    id: item.id,
    role: item.role,
    level: item.experience,
    date: new Date(item.created_at).toLocaleDateString() + ' at ' + new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    score: item.overall_score || 0,
    status: item.status,
    icon: item.type === 'technical' ? 'code' : item.type === 'behavioral' ? 'chat' : 'assessment',
  }));

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-[#adc6ff]/20 border-t-[#adc6ff] animate-spin" />
          <p style={{ fontFamily: 'Geist', fontSize: '15px', color: '#c2c6d6' }}>
            Loading dashboard data...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Welcome Header */}
      <div className="mb-10">
        <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '36px', letterSpacing: '-0.02em', color: '#dfe2ef', marginBottom: '8px' }}>
          Welcome back, {userName}.
        </h2>
        <p style={{ fontSize: '15px', color: '#c2c6d6', fontFamily: 'Geist', maxWidth: '600px' }}>
          {totalInterviewsCount > 0 ? (
            <>
              Your interview readiness has increased by{' '}
              <span style={{ color: '#4edea3', fontWeight: 700 }}>{improvementRateValue >= 0 ? `+${improvementRateValue}` : improvementRateValue}%</span> this week.
              Keep focusing on project detail explanations.
            </>
          ) : (
            "Ready to kickstart your preparation? Start a new mock interview session to get AI-powered analytics and reports."
          )}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        {kpiCards.map((card) => (
          <div key={card.label} className="glass-card rounded-xl p-6 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full blur-2xl" style={{ background: card.glow }} />
            <div className="flex justify-between items-start mb-3">
              <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {card.label}
              </p>
              <span className="material-symbols-outlined" style={{ color: card.color, fontSize: '20px', opacity: 0.7 }}>{card.icon}</span>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '36px', color: '#dfe2ef' }}>{card.value}</h3>
            </div>
            <p style={{ fontSize: '12px', color: card.color, fontFamily: 'Geist', marginTop: '4px' }}>{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left - Charts */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          
          {/* Score Improvement Chart */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef' }}>Score Improvement</h4>
                <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>Your overall performance over time</p>
              </div>
              <select style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#dfe2ef', padding: '6px 12px', fontSize: '13px', fontFamily: 'Geist', outline: 'none' }}>
                <option>Last 6 Months</option>
                <option>Last Year</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={finalScoreData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#adc6ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#adc6ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#8c909f', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#8c909f', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="score" stroke="#adc6ff" strokeWidth={2} fill="url(#scoreGrad)" dot={{ fill: '#adc6ff', strokeWidth: 2, r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Skill Analysis Chart */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef' }}>Skill Analysis</h4>
                <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>Your performance across key categories</p>
              </div>
              <select style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#dfe2ef', padding: '6px 12px', fontSize: '13px', fontFamily: 'Geist', outline: 'none' }}>
                <option>Last 10 Sessions</option>
                <option>Last Month</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={skillData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="skill" tick={{ fill: '#8c909f', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#8c909f', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" fill="#adc6ff" radius={[6, 6, 0, 0]} opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Interviews */}
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef' }}>Recent Interviews</h4>
              <button onClick={() => navigate('/history')}
                style={{ fontSize: '13px', color: '#adc6ff', fontFamily: 'Geist', cursor: 'pointer' }}
                className="hover:opacity-80 transition-opacity">
                View All →
              </button>
            </div>
            <div className="divide-y divide-white/5">
              {recentInterviews.length > 0 ? (
                recentInterviews.map((interview) => (
                  <div key={interview.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/2 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                        style={{ background: '#262a34', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: '24px' }}>{interview.icon}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h5 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '16px', color: '#dfe2ef' }}>{interview.role}</h5>
                          <span className="px-2 py-0.5 rounded-full"
                            style={{
                              fontSize: '10px',
                              fontFamily: 'JetBrains Mono',
                              color: interview.status === 'completed' ? '#4edea3' : '#adc6ff',
                              background: interview.status === 'completed' ? 'rgba(78,222,163,0.1)' : 'rgba(173,198,255,0.1)',
                              border: `1px solid ${interview.status === 'completed' ? 'rgba(78,222,163,0.2)' : 'rgba(173,198,255,0.2)'}`,
                              letterSpacing: '0.05em'
                            }}>
                            {interview.status.toUpperCase()}
                          </span>
                        </div>
                        <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>
                          📅 {interview.date} • Level: {interview.level}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '2px' }}>SCORE</p>
                        <p style={{ fontSize: '28px', fontWeight: 700, color: '#adc6ff', fontFamily: 'Geist' }}>{interview.score}%</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/report/${interview.id}`)}
                          className="px-4 py-2 rounded-xl font-semibold text-sm transition-all hover:scale-105 active:scale-95"
                          style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
                          View Report
                        </button>
                        <button
                          onClick={() => navigate('/interview/setup')}
                          className="px-4 py-2 rounded-xl font-semibold text-sm transition-all hover:bg-white/10"
                          style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#c2c6d6', fontFamily: 'Geist' }}>
                          Retry
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center text-[#8c909f] font-medium" style={{ fontFamily: 'Geist' }}>
                  <span className="material-symbols-outlined block mb-3" style={{ fontSize: '36px', color: '#adc6ff' }}>video_camera_front</span>
                  No interviews completed yet.
                  <button onClick={() => navigate('/interview/setup')}
                    className="block mx-auto mt-4 px-5 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95 glow-primary"
                    style={{ background: '#adc6ff', color: '#002e6a' }}>
                    Start Interview
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side Panel */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* AI Insights */}
          <div className="glass-card rounded-2xl p-6"
            style={{ background: 'linear-gradient(135deg, rgba(173,198,255,0.05), rgba(221,183,255,0.05))' }}>
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined material-symbols-filled ai-pulse" style={{ color: '#ddb7ff', fontSize: '20px' }}>auto_awesome</span>
              <h4 style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#dfe2ef', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>
                AI Insights
              </h4>
            </div>
            <p style={{ fontFamily: 'Geist', fontSize: '15px', color: '#dfe2ef', lineHeight: '22px', marginBottom: '16px' }}>
              {totalInterviewsCount > 0 ? (
                <>
                  "Your technical answers are{' '}
                  <span style={{ color: '#4edea3' }}>strong</span>. Focus on improving{' '}
                  <span style={{ color: '#ddb7ff' }}>project narrative</span> details."
                </>
              ) : (
                "Complete your first mock interview to get personalized coaching feedback and actionable prep advice."
              )}
            </p>
            <div className="space-y-3">
              {totalInterviewsCount > 0 ? (
                [
                  { icon: 'lightbulb', color: '#adc6ff', title: 'Star Method Tweak', desc: 'Try spending 20% more time on the Results phase.' },
                  { icon: 'timer', color: '#ddb7ff', title: 'Pacing Alert', desc: 'You speak faster when discussing system design.' },
                ].map(tip => (
                  <div key={tip.title} className="p-4 rounded-xl flex items-start gap-3"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <span className="material-symbols-outlined" style={{ color: tip.color, fontSize: '18px', marginTop: '2px' }}>{tip.icon}</span>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#dfe2ef', fontFamily: 'Geist', marginBottom: '2px' }}>{tip.title}</p>
                      <p style={{ fontSize: '12px', color: '#8c909f', fontFamily: 'Geist' }}>{tip.desc}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 rounded-xl flex items-start gap-3"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: '18px', marginTop: '2px' }}>lightbulb</span>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: 700, color: '#dfe2ef', fontFamily: 'Geist', marginBottom: '2px' }}>Getting Started</p>
                    <p style={{ fontSize: '12px', color: '#8c909f', fontFamily: 'Geist' }}>Select your job role, experience level, and try out your first practice interview session.</p>
                  </div>
                </div>
              )}
            </div>
            <button className="w-full mt-5 py-3 rounded-xl font-bold text-sm transition-all hover:bg-white/5"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#dfe2ef', fontFamily: 'Geist' }}>
              Generate Custom Prep Plan
            </button>
          </div>

          {/* Confidence Trend Chart */}
          <div className="glass-card rounded-2xl p-6">
            <h4 style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
              CONFIDENCE TREND
            </h4>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={finalConfidenceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#8c909f', fontSize: 9, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#8c909f', fontSize: 9, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="confidence" stroke="#ddb7ff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-3 mt-4">
              {[
                { label: 'STRESS LEVEL', value: totalInterviewsCount > 0 ? 35 : 0, color: '#ffb4ab' },
                { label: 'CLARITY', value: totalInterviewsCount > 0 ? 85 : 0, color: '#4edea3' },
              ].map(item => (
                <div key={item.label}>
                  <p style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.05em', marginBottom: '6px' }}>
                    {item.label}
                  </p>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#1c1f29' }}>
                    <div className="h-full rounded-full progress-bar" style={{ width: `${item.value}%`, background: item.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-card rounded-2xl p-6">
            <h4 style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
              QUICK ACTIONS
            </h4>
            <div className="space-y-3">
              {[
                { icon: 'play_circle', label: 'New Interview', path: '/interview/setup', primary: true },
                { icon: 'description', label: 'Analyze Resume', path: '/resume', primary: false },
                { icon: 'history', label: 'View History', path: '/history', primary: false },
              ].map(action => (
                <button key={action.label}
                  onClick={() => navigate(action.path)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02] active:scale-95"
                  style={action.primary
                    ? { background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }
                    : { border: '1px solid rgba(255,255,255,0.1)', color: '#c2c6d6', fontFamily: 'Geist' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{action.icon}</span>
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
