import React, { useState } from 'react';
import { GlassCard } from './GlassCard';
import { Button } from './Button';
import { Language } from '../types';

interface LoginViewProps {
  onLogin: (token: string, lang: Language) => void;
  onAdminLogin: (user: string, pass: string) => void;
  onGoogleLogin: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, onAdminLogin, onGoogleLogin }) => {
  const [view, setView] = useState<'home' | 'student_lang' | 'student_auth' | 'admin'>('home');
  const [selectedLang, setSelectedLang] = useState<Language>('es');
  
  const [inputVal, setInputVal] = useState(''); // Code or Password
  const [adminUser, setAdminUser] = useState(''); // Admin Username
  const [error, setError] = useState('');

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) {
        setError('Please enter access key');
        return;
    }
    onLogin(inputVal.trim(), selectedLang);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUser.trim() || !inputVal.trim()) {
        setError('Please enter username and password');
        return;
    }
    onAdminLogin(adminUser.trim(), inputVal.trim());
  };

  // --- SUB-VIEWS ---

  // 1. HOME: Choose Role
  if (view === 'home') {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <GlassCard className="max-w-md w-full text-center space-y-8 py-12 relative overflow-hidden">
                
                {/* Decorative Background Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-cyan-500/30 blur-[80px] rounded-full pointer-events-none"></div>

                <div className="relative z-10 space-y-4">
                    <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 shadow-inner mb-2">
                        <span className="text-5xl drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">✨</span>
                    </div>
                    <div>
                        <h1 className="text-5xl md:text-6xl font-heading font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-100 to-cyan-400 drop-shadow-sm tracking-tight">
                            Odilxon AI
                        </h1>
                        <div className="flex items-center justify-center gap-3 mt-3 opacity-80">
                            <div className="h-[1px] w-8 bg-gradient-to-r from-transparent to-cyan-300"></div>
                            <p className="text-cyan-100 font-mono text-xs tracking-[0.2em] uppercase">Exam Platform</p>
                            <div className="h-[1px] w-8 bg-gradient-to-l from-transparent to-cyan-300"></div>
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 relative z-10 pt-4">
                    <Button onClick={() => setView('student_lang')} className="h-16 text-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 border-none shadow-lg shadow-cyan-900/40 group transition-all duration-300 hover:scale-[1.02]">
                        <span className="mr-3 text-2xl group-hover:animate-bounce">👨‍🎓</span> Student Login
                    </Button>
                    <Button onClick={() => setView('admin')} variant="secondary" className="h-14 bg-white/5 hover:bg-white/10 border-white/10 text-white/70 hover:text-white transition-all">
                        <span className="mr-2">🔒</span> Admin Login
                    </Button>
                </div>
                
                <div className="absolute bottom-2 left-0 right-0 text-center">
                    <span className="text-[10px] text-white/10 font-mono">v1.2 • AI Powered</span>
                </div>
            </GlassCard>
        </div>
      );
  }

  // 2. STUDENT: Select Language
  if (view === 'student_lang') {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
             <GlassCard className="max-w-md w-full text-center space-y-6">
                <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">Tilni tanlang / Select Language</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button onClick={() => { setSelectedLang('es'); setView('student_auth'); }} className="group p-4 rounded-xl bg-white/5 hover:bg-gradient-to-r hover:from-yellow-500/20 hover:to-red-500/20 border border-white/10 flex flex-col items-center gap-2 transition-all hover:border-yellow-500/50">
                        <span className="text-4xl group-hover:scale-110 transition-transform">🇪🇸</span>
                        <div className="font-bold text-white group-hover:text-yellow-200">Ispan Tili</div>
                    </button>
                    <button onClick={() => { setSelectedLang('ko'); setView('student_auth'); }} className="group p-4 rounded-xl bg-white/5 hover:bg-gradient-to-r hover:from-blue-500/20 hover:to-red-500/20 border border-white/10 flex flex-col items-center gap-2 transition-all hover:border-blue-500/50">
                        <span className="text-4xl group-hover:scale-110 transition-transform">🇰🇷</span>
                        <div className="font-bold text-white group-hover:text-blue-200">Koreys Tili</div>
                    </button>
                    <button onClick={() => { setSelectedLang('pt'); setView('student_auth'); }} className="group p-4 rounded-xl bg-white/5 hover:bg-gradient-to-r hover:from-green-500/20 hover:to-red-500/20 border border-white/10 flex flex-col items-center gap-2 transition-all hover:border-green-500/50">
                        <span className="text-4xl group-hover:scale-110 transition-transform">🇵🇹</span>
                        <div className="font-bold text-white group-hover:text-green-200">Portugal Tili</div>
                    </button>
                    <button onClick={() => { setSelectedLang('fr'); setView('student_auth'); }} className="group p-4 rounded-xl bg-white/5 hover:bg-gradient-to-r hover:from-indigo-500/20 hover:to-pink-500/20 border border-white/10 flex flex-col items-center gap-2 transition-all hover:border-indigo-500/50">
                        <span className="text-4xl group-hover:scale-110 transition-transform">🇫🇷</span>
                        <div className="font-bold text-white group-hover:text-indigo-200">Fransuz Tili</div>
                    </button>
                </div>
                <Button variant="ghost" onClick={() => setView('home')} className="mt-4">Back</Button>
             </GlassCard>
        </div>
      );
  }

  // 3. STUDENT: Enter Code
  if (view === 'student_auth') {
      const langLabels = { es: "🇪🇸 Ispan", ko: "🇰🇷 Koreys", pt: "🇵🇹 Portugal", fr: "🇫🇷 Fransuz" };
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
             <GlassCard className="max-w-md w-full text-center space-y-6">
                <div>
                    <h2 className="text-2xl font-bold">Kirish Kodi</h2>
                    <p className="text-cyan-300 text-sm mt-1">Tanlangan til: {langLabels[selectedLang]}</p>
                </div>
                
                <form onSubmit={handleStudentSubmit} className="space-y-4">
                    <input 
                        type="text"
                        className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-white focus:border-cyan-400 outline-none font-mono text-center text-xl placeholder-white/20 focus:bg-black/40 transition-all"
                        placeholder="Kod..."
                        value={inputVal}
                        onChange={(e) => { setInputVal(e.target.value); setError(''); }}
                    />
                    {error && <p className="text-red-300 text-sm bg-red-500/10 p-2 rounded-lg border border-red-500/20">{error}</p>}
                    <Button className="w-full h-12 text-lg bg-cyan-600 hover:bg-cyan-500 border-none shadow-cyan-500/20 shadow-lg">Boshlash (Start)</Button>
                </form>
                <Button variant="ghost" onClick={() => setView('student_lang')} className="text-sm">Orqaga (Change Language)</Button>
             </GlassCard>
        </div>
      );
  }

  // 4. ADMIN LOGIN
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <GlassCard className="max-w-md w-full space-y-6 relative overflow-hidden">
         {/* Admin specific decoration */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/20 blur-[50px] rounded-full pointer-events-none"></div>

        <div className="text-center relative z-10">
            <h1 className="text-2xl font-bold font-heading">Admin Panel</h1>
            <p className="text-white/40 text-sm">Restricted Access</p>
        </div>

        <form onSubmit={handleAdminSubmit} className="space-y-4 relative z-10">
            <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Login / Email</label>
                <input 
                    type="text"
                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-purple-400 outline-none font-mono transition-colors"
                    placeholder="jonikulovodiljon30@gmail.com"
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Password</label>
              <input 
                type="password"
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:border-purple-400 outline-none font-mono transition-colors"
                value={inputVal}
                onChange={(e) => { setInputVal(e.target.value); setError(''); }}
              />
            </div>
            {error && <p className="text-red-300 text-sm text-center bg-red-500/10 p-2 rounded-lg border border-red-500/20">{error}</p>}
            <Button className="w-full bg-purple-600 hover:bg-purple-500 border-none shadow-purple-500/20 shadow-lg">Login</Button>
            
            <div className="flex items-center gap-2 opacity-50 my-2">
                 <div className="h-[1px] flex-1 bg-white/20"></div>
                 <span className="text-xs">OR</span>
                 <div className="h-[1px] flex-1 bg-white/20"></div>
            </div>

            <Button type="button" onClick={onGoogleLogin} className="w-full bg-white text-black hover:bg-gray-200 border-none shadow-lg">
                <span className="mr-2 text-lg">G</span> Login with Google
            </Button>

            <Button type="button" variant="ghost" onClick={() => setView('home')} className="w-full text-white/40 hover:text-white mt-2">Back to Home</Button>
        </form>
      </GlassCard>
    </div>
  );
};