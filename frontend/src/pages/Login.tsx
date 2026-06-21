import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await authApi.login({
        email: loginForm.email,
        password: loginForm.password,
      });

      // Save token & user details
      localStorage.setItem('auth_token', res.access_token);
      localStorage.setItem('user_name', res.user.name);
      
      // Update ApiService instance
      const { api } = await import('../services/api');
      api.setToken(res.access_token);

      // Trigger window event so Sidebar catches name change
      window.dispatchEvent(new Event('storage'));

      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { name, email, password, confirmPassword } = registerForm;
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    try {
      setLoading(true);
      const res = await authApi.register({
        name,
        email,
        password,
      });

      // Save token & user details
      localStorage.setItem('auth_token', res.access_token);
      localStorage.setItem('user_name', res.user.name);
      
      // Update ApiService instance
      const { api } = await import('../services/api');
      api.setToken(res.access_token);

      // Trigger window event so Sidebar catches name change
      window.dispatchEvent(new Event('storage'));

      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Registration failed. Email might already be taken.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 relative overflow-hidden"
      style={{ background: '#0a0e17' }}>
      
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #4d8eff 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #6f00be 0%, transparent 70%)' }} />

      <div className="w-full max-w-md relative z-10 space-y-8">
        
        {/* Header Logo */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center glow-primary"
            style={{ background: '#4d8eff' }}>
            <span className="material-symbols-outlined material-symbols-filled" style={{ color: '#00285d', fontSize: '24px' }}>psychology</span>
          </div>
          <div>
            <h1 className="font-bold tracking-tight" style={{ color: '#adc6ff', fontSize: '24px', fontFamily: 'Geist' }}>
              InterviewAI
            </h1>
            <p style={{ fontSize: '11px', letterSpacing: '0.15em', color: '#8c909f', fontFamily: 'JetBrains Mono', textTransform: 'uppercase', marginTop: '2px' }}>
              Smart Simulator
            </p>
          </div>
        </div>

        {/* Auth Glass Card */}
        <div className="glass-card rounded-3xl p-8 space-y-6">
          
          {/* Tabs */}
          <div className="flex rounded-xl p-1" style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.05)' }}>
            <button
              onClick={() => { setIsRegister(false); setError(null); }}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: !isRegister ? 'rgba(255,255,255,0.05)' : 'transparent',
                color: !isRegister ? '#adc6ff' : '#8c909f',
                fontFamily: 'Geist'
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsRegister(true); setError(null); }}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: isRegister ? 'rgba(255,255,255,0.05)' : 'transparent',
                color: isRegister ? '#adc6ff' : '#8c909f',
                fontFamily: 'Geist'
              }}
            >
              Create Account
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-xl flex items-start gap-3"
              style={{ background: 'rgba(255,180,171,0.1)', border: '1px solid rgba(255,180,171,0.2)' }}>
              <span className="material-symbols-outlined text-[#ffb4ab]" style={{ fontSize: '18px' }}>error</span>
              <p style={{ fontSize: '13px', color: '#ffb4ab', fontFamily: 'Geist', lineHeight: '20px' }}>{error}</p>
            </div>
          )}

          {/* Form */}
          {!isRegister ? (
            // SIGN IN FORM
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div className="space-y-2">
                <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em' }}>EMAIL ADDRESS</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '18px' }}>mail</span>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm"
                    style={{
                      background: '#1c1f29',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#dfe2ef',
                      fontFamily: 'Geist',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em' }}>PASSWORD</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '18px' }}>lock</span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm"
                    style={{
                      background: '#1c1f29',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#dfe2ef',
                      fontFamily: 'Geist',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-sm transition-all hover:scale-[1.02] active:scale-95 glow-primary"
                style={{
                  background: '#adc6ff',
                  color: '#002e6a',
                  fontFamily: 'Geist',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          ) : (
            // REGISTER FORM
            <form onSubmit={handleRegisterSubmit} className="space-y-5">
              <div className="space-y-2">
                <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em' }}>FULL NAME</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '18px' }}>person</span>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={registerForm.name}
                    onChange={(e) => setRegisterForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm"
                    style={{
                      background: '#1c1f29',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#dfe2ef',
                      fontFamily: 'Geist',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em' }}>EMAIL ADDRESS</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '18px' }}>mail</span>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm"
                    style={{
                      background: '#1c1f29',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#dfe2ef',
                      fontFamily: 'Geist',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em' }}>PASSWORD</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '18px' }}>lock</span>
                  <input
                    type="password"
                    placeholder="Min. 8 characters"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm"
                    style={{
                      background: '#1c1f29',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#dfe2ef',
                      fontFamily: 'Geist',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em' }}>CONFIRM PASSWORD</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '18px' }}>lock</span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={registerForm.confirmPassword}
                    onChange={(e) => setRegisterForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm"
                    style={{
                      background: '#1c1f29',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#dfe2ef',
                      fontFamily: 'Geist',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-sm transition-all hover:scale-[1.02] active:scale-95 glow-primary"
                style={{
                  background: '#adc6ff',
                  color: '#002e6a',
                  fontFamily: 'Geist',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

        </div>
        
        {/* Back Link */}
        <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist', textAlign: 'center' }}>
          By continuing, you agree to our fyps terms & privacy guidelines.
        </p>

      </div>
    </div>
  );
}
