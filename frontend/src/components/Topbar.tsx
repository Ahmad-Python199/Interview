import { useState, useEffect } from 'react';

interface TopbarProps {
  title?: string;
}

export default function Topbar({ title }: TopbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [userName, setUserName] = useState(() => localStorage.getItem('user_name') || 'User');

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
    <header className="fixed top-0 right-0 w-[calc(100%-280px)] h-16 backdrop-blur-md border-b border-white/10 shadow-sm z-40 flex justify-between items-center px-6"
      style={{ background: 'rgba(15,19,28,0.85)' }}>
      
      {/* Search Bar */}
      <div className="flex items-center gap-4">
        {title && (
          <span style={{ fontFamily: 'Geist, sans-serif', fontWeight: 600, fontSize: '16px', color: '#dfe2ef', marginRight: '12px' }}>
            {title}
          </span>
        )}
        <div className="relative flex items-center">
          <span className="material-symbols-outlined absolute left-3" 
            style={{ color: '#8c909f', fontSize: '18px' }}>search</span>
          <input
            type="text"
            placeholder="Search sessions, tips, or analysis..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-1.5 rounded-full text-sm w-80 focus:w-96 transition-all duration-300"
            style={{
              background: '#181b25',
              border: '1px solid rgba(255,255,255,0.05)',
              color: '#dfe2ef',
              outline: 'none',
              fontFamily: 'Geist, sans-serif',
              fontSize: '13px',
            }}
          />
        </div>
      </div>

      {/* Right Area */}
      <div className="flex items-center gap-4">
        {/* AI Status */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-[#ddb7ff]/20"
          style={{ background: 'rgba(221,183,255,0.08)' }}>
          <div className="w-2 h-2 rounded-full bg-[#ddb7ff] ai-pulse" />
          <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', color: '#ddb7ff', letterSpacing: '0.05em' }}>
            AI READY
          </span>
        </div>

        {/* Notifications */}
        <button className="relative hover:bg-white/5 rounded-full p-2 transition-all"
          style={{ color: '#c2c6d6' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full border-2"
            style={{ background: '#ffb4ab', borderColor: '#0f131c' }} />
        </button>

        {/* User */}
        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
          <div className="text-right">
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#dfe2ef' }}>{userName}</p>
            <p style={{ fontSize: '10px', color: '#8c909f', fontFamily: 'JetBrains Mono', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Pro Member
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4d8eff] to-[#6f00be] flex items-center justify-center text-white font-bold border border-[#adc6ff]/30 cursor-pointer">
            {userName.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
