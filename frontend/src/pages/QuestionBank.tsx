import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';

const categories = ['All', 'AI/ML', 'Python', 'Data Science', 'Web Dev', 'System Design', 'Behavioral'];

const questions = [
  { id: 1, category: 'AI/ML', difficulty: 'Hard', role: 'AI Engineer', question: 'Explain the transformer architecture and its attention mechanism.', tags: ['Transformers', 'NLP', 'Attention'] },
  { id: 2, category: 'AI/ML', difficulty: 'Medium', role: 'ML Engineer', question: 'What is gradient descent and how does batch size affect training?', tags: ['Optimization', 'Training', 'Deep Learning'] },
  { id: 3, category: 'Python', difficulty: 'Easy', role: 'Python Developer', question: 'Explain the difference between lists and tuples in Python.', tags: ['Python', 'Data Structures'] },
  { id: 4, category: 'Data Science', difficulty: 'Medium', role: 'Data Scientist', question: 'How do you handle missing data in a dataset?', tags: ['Data Cleaning', 'Statistics'] },
  { id: 5, category: 'System Design', difficulty: 'Hard', role: 'AI Engineer', question: 'Design a real-time recommendation system for an e-commerce platform.', tags: ['System Design', 'Scalability', 'ML'] },
  { id: 6, category: 'AI/ML', difficulty: 'Hard', role: 'Data Scientist', question: 'Explain the bias-variance tradeoff and how to manage it.', tags: ['Statistics', 'Model Selection'] },
  { id: 7, category: 'Behavioral', difficulty: 'Easy', role: 'All Roles', question: 'Tell me about a time you faced a technical challenge and how you overcame it.', tags: ['STAR Method', 'Leadership'] },
  { id: 8, category: 'Web Dev', difficulty: 'Medium', role: 'Web Developer', question: 'What is the difference between REST and GraphQL APIs?', tags: ['API', 'Backend', 'Web'] },
];

const difficultyColors: Record<string, string> = {
  Easy: '#4edea3',
  Medium: '#adc6ff',
  Hard: '#ffb4ab',
};

export default function QuestionBank() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [bookmarked, setBookmarked] = useState<number[]>([]);

  const filtered = questions.filter(q =>
    (activeCategory === 'All' || q.category === activeCategory) &&
    q.question.toLowerCase().includes(search.toLowerCase())
  );

  const toggleBookmark = (id: number) => {
    setBookmarked(prev => prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]);
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-start mb-8">
        <div>
          <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            QUESTION BANK
          </span>
          <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '32px', letterSpacing: '-0.02em', color: '#dfe2ef', marginBottom: '6px', marginTop: '4px' }}>
            Interview Questions
          </h2>
          <p style={{ fontSize: '15px', color: '#c2c6d6', fontFamily: 'Geist' }}>
            {filtered.length} questions • Browse and practice common interview questions
          </p>
        </div>
        <button onClick={() => navigate('/interview/setup')}
          className="px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-105 glow-primary"
          style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>play_circle</span>
          Practice Now
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '20px' }}>search</span>
        <input
          type="text"
          placeholder="Search questions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl"
          style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2ef', fontFamily: 'Geist', fontSize: '15px', outline: 'none' }}
        />
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map(cat => (
          <button key={cat}
            onClick={() => setActiveCategory(cat)}
            className="px-4 py-2 rounded-full text-sm transition-all"
            style={{
              background: activeCategory === cat ? 'rgba(173,198,255,0.1)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${activeCategory === cat ? 'rgba(173,198,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
              color: activeCategory === cat ? '#adc6ff' : '#8c909f',
              fontFamily: 'Geist',
            }}>
            {cat}
          </button>
        ))}
      </div>

      {/* Questions Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.map(q => (
          <div key={q.id} className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="px-2 py-1 rounded-full text-xs font-medium"
                  style={{
                    background: `${difficultyColors[q.difficulty]}15`,
                    border: `1px solid ${difficultyColors[q.difficulty]}30`,
                    color: difficultyColors[q.difficulty],
                    fontFamily: 'JetBrains Mono',
                    letterSpacing: '0.05em',
                  }}>
                  {q.difficulty}
                </span>
                <span className="text-sm" style={{ color: '#8c909f', fontFamily: 'Geist' }}>{q.category}</span>
                <span style={{ color: '#424754' }}>•</span>
                <span className="text-sm" style={{ color: '#8c909f', fontFamily: 'Geist' }}>{q.role}</span>
              </div>
              <button onClick={() => toggleBookmark(q.id)} className="transition-all hover:scale-110">
                <span className="material-symbols-outlined"
                  style={{
                    color: bookmarked.includes(q.id) ? '#adc6ff' : '#424754',
                    fontSize: '20px',
                    fontVariationSettings: bookmarked.includes(q.id) ? "'FILL' 1" : "'FILL' 0",
                  }}>
                  bookmark
                </span>
              </button>
            </div>

            <p style={{ fontFamily: 'Geist', fontSize: '16px', fontWeight: 500, color: '#dfe2ef', lineHeight: '24px' }}>
              {q.question}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {q.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 rounded text-xs"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#8c909f', fontFamily: 'Geist' }}>
                    {tag}
                  </span>
                ))}
              </div>
              <button onClick={() => navigate('/interview/setup')}
                className="px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                style={{ background: 'rgba(173,198,255,0.08)', border: '1px solid rgba(173,198,255,0.2)', color: '#adc6ff', fontFamily: 'Geist' }}>
                Practice This
              </button>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
