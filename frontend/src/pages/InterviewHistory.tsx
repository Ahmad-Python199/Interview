import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { interviewApi } from '../services/api';

const filters = ['All', 'Technical', 'Behavioral', 'Mixed', 'System Design'];

export default function InterviewHistory() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    async function fetchHistory() {
      try {
        setLoading(true);
        const list = await interviewApi.list();
        setInterviews(list || []);
      } catch (err: any) {
        console.error(err);
        setError("Failed to load interview history");
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#4edea3';
    if (score >= 70) return '#adc6ff';
    return '#ddb7ff';
  };

  // Filter completed and in-progress interviews
  const filtered = interviews.filter(i => {
    const matchesSearch = i.role.toLowerCase().includes(search.toLowerCase());
    let matchesType = true;
    if (activeFilter !== 'All') {
      const typeKey = activeFilter.toLowerCase().replace(' ', '_');
      matchesType = i.type === typeKey;
    }
    return matchesSearch && matchesType;
  });

  // Sort interviews
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    if (sortBy === 'score') {
      return (b.overall_score || 0) - (a.overall_score || 0);
    }
    if (sortBy === 'role') {
      return a.role.localeCompare(b.role);
    }
    return 0;
  });

  // Dynamic KPIs
  const completed = interviews.filter(i => i.status === 'completed');
  const totalSessions = interviews.length;
  const bestScore = completed.length > 0 ? Math.max(...completed.map(i => i.overall_score || 0)) : 0;
  const avgScore = completed.length > 0 ? Math.round(completed.reduce((sum, i) => sum + (i.overall_score || 0), 0) / completed.length) : 0;

  // Streak Calculation
  const calculateStreak = (sessions: any[]) => {
    if (sessions.length === 0) return 0;
    const dates = sessions.map(s => new Date(s.created_at).toDateString());
    const uniqueDates = Array.from(new Set(dates)).map(d => new Date(d));
    uniqueDates.sort((a, b) => b.getTime() - a.getTime());

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const firstDate = uniqueDates[0];
    firstDate.setHours(0, 0, 0, 0);

    if (firstDate.getTime() !== today.getTime() && firstDate.getTime() !== yesterday.getTime()) {
      return 0;
    }

    let streak = 1;
    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const current = new Date(uniqueDates[i]);
      current.setHours(0, 0, 0, 0);
      const next = new Date(uniqueDates[i + 1]);
      next.setHours(0, 0, 0, 0);

      const diffTime = current.getTime() - next.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        streak++;
      } else if (diffDays > 1) {
        break;
      }
    }
    return streak;
  };

  const streakDays = calculateStreak(interviews);

  const kpis = [
    { label: 'Total Sessions', value: totalSessions.toString(), icon: 'video_camera_front', color: '#adc6ff' },
    { label: 'Best Score', value: `${bestScore}%`, icon: 'emoji_events', color: '#4edea3' },
    { label: 'Avg Score', value: `${avgScore}%`, icon: 'bar_chart', color: '#ddb7ff' },
    { label: 'Streak', value: `${streakDays} day${streakDays !== 1 ? 's' : ''}`, icon: 'local_fire_department', color: '#adc6ff' },
  ];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-[#adc6ff]/20 border-t-[#adc6ff] animate-spin" />
          <p style={{ fontFamily: 'Geist', fontSize: '15px', color: '#c2c6d6' }}>
            Loading interview history...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            INTERVIEW HISTORY
          </span>
          <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '32px', letterSpacing: '-0.02em', color: '#dfe2ef', marginBottom: '6px', marginTop: '4px' }}>
            Your Interview Sessions
          </h2>
          <p style={{ fontSize: '15px', color: '#c2c6d6', fontFamily: 'Geist' }}>
            {sorted.length} sessions listed • Track your progress over time
          </p>
        </div>
        <button
          onClick={() => navigate('/interview/setup')}
          className="px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-105 glow-primary"
          style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
          New Interview
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl border border-[#ffb4ab]/20 bg-[#ffb4ab]/5 flex items-center gap-3 text-[#ffb4ab]">
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>error</span>
          <p style={{ fontSize: '14px', fontFamily: 'Geist' }}>{error}</p>
        </div>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {kpis.map(stat => (
          <div key={stat.label} className="glass-card rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${stat.color}15`, border: `1px solid ${stat.color}25` }}>
              <span className="material-symbols-outlined" style={{ color: stat.color, fontSize: '20px' }}>{stat.icon}</span>
            </div>
            <div>
              <p style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '20px', color: '#dfe2ef' }}>{stat.value}</p>
              <p style={{ fontSize: '11px', color: '#8c909f', fontFamily: 'Geist' }}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter/Search Bar */}
      <div className="glass-card rounded-xl p-4 mb-6 flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '18px' }}>search</span>
          <input
            type="text"
            placeholder="Search by role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg"
            style={{
              background: '#1c1f29',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#dfe2ef',
              fontFamily: 'Geist',
              fontSize: '14px',
              outline: 'none',
            }}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {filters.map(f => (
            <button key={f}
              onClick={() => setActiveFilter(f)}
              className="px-4 py-2 rounded-lg text-sm transition-all"
              style={{
                background: activeFilter === f ? 'rgba(173,198,255,0.1)' : 'transparent',
                border: `1px solid ${activeFilter === f ? 'rgba(173,198,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
                color: activeFilter === f ? '#adc6ff' : '#8c909f',
                fontFamily: 'Geist',
              }}>
              {f}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            background: '#1c1f29',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '8px',
            color: '#dfe2ef',
            padding: '8px 12px',
            fontSize: '13px',
            fontFamily: 'Geist',
            outline: 'none',
          }}>
          <option value="date">Sort by Date</option>
          <option value="score">Sort by Score</option>
          <option value="role">Sort by Role</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {/* Table Header */}
        <div className="grid items-center px-6 py-4 border-b border-white/5"
          style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 1.5fr', background: 'rgba(255,255,255,0.02)' }}>
          {['ROLE', 'DATE', 'SCORE', 'CONFIDENCE', 'LEVEL', 'STATUS', 'ACTIONS'].map(col => (
            <p key={col} style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {col}
            </p>
          ))}
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-white/5">
          {sorted.length > 0 ? (
            sorted.map((interview) => {
              const isCompleted = interview.status === 'completed';
              const dateObj = new Date(interview.created_at);
              const formattedDate = dateObj.toLocaleDateString();
              const formattedTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const icon = interview.type === 'technical' ? 'code' : interview.type === 'behavioral' ? 'chat' : interview.type === 'system_design' ? 'terminal' : 'assessment';

              return (
                <div
                  key={interview.id}
                  className="grid items-center px-6 py-4 hover:bg-white/2 transition-all group"
                  style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 1.5fr' }}>
                  {/* Role */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: '18px' }}>{icon}</span>
                    </div>
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist' }}>{interview.role}</p>
                    </div>
                  </div>

                  {/* Date */}
                  <div>
                    <p style={{ fontSize: '13px', color: '#c2c6d6', fontFamily: 'Geist' }}>{formattedDate}</p>
                    <p style={{ fontSize: '11px', color: '#8c909f', fontFamily: 'JetBrains Mono' }}>{formattedTime}</p>
                  </div>

                  {/* Score */}
                  <div>
                    <p style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '18px', color: isCompleted ? getScoreColor(interview.overall_score) : '#8c909f' }}>
                      {isCompleted ? `${Math.round(interview.overall_score)}%` : '—'}
                    </p>
                  </div>

                  {/* Confidence */}
                  <div>
                    <p style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '18px', color: isCompleted ? getScoreColor(interview.confidence_score) : '#8c909f' }}>
                      {isCompleted ? `${Math.round(interview.confidence_score)}%` : '—'}
                    </p>
                  </div>

                  {/* Level */}
                  <div>
                    <span className="px-2 py-1 rounded-full text-xs"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#c2c6d6', fontFamily: 'Geist' }}>
                      {interview.experience}
                    </span>
                  </div>

                  {/* Status */}
                  <div>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ background: isCompleted ? '#4edea3' : '#adc6ff' }} />
                      <span style={{ fontSize: '13px', color: isCompleted ? '#4edea3' : '#adc6ff', fontFamily: 'Geist', textTransform: 'capitalize' }}>
                        {interview.status}
                      </span>
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {isCompleted ? (
                      <button
                        onClick={() => navigate(`/report/${interview.id}`)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                        style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
                        View Report
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate('/interview/setup')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                        style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
                        Resume
                      </button>
                    )}
                    <button
                      onClick={() => navigate('/interview/setup')}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-white/10"
                      style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#c2c6d6', fontFamily: 'Geist' }}>
                      Retry
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-12 text-center text-[#8c909f] font-medium" style={{ fontFamily: 'Geist' }}>
              <span className="material-symbols-outlined block mb-3" style={{ fontSize: '36px', color: '#adc6ff' }}>history</span>
              No interviews found.
              <button onClick={() => navigate('/interview/setup')}
                className="block mx-auto mt-4 px-5 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95 glow-primary"
                style={{ background: '#adc6ff', color: '#002e6a' }}>
                Start Interview
              </button>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between">
          <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>
            Showing {sorted.length} of {totalSessions} session{totalSessions !== 1 ? 's' : ''}
          </p>
          <div className="flex gap-2">
            <button
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-[#8c909f] cursor-not-allowed"
              disabled>
              Previous
            </button>
            <button
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-[#8c909f] cursor-not-allowed"
              disabled>
              Next
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
