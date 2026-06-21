import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const metrics = [
  { label: 'Technical Accuracy', score: 85, color: '#adc6ff', icon: 'code', detail: 'Your technical concepts are well-explained and mostly accurate.' },
  { label: 'Relevance', score: 90, color: '#4edea3', icon: 'target', detail: 'Answer directly addressed the question with good focus.' },
  { label: 'Communication', score: 80, color: '#ddb7ff', icon: 'record_voice_over', detail: 'Clear and structured communication with minor hesitations.' },
];

const keywords = ['Python', 'Machine Learning', 'Neural Networks', 'Gradient Descent', 'Supervised Learning', 'Data Science'];
const missingKeywords = ['Backpropagation', 'Cross-validation', 'Regularization'];

const nlpData = [
  { category: 'Filler Words', count: 3 },
  { category: 'Technical Terms', count: 18 },
  { category: 'Examples Given', count: 4 },
  { category: 'Key Concepts', count: 7 },
];

export default function AnswerAnalysis() {
  const navigate = useNavigate();

  const overallScore = Math.round(metrics.reduce((sum, m) => sum + m.score, 0) / metrics.length);

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <button onClick={() => navigate('/interview/live')} className="text-[#8c909f] hover:text-[#dfe2ef] transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span>
            </button>
            <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              ANSWER ANALYSIS
            </span>
          </div>
          <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '32px', letterSpacing: '-0.02em', color: '#dfe2ef', marginBottom: '8px' }}>
            AI Answer Evaluation
          </h2>
          <p style={{ fontSize: '15px', color: '#c2c6d6', fontFamily: 'Geist' }}>
            Question: "Explain the difference between supervised and unsupervised learning."
          </p>
        </div>
        <button onClick={() => navigate('/report/1')}
          className="px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-105 glow-primary"
          style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>assessment</span>
          Full Report
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          
          {/* Score Cards */}
          <div className="grid grid-cols-3 gap-4">
            {metrics.map((metric) => (
              <div key={metric.label} className="glass-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined" style={{ color: metric.color, fontSize: '20px' }}>{metric.icon}</span>
                  <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.05em' }}>OUT OF 100</span>
                </div>
                <div>
                  <p style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '36px', color: metric.color }}>{metric.score}</p>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist', marginTop: '2px' }}>{metric.label}</p>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#1c1f29' }}>
                  <div className="h-full rounded-full progress-bar" style={{ width: `${metric.score}%`, background: metric.color }} />
                </div>
                <p style={{ fontSize: '12px', color: '#8c909f', fontFamily: 'Geist', lineHeight: '18px' }}>{metric.detail}</p>
              </div>
            ))}
          </div>

          {/* NLP Analysis Chart */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#ddb7ff', fontSize: '20px' }}>psychology</span>
              <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '18px', color: '#dfe2ef' }}>NLP Analysis</h4>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={nlpData} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="category" tick={{ fill: '#8c909f', fontSize: 11, fontFamily: 'Geist' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8c909f', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontFamily: 'Geist' }} />
                <Bar dataKey="count" fill="#ddb7ff" radius={[6, 6, 0, 0]} opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Answer Transcript */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: '18px' }}>article</span>
              <h4 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '16px', color: '#dfe2ef' }}>Your Answer Transcript</h4>
            </div>
            <div className="p-4 rounded-xl" style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p style={{ fontFamily: 'Geist', fontSize: '14px', color: '#c2c6d6', lineHeight: '22px' }}>
                "Supervised learning uses{' '}
                <span style={{ background: 'rgba(173,198,255,0.15)', color: '#adc6ff', borderRadius: '3px', padding: '1px 3px' }}>labeled data</span>
                {' '}to train models. For example, a spam classifier is trained on emails labeled as 'spam' or 'not spam'. The model learns to predict the label for new data.{' '}
                <span style={{ background: 'rgba(78,222,163,0.15)', color: '#4edea3', borderRadius: '3px', padding: '1px 3px' }}>Unsupervised learning</span>
                {' '}works without labels — clustering algorithms like K-Means group similar data points together without predefined categories. Another example is{' '}
                <span style={{ background: 'rgba(173,198,255,0.15)', color: '#adc6ff', borderRadius: '3px', padding: '1px 3px' }}>dimensionality reduction</span>
                {' '}using PCA..."
              </p>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          
          {/* Overall Score */}
          <div className="glass-card rounded-2xl p-6 text-center"
            style={{ background: 'linear-gradient(135deg, rgba(173,198,255,0.05), rgba(221,183,255,0.05))' }}>
            <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>
              OVERALL SCORE
            </p>
            <div className="relative w-36 h-36 mx-auto">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#adc6ff" strokeWidth="8"
                  strokeDasharray={`${overallScore * 2.51} 251`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: '32px', color: '#adc6ff' }}>{overallScore}</p>
                <p style={{ fontSize: '10px', color: '#8c909f', fontFamily: 'JetBrains Mono', letterSpacing: '0.05em' }}>/100</p>
              </div>
            </div>
            <p style={{ fontSize: '14px', color: '#4edea3', fontFamily: 'Geist', fontWeight: 600, marginTop: '12px' }}>Good Performance</p>
          </div>

          {/* Keywords Detected */}
          <div className="glass-card rounded-2xl p-6">
            <h4 style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
              KEYWORDS DETECTED
            </h4>
            <div className="flex flex-wrap gap-2 mb-4">
              {keywords.map(kw => (
                <span key={kw} className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ background: 'rgba(78,222,163,0.1)', border: '1px solid rgba(78,222,163,0.2)', color: '#4edea3', fontFamily: 'Geist' }}>
                  ✓ {kw}
                </span>
              ))}
            </div>
            <p style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px', marginTop: '16px' }}>
              MISSING KEYWORDS
            </p>
            <div className="flex flex-wrap gap-2">
              {missingKeywords.map(kw => (
                <span key={kw} className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ background: 'rgba(255,180,171,0.08)', border: '1px solid rgba(255,180,171,0.2)', color: '#ffb4ab', fontFamily: 'Geist' }}>
                  ✗ {kw}
                </span>
              ))}
            </div>
          </div>

          {/* AI Feedback */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined material-symbols-filled ai-pulse" style={{ color: '#ddb7ff', fontSize: '20px' }}>auto_awesome</span>
              <h4 style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#ddb7ff', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                AI FEEDBACK
              </h4>
            </div>
            <div className="space-y-3">
              {[
                { type: 'strength', icon: 'check_circle', color: '#4edea3', text: 'Strong conceptual explanation with clear examples.' },
                { type: 'strength', icon: 'check_circle', color: '#4edea3', text: 'Good use of real-world analogies (spam classifier).' },
                { type: 'improve', icon: 'info', color: '#adc6ff', text: 'Add practical examples of unsupervised learning applications.' },
                { type: 'improve', icon: 'info', color: '#ddb7ff', text: 'Mention trade-offs between the two approaches.' },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <span className="material-symbols-outlined material-symbols-filled" style={{ color: item.color, fontSize: '16px', marginTop: '1px', flexShrink: 0 }}>{item.icon}</span>
                  <p style={{ fontSize: '12px', color: '#c2c6d6', fontFamily: 'Geist', lineHeight: '18px' }}>{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Next Actions */}
          <div className="flex gap-3">
            <button onClick={() => navigate('/interview/live')}
              className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all hover:bg-white/5"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#c2c6d6', fontFamily: 'Geist' }}>
              Next Question
            </button>
            <button onClick={() => navigate('/report/1')}
              className="flex-1 py-3 rounded-xl text-sm font-bold transition-all hover:scale-105 glow-primary"
              style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
              Full Report
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
