import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';

export default function Settings() {
  const [settings, setSettings] = useState({
    name: localStorage.getItem('user_name') || 'Ahmad',
    email: localStorage.getItem('user_email') || 'ahmadsaeed30777@gmail.com',
    notifications: localStorage.getItem('settings_notifications') !== 'false',
    emailReports: localStorage.getItem('settings_email_reports') !== 'false',
    voiceEnabled: localStorage.getItem('settings_voice_enabled') !== 'false',
    autoSave: localStorage.getItem('settings_auto_save') !== 'false',
    apiKey: localStorage.getItem('user_api_key') || '',
    model: localStorage.getItem('user_api_model') || 'google/gemini-2.5-flash',
  });

  const handleSaveProfile = () => {
    localStorage.setItem('user_name', settings.name);
    localStorage.setItem('user_email', settings.email);
    window.dispatchEvent(new Event('storage'));
    alert('Profile settings saved successfully!');
  };

  const handleSaveNotifications = (key: string, val: boolean) => {
    setSettings(prev => ({ ...prev, [key]: val }));
    localStorage.setItem(`settings_${key.replace(/([A-Z])/g, '_$1').toLowerCase()}`, String(val));
  };

  const handleSaveApiSettings = () => {
    localStorage.setItem('user_api_key', settings.apiKey);
    localStorage.setItem('user_api_model', settings.model);
    alert('API configuration saved successfully!');
  };

  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', icon: 'person', label: 'Profile' },
    { id: 'notifications', icon: 'notifications', label: 'Notifications' },
    { id: 'api', icon: 'api', label: 'API Settings' },
    { id: 'privacy', icon: 'security', label: 'Privacy' },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          SETTINGS
        </span>
        <h2 style={{ fontFamily: 'Geist', fontWeight: 700, fontSize: '32px', letterSpacing: '-0.02em', color: '#dfe2ef', marginBottom: '6px', marginTop: '4px' }}>
          Account Settings
        </h2>
        <p style={{ fontSize: '15px', color: '#c2c6d6', fontFamily: 'Geist' }}>
          Manage your profile, preferences, and API configurations.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar Tabs */}
        <div className="col-span-12 md:col-span-3">
          <div className="glass-card rounded-2xl p-3 space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all"
                style={{
                  background: activeTab === tab.id ? 'rgba(173,198,255,0.08)' : 'transparent',
                  border: `1px solid ${activeTab === tab.id ? 'rgba(173,198,255,0.2)' : 'transparent'}`,
                  color: activeTab === tab.id ? '#adc6ff' : '#c2c6d6',
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{tab.icon}</span>
                <span style={{ fontSize: '14px', fontFamily: 'Geist', fontWeight: activeTab === tab.id ? 600 : 400 }}>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="col-span-12 md:col-span-9">
          {activeTab === 'profile' && (
            <div className="glass-card rounded-2xl p-8 space-y-6">
              <h3 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '20px', color: '#dfe2ef' }}>Profile Information</h3>
              
              {/* Avatar */}
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#4d8eff] to-[#6f00be] flex items-center justify-center text-white font-bold text-2xl">
                  {settings.name[0]}
                </div>
                <div>
                  <button className="px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                    style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
                    Change Avatar
                  </button>
                  <p style={{ fontSize: '12px', color: '#8c909f', fontFamily: 'Geist', marginTop: '6px' }}>
                    JPG, PNG up to 2MB
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Full Name', key: 'name', type: 'text', icon: 'person' },
                  { label: 'Email Address', key: 'email', type: 'email', icon: 'mail' },
                ].map(field => (
                  <div key={field.key} className="space-y-2">
                    <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      {field.label}
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '16px' }}>{field.icon}</span>
                      <input
                        type={field.type}
                        value={settings[field.key as keyof typeof settings] as string}
                        onChange={(e) => setSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                        className="w-full pl-10 pr-4 py-3 rounded-xl"
                        style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2ef', fontFamily: 'Geist', fontSize: '14px', outline: 'none' }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
                  BIO
                </label>
                <textarea
                  rows={3}
                  placeholder="Tell us about yourself..."
                  className="w-full px-4 py-3 rounded-xl resize-none"
                  style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2ef', fontFamily: 'Geist', fontSize: '14px', outline: 'none' }}
                />
              </div>

              <button 
                onClick={handleSaveProfile}
                className="px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 glow-primary"
                style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
                Save Changes
              </button>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="glass-card rounded-2xl p-8 space-y-6">
              <h3 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '20px', color: '#dfe2ef' }}>Notification Preferences</h3>
              {[
                { key: 'notifications', label: 'Push Notifications', desc: 'Receive notifications about interview results' },
                { key: 'emailReports', label: 'Email Reports', desc: 'Get detailed reports via email after each session' },
                { key: 'voiceEnabled', label: 'Voice Recording', desc: 'Enable microphone for voice-based answers' },
                { key: 'autoSave', label: 'Auto-Save Sessions', desc: 'Automatically save interview progress' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between p-4 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist' }}>{item.label}</p>
                    <p style={{ fontSize: '13px', color: '#8c909f', fontFamily: 'Geist' }}>{item.desc}</p>
                  </div>
                  <button
                    onClick={() => handleSaveNotifications(item.key, !(settings[item.key as keyof typeof settings] as boolean))}
                    className="relative w-12 h-6 rounded-full transition-all"
                    style={{ background: (settings[item.key as keyof typeof settings] as boolean) ? '#adc6ff' : '#424754' }}>
                    <div className="absolute top-0.5 rounded-full w-5 h-5 transition-all"
                      style={{
                        background: 'white',
                        left: (settings[item.key as keyof typeof settings] as boolean) ? '26px' : '2px',
                      }} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'api' && (
            <div className="glass-card rounded-2xl p-8 space-y-6">
              <h3 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '20px', color: '#dfe2ef' }}>API Configuration</h3>
              <div className="p-4 rounded-xl flex items-start gap-3"
                style={{ background: 'rgba(173,198,255,0.05)', border: '1px solid rgba(173,198,255,0.15)' }}>
                <span className="material-symbols-outlined" style={{ color: '#adc6ff', fontSize: '18px' }}>info</span>
                <p style={{ fontSize: '13px', color: '#c2c6d6', fontFamily: 'Geist', lineHeight: '20px' }}>
                  Supports OpenRouter keys (<span style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: '#adc6ff' }}>sk-or-...</span>), 
                  standard OpenAI keys (<span style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: '#adc6ff' }}>sk-...</span>), 
                  and direct Google Gemini keys (<span style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: '#adc6ff' }}>AIza...</span>). 
                  Save your credentials here to override default system keys.
                </p>
              </div>
              {[
                { label: 'API KEY', key: 'apiKey', placeholder: 'Enter sk-or-*, sk-*, or AIza* key...', icon: 'key' },
              ].map(field => (
                <div key={field.key} className="space-y-2">
                  <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    {field.label}
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#8c909f', fontSize: '16px' }}>{field.icon}</span>
                    <input
                      type="password"
                      placeholder={field.placeholder}
                      value={settings.apiKey}
                      onChange={(e) => setSettings(prev => ({ ...prev, apiKey: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 rounded-xl"
                      style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2ef', fontFamily: 'JetBrains Mono', fontSize: '14px', outline: 'none' }}
                    />
                  </div>
                </div>
              ))}
              <div className="space-y-2">
                <label style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#8c909f', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  AI MODEL
                </label>
                <select
                  value={settings.model}
                  onChange={(e) => setSettings(prev => ({ ...prev, model: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl appearance-none"
                  style={{ background: '#1c1f29', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2ef', fontFamily: 'Geist', fontSize: '14px', outline: 'none' }}>
                  <option value="google/gemini-2.5-flash">Google Gemini 2.5 Flash (OpenRouter)</option>
                  <option value="google/gemini-2.5-pro">Google Gemini 2.5 Pro (OpenRouter)</option>
                  <option value="gpt-4o-mini">GPT-4o Mini (OpenAI)</option>
                  <option value="gpt-4o">GPT-4o (OpenAI)</option>
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash (Google Direct)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Google Direct)</option>
                </select>
              </div>
              <button 
                onClick={handleSaveApiSettings}
                className="px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 glow-primary"
                style={{ background: '#adc6ff', color: '#002e6a', fontFamily: 'Geist' }}>
                Save API Settings
              </button>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="glass-card rounded-2xl p-8 space-y-6">
              <h3 style={{ fontFamily: 'Geist', fontWeight: 600, fontSize: '20px', color: '#dfe2ef' }}>Privacy & Security</h3>
              <div className="space-y-4">
                {[
                  { icon: 'lock', label: 'Change Password', desc: 'Update your account password', action: 'Change' },
                  { icon: 'delete_forever', label: 'Delete All Sessions', desc: 'Remove all interview history and recordings', action: 'Delete', danger: true },
                  { icon: 'no_accounts', label: 'Delete Account', desc: 'Permanently delete your account and all data', action: 'Delete Account', danger: true },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between p-4 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined" style={{ color: item.danger ? '#ffb4ab' : '#adc6ff', fontSize: '20px' }}>{item.icon}</span>
                      <div>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: '#dfe2ef', fontFamily: 'Geist' }}>{item.label}</p>
                        <p style={{ fontSize: '12px', color: '#8c909f', fontFamily: 'Geist' }}>{item.desc}</p>
                      </div>
                    </div>
                    <button className="px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                      style={{
                        background: item.danger ? 'rgba(255,180,171,0.1)' : 'rgba(173,198,255,0.1)',
                        border: `1px solid ${item.danger ? 'rgba(255,180,171,0.3)' : 'rgba(173,198,255,0.3)'}`,
                        color: item.danger ? '#ffb4ab' : '#adc6ff',
                        fontFamily: 'Geist',
                      }}>
                      {item.action}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
