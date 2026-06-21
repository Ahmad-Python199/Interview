import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const navItems = [
  { path: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { path: '/interview/setup', icon: 'play_circle', label: 'Start Interview' },
  { path: '/resume', icon: 'description', label: 'Resume Analysis' },
  { path: '/question-bank', icon: 'library_books', label: 'Question Bank' },
  { path: '/confidence', icon: 'analytics', label: 'Performance Analytics' },
  { path: '/history', icon: 'history', label: 'Interview History' },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [userName, setUserName] = useState(() => localStorage.getItem('user_name') || 'User');

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_name');
    localStorage.removeItem('current_interview_id');
    navigate('/login');
  };

  useEffect(() => {
    const handleStorageChange = () => {
      setUserName(localStorage.getItem('user_name') || 'User');
    };
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(handleStorageChange, 1000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  return (
    <aside className="fixed left-0 top-0 h-full w-[280px] bg-surface/90 backdrop-blur-xl border-r border-white/10 shadow-xl z-50 flex flex-col py-6"
      style={{ background: 'rgba(15,19,28,0.95)' }}>
      {/* Logo */}
      <div className="px-6 mb-10">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center glow-primary"
            style={{ background: '#4d8eff' }}>
            <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#00285d' }}>psychology</span>
          </div>
          <div>
            <h1 className="font-bold tracking-tight" style={{ color: '#adc6ff', fontSize: '20px', fontFamily: 'Geist, sans-serif' }}>
              InterviewAI
            </h1>
            <p style={{ fontSize: '10px', letterSpacing: '0.2em', color: '#8c909f', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase' }}>
              Smart Simulator
            </p>
          </div>
        </Link>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path === '/interview/setup' && location.pathname.startsWith('/interview'));
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all active:scale-95 ${
                isActive
                  ? 'border-l-4 border-[#adc6ff] bg-[#adc6ff]/5 text-[#adc6ff] font-bold'
                  : 'text-[#c2c6d6] hover:bg-white/5 hover:text-[#dfe2ef]'
              }`}
            >
              <span className={`material-symbols-outlined ${isActive ? 'material-symbols-filled' : ''}`}
                style={{ fontSize: '20px' }}>
                {item.icon}
              </span>
              <span style={{ fontSize: '14px', fontFamily: 'Geist, sans-serif' }}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Settings */}
      <div className="px-3 pt-6 border-t border-white/5">
        <Link
          to="/settings"
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            location.pathname === '/settings'
              ? 'border-l-4 border-[#adc6ff] bg-[#adc6ff]/5 text-[#adc6ff] font-bold'
              : 'text-[#c2c6d6] hover:bg-white/5 hover:text-[#dfe2ef]'
          }`}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>settings</span>
          <span style={{ fontSize: '14px', fontFamily: 'Geist, sans-serif' }}>Settings</span>
        </Link>

        {/* User Profile at bottom */}
        <div className="flex items-center justify-between px-4 py-3 mt-2 border-t border-white/5 pt-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4d8eff] to-[#6f00be] flex items-center justify-center text-white text-sm font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#dfe2ef' }}>{userName}</p>
              <p style={{ fontSize: '10px', color: '#8c909f', fontFamily: 'JetBrains Mono', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Pro Member
              </p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-1.5 rounded-lg hover:bg-white/5 text-[#ffb4ab] transition-colors"
            title="Sign Out"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
