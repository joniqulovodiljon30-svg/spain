import React, { useState, useEffect, useRef } from 'react';
import { generateExam, getSavedExams, saveExamToStorage, deleteExamFromStorage, getEmptyTemplate, exportFullDatabase, importFullDatabase, generateNewExamWithAI } from './services/geminiService';
import { AppState, ExamData, Language } from './types';
import { GlassCard } from './components/GlassCard';
import { Button } from './components/Button';
import { ProgressBar } from './components/ProgressBar';
import { TaskContainer } from './components/TaskViews';
import { LoginView } from './components/AuthViews';
import { validateAccessToken, validateAdmin, getStoredSession, loginUser, logoutUser, getAllKeys, saveAllKeys, resetUsedKeys, getUsedKeys, loginWithGoogle, checkRedirectResult, ensureFirebaseSession } from './utils/auth';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    status: 'loading',
    data: null,
    currentTaskIndex: 0,
    answers: {},
    selectedLanguage: 'es' // default
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [showReview, setShowReview] = useState(false);
  
  // Notification State
  const [notification, setNotification] = useState<{msg: string, type: 'success' | 'error'} | null>(null);

  const synth = window.speechSynthesis;

  // --- ADMIN STATE ---
  const [adminTab, setAdminTab] = useState<'tests' | 'audio' | 'keys'>('tests');
  const [adminLangFilter, setAdminLangFilter] = useState<Language>('es'); 

  const [examList, setExamList] = useState<ExamData[]>([]);
  const [editingExam, setEditingExam] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [keyList, setKeyList] = useState<string[]>([]);
  const [usedKeyList, setUsedKeyList] = useState<string[]>([]);
  
  // AI Generator State
  const [aiTopic, setAiTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [timer, setTimer] = useState(0);

  // File Input Refs
  const dbImportRef = useRef<HTMLInputElement>(null);
  const keysTextAreaRef = useRef<HTMLTextAreaElement>(null);
  const keysLinesRef = useRef<HTMLDivElement>(null);

  // --- INITIALIZATION ---
  useEffect(() => {
    // 1. Check existing local session
    const session = getStoredSession();
    
    // 2. Check if we just came back from Google Redirect
    const checkGoogle = async () => {
        const redirectResult = await checkRedirectResult();
        if (redirectResult) {
            if (redirectResult.success) {
                await loginUser(redirectResult.user || "GoogleAdmin", true);
                setState(prev => ({ ...prev, status: 'admin' }));
                loadAdminData();
                showToast(`Welcome back, ${redirectResult.user}!`);
                return;
            } else {
                showToast(redirectResult.error || "Login Failed", 'error');
            }
        }

        if (session && session.valid) {
            ensureFirebaseSession();
            if (session.isAdmin) {
                setState(prev => ({ ...prev, status: 'admin' }));
                loadAdminData();
            } else {
                setState(prev => ({ 
                    ...prev, 
                    status: 'idle', 
                    user: session.username,
                    selectedLanguage: session.language as Language 
                }));
            }
        } else {
            setState(prev => ({ ...prev, status: 'login' }));
        }
    };

    checkGoogle();
  }, []);

  useEffect(() => {
    if (state.status === 'admin') {
      loadAdminData();
    }
  }, [adminTab, state.status, adminLangFilter]);

  useEffect(() => {
      if (notification) {
          const timer = setTimeout(() => setNotification(null), 3000);
          return () => clearTimeout(timer);
      }
  }, [notification]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
      setNotification({ msg, type });
  };

  const loadAdminData = async () => {
    const exams = await getSavedExams();
    setExamList(exams);
    
    if (adminTab === 'keys') {
        const keys = await getAllKeys();
        const used = await getUsedKeys();
        setKeyList(keys);
        setUsedKeyList(used);
    }
  };

  // --- Auth Handlers ---

  const handleStudentLogin = async (token: string, lang: Language) => {
    const result = await validateAccessToken(token);
    if (result.valid) {
      await loginUser(token, false, lang);
      setState(prev => ({ 
          ...prev, 
          status: 'idle', 
          user: result.username,
          selectedLanguage: lang
      }));
    } else {
      alert(result.error || "Invalid Token");
    }
  };

  const handleAdminLogin = (user: string, pass: string) => {
    if (validateAdmin(user, pass)) {
      loginUser('ADMIN', true);
      setState(prev => ({ ...prev, status: 'admin' }));
      loadAdminData();
    } else {
      alert("Invalid Admin Credentials");
    }
  };

  const handleGoogleAdminLogin = async () => {
      await loginWithGoogle();
  };

  const handleLogout = async () => {
    synth.cancel();
    setIsPlaying(false);
    await logoutUser();
    setExamList([]);
    setKeyList([]);
    setEditingExam(null);
    setEditingId(null);
    setAiTopic('');
    setState({
        status: 'login',
        data: null,
        currentTaskIndex: 0,
        answers: {},
        selectedLanguage: 'es',
        user: undefined
    });
  };

  const handleRestart = () => {
    setState(prev => ({
        ...prev,
        status: 'idle',
        data: null,
        currentTaskIndex: 0,
        answers: {},
        error: undefined
    }));
    setShowReview(false);
    setIsPlaying(false);
    synth.cancel();
  };

  // --- HELPER: Download Exam as TS File ---
  const downloadExamAsCode = (exam: ExamData) => {
      // Clean up the ID for variable name
      const safeId = exam.id.replace(/[^a-zA-Z0-9_]/g, '_');
      const varName = safeId.toUpperCase();
      
      const tsContent = `import { ExamData, TaskType } from "../types";

export const ${varName}: ExamData = ${JSON.stringify(exam, null, 2)};`;

      const blob = new Blob([tsContent], { type: 'text/typescript' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeId}.ts`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
  };

  // --- Exam Logic ---

  const handleStart = async () => {
    setState(prev => ({ ...prev, status: 'loading' }));
    setShowReview(false);
    try {
      const lang = state.selectedLanguage || 'es';
      const data = await generateExam(lang);
      setState(prev => ({ ...prev, status: 'exam', data, currentTaskIndex: 0, answers: {} }));
    } catch (error) {
      console.error(error);
      setState(prev => ({ ...prev, status: 'idle', error: "Test yuklashda xatolik. Internet yoki baza bo'sh." }));
    }
  };

  const handleAnswer = (qId: string, val: string | boolean) => {
    setState(prev => ({
      ...prev,
      answers: { ...prev.answers, [qId]: val }
    }));
  };

  const playListening = () => {
    if (!state.data) return;
    const text = state.data.listeningText || "";
    if (state.data.isAudioUrl || text.startsWith('http') || text.startsWith('data:audio')) {
        const audio = new Audio(text);
        if (isPlaying) return; 
        setIsPlaying(true);
        audio.play().catch(e => alert("Audio playback failed: " + e.message));
        audio.onended = () => setIsPlaying(false);
        return;
    }
    if (synth.speaking) {
      synth.cancel();
      setIsPlaying(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const langMap: Record<string, string> = { es: 'es-ES', ko: 'ko-KR', pt: 'pt-BR', fr: 'fr-FR' };
    utterance.lang = langMap[state.data.language] || 'es-ES';
    utterance.rate = 0.9;
    utterance.onend = () => setIsPlaying(false);
    setIsPlaying(true);
    synth.speak(utterance);
  };

  const calculateScore = () => {
    if (!state.data) return 0;
    let score = 0;
    let total = 0;
    const tasks = state.data.tasks || [];
    tasks.forEach(task => {
        const questions = task.questions || [];
        questions.forEach(q => {
            total++;
            const userAns = state.answers[q.id];
            if (typeof userAns === 'string' && userAns.trim().toLowerCase() === q.correctAnswer.toLowerCase()) {
                score++;
            }
        });
    });
    const lQuestions = state.data.listeningQuestions || [];
    lQuestions.forEach(q => {
        total++;
        if (state.answers[q.id] === q.isTrue) score++;
    });
    return total === 0 ? 0 : Math.round((score / total) * 100);
  };

  const finishExam = () => setState(prev => ({ ...prev, status: 'results' }));

  // --- ADMIN PANEL FUNCTIONS ---

  const handleSaveExam = async () => {
      if (!editingExam) return;
      try {
          const parsed = JSON.parse(editingExam) as ExamData;
          await saveExamToStorage(parsed);
          setEditingExam(null);
          setEditingId(null);
          
          // CRITICAL: Re-fetch immediately to update list
          await loadAdminData();
          showToast("Test Muvaffaqiyatli Saqlandi (Local & Cloud)!");
      } catch (e: any) {
          alert(`Xato! ${e.message}`);
      }
  };

  const handleDeleteExam = async (id: string) => {
      if(window.confirm("Rostdan ham bazadan o'chirmoqchimisiz?")) {
          await deleteExamFromStorage(id);
          await loadAdminData();
          showToast("O'chirildi.", 'error');
      }
  };

  const handleCreateExam = () => {
      const tmpl = getEmptyTemplate();
      // Ensure the manual test has the CURRENT language filter so it appears in the list
      tmpl.language = adminLangFilter;
      setEditingId(tmpl.id);
      setEditingExam(JSON.stringify(tmpl, null, 2));
  };

  const handleGenerateAI = async () => {
      const needsTopic = adminLangFilter === 'es' || adminLangFilter === 'pt';
      if (needsTopic && !aiTopic.trim()) {
          alert("Iltimos, mavzu kiriting");
          return;
      }
      setIsGenerating(true);
      setTimer(0);
      const startTime = Date.now();
      const interval = setInterval(() => {
          setTimer(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);

      try {
          const newExam = await generateNewExamWithAI(aiTopic, adminLangFilter);
          
          // 1. Save to Storage (DB/Local) so it appears in the list
          await saveExamToStorage(newExam);
          
          // 2. Refresh List
          await loadAdminData(); 

          // 3. Auto-Download as Code File
          downloadExamAsCode(newExam);

          setAiTopic('');
          const duration = Math.floor((Date.now() - startTime) / 1000);
          showToast(`Tayyor! (${duration}s) Fayl yuklandi va Ro'yxatga qo'shildi.`, 'success');
      } catch (e: any) {
          console.error("Generative Error:", e);
          alert(`Xatolik yuz berdi: ${e.message || 'Unknown error'}`);
      } finally {
          clearInterval(interval);
          setIsGenerating(false);
          setTimer(0);
      }
  };

  const handleSaveKeys = async () => {
      const keys = (keyList || []).filter(k => k && k.trim().length > 0);
      await saveAllKeys(keys);
      setKeyList(keys);
      showToast("Kalitlar Cloud Bazaga saqlandi!");
  };

  const handleKeysScroll = () => {
      if (keysTextAreaRef.current && keysLinesRef.current) {
          keysLinesRef.current.scrollTop = keysTextAreaRef.current.scrollTop;
      }
  };

  const copyKeysWithNumbers = () => {
      const text = (keyList || []).map((k, i) => `${i + 1}- ${k}`).join('\n');
      navigator.clipboard.writeText(text);
      showToast("Nusxalandi!");
  };

  const handleResetKeys = async () => {
      await resetUsedKeys();
      await loadAdminData();
      showToast("Ishlatilgan kalitlar tozalandi.");
  };

  const handleExportDB = () => {
      const json = exportFullDatabase();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lumina_backup.json`;
      a.click();
      URL.revokeObjectURL(url);
  };

  const handleImportDB = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Import disabled for cloud version for safety
      alert("Cloud versiyada fayldan yuklash o'chirilgan.");
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>, exam: ExamData) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 2.5 * 1024 * 1024) {
          alert("Fayl juda katta (Max 2.5MB).");
          return;
      }
      const reader = new FileReader();
      reader.onload = async (ev) => {
          const base64Audio = ev.target?.result as string;
          const updatedExam = { ...exam, listeningText: base64Audio, isAudioUrl: true };
          await saveExamToStorage(updatedExam);
          await loadAdminData();
          showToast("Audio saqlandi!");
      };
      reader.readAsDataURL(file);
  };

  const renderAdmin = () => {
    // Filter exams by language so they don't mix
    const filteredExams = (examList || []).filter(e => e.language === adminLangFilter);
    
    // Counts for badges
    const esCount = (examList || []).filter(e => e.language === 'es').length;
    const koCount = (examList || []).filter(e => e.language === 'ko').length;
    const ptCount = (examList || []).filter(e => e.language === 'pt').length;
    const frCount = (examList || []).filter(e => e.language === 'fr').length;
    
    const totalCount = (examList || []).length;
    const isTopicRequired = adminLangFilter === 'es' || adminLangFilter === 'pt';

    return (
      <div className="min-h-screen p-4 flex flex-col items-center font-sans">
        <GlassCard className="max-w-6xl w-full space-y-6 min-h-[80vh]">
          <div className="flex flex-col md:flex-row justify-between items-center border-b border-white/10 pb-4 gap-4">
            <div>
                <h2 className="text-2xl font-bold font-heading flex items-center gap-3">
                    Admin Panel: Odilxon 
                    <span className="text-sm bg-green-500/20 text-green-300 px-2 py-1 rounded-full border border-green-500/30">
                        JAMI: {totalCount} ta
                    </span>
                </h2>
                <div className="text-xs text-white/50 mt-1">Firebase & LocalStorage Active</div>
            </div>
            <button 
                onClick={handleLogout} 
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-xl font-bold shadow-lg transition-all hover:brightness-110 active:scale-95 border-none"
            >
                Chiqish (Logout)
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 border-b border-white/10">
              <button onClick={() => { setAdminTab('tests'); loadAdminData(); }} className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${adminTab === 'tests' ? 'bg-cyan-500 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>1. Tests</button>
              <button onClick={() => { setAdminTab('audio'); loadAdminData(); }} className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${adminTab === 'audio' ? 'bg-cyan-500 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>2. Audio</button>
              <button onClick={() => setAdminTab('keys')} className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${adminTab === 'keys' ? 'bg-cyan-500 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>3. Keys</button>
          </div>

          <div className="bg-black/20 rounded-xl p-6 min-h-[400px]">
              {adminTab === 'tests' && (
                  <div className="space-y-4">
                      {/* LANGUAGE SELECTOR */}
                      <div className="flex justify-center gap-4 mb-6 flex-wrap">
                           <button onClick={() => setAdminLangFilter('es')} className={`relative px-6 py-3 rounded-xl flex flex-col items-center gap-1 transition-all border ${adminLangFilter === 'es' ? 'bg-indigo-600 border-indigo-400 shadow-lg shadow-indigo-500/40' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                               <span className="text-2xl">🇪🇸</span> <span className="font-bold text-sm">Ispan</span>
                               {esCount > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full shadow">{esCount}</span>}
                           </button>
                           <button onClick={() => setAdminLangFilter('ko')} className={`relative px-6 py-3 rounded-xl flex flex-col items-center gap-1 transition-all border ${adminLangFilter === 'ko' ? 'bg-blue-600 border-blue-400 shadow-lg shadow-blue-500/40' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                               <span className="text-2xl">🇰🇷</span> <span className="font-bold text-sm">Koreys</span>
                               {koCount > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full shadow">{koCount}</span>}
                           </button>
                           <button onClick={() => setAdminLangFilter('pt')} className={`relative px-6 py-3 rounded-xl flex flex-col items-center gap-1 transition-all border ${adminLangFilter === 'pt' ? 'bg-green-600 border-green-400 shadow-lg shadow-green-500/40' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                               <span className="text-2xl">🇵🇹</span> <span className="font-bold text-sm">Portugal</span>
                               {ptCount > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full shadow">{ptCount}</span>}
                           </button>
                           <button onClick={() => setAdminLangFilter('fr')} className={`relative px-6 py-3 rounded-xl flex flex-col items-center gap-1 transition-all border ${adminLangFilter === 'fr' ? 'bg-indigo-500 border-indigo-400 shadow-lg shadow-indigo-500/40' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                               <span className="text-2xl">🇫🇷</span> <span className="font-bold text-sm">Fransuz</span>
                               {frCount > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full shadow">{frCount}</span>}
                           </button>
                      </div>

                      {/* AI GENERATOR CARD */}
                      <div className={`border border-white/10 p-6 rounded-xl flex flex-col gap-6 shadow-lg transition-colors bg-white/5`}>
                          <div className="flex justify-between items-start">
                             <div><h4 className="font-bold text-2xl text-white">✨ AI Test Generatori</h4></div>
                             {isGenerating && (<div className="bg-white/20 px-3 py-1 rounded inline-block text-sm border border-white/30 animate-pulse">⏳ {timer}s</div>)}
                          </div>
                          <div className="flex flex-col md:flex-row gap-4 items-center">
                              {isTopicRequired ? (
                                <input type="text" placeholder="Mavzu (Ex: Travel, Food)..." className="flex-1 bg-black/30 border border-white/20 rounded-lg px-4 py-3 text-white h-[50px]" value={aiTopic} onChange={(e) => setAiTopic(e.target.value)} />
                              ) : (
                                <div className="flex-1 bg-black/10 border border-white/10 rounded-lg px-4 py-3 text-white/50 italic flex items-center h-[50px]">
                                   Avto Mavzu (Daily Life / A1)
                                </div>
                              )}
                              <Button onClick={handleGenerateAI} isLoading={isGenerating} disabled={isGenerating} className="bg-white text-black h-[50px] font-bold">🚀 Yaratish</Button>
                          </div>
                      </div>

                      <div className="flex justify-between items-center mt-6">
                          <h3 className="text-xl font-bold">Manual Testlar (Qo'lda)</h3>
                          <Button onClick={handleCreateExam} className="text-sm bg-white/10 border border-white/20">+ Yangi yaratish</Button>
                      </div>

                      {editingExam !== null ? (
                          <div className="space-y-2 h-full flex flex-col">
                              <div className="flex justify-between text-sm text-white/60">
                                  <span>JSON Editor ({JSON.parse(editingExam).language})</span>
                                  <div className="space-x-2">
                                    <button onClick={() => setEditingExam(null)} className="text-red-300">Bekor qilish</button>
                                    <button onClick={handleSaveExam} className="text-green-300 font-bold">Saqlash (Save)</button>
                                  </div>
                              </div>
                              <textarea value={editingExam} onChange={(e) => setEditingExam(e.target.value)} className="w-full h-[500px] bg-black/40 font-mono text-sm p-4 rounded-xl border border-white/20 text-green-300" />
                          </div>
                      ) : (
                          <div className="grid gap-2 max-h-[500px] overflow-y-auto">
                              {filteredExams.length === 0 && <div className="text-center text-white/30 py-4">Bu tilda testlar yo'q.</div>}
                              {filteredExams.map((ex, idx) => (
                                  <div key={ex.id || idx} className="flex justify-between items-center bg-white/5 p-3 rounded-lg hover:bg-white/10">
                                      <div className="flex items-center gap-4">
                                          <span className="font-mono text-cyan-300">#{idx + 1}</span>
                                          <div>
                                              <p className="font-bold flex items-center gap-2">
                                                  {ex.language.toUpperCase()} {ex.id}
                                                  {ex.id.startsWith('manual') && <span className="text-[10px] bg-yellow-500/20 text-yellow-300 px-1 rounded">MANUAL</span>}
                                              </p>
                                          </div>
                                      </div>
                                      <div className="flex gap-2">
                                          <button onClick={() => downloadExamAsCode(ex)} className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded hover:bg-purple-500/30 text-xs font-mono" title="Download as .ts">Code ⬇</button>
                                          <button onClick={() => { setEditingId(ex.id); setEditingExam(JSON.stringify(ex, null, 2)); }} className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded hover:bg-blue-500/30">Edit</button>
                                          <button onClick={() => handleDeleteExam(ex.id)} className="px-3 py-1 bg-red-500/20 text-red-300 rounded hover:bg-red-500/30">Delete</button>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      )}
                      
                      {/* Total Count Footer */}
                      <div className="mt-4 pt-4 border-t border-white/10 flex justify-end">
                          <div className="bg-white/10 px-4 py-2 rounded-lg text-sm font-bold text-white/80 border border-white/5">
                             Jami (Total): {filteredExams.length} ta test
                          </div>
                      </div>
                  </div>
              )}

              {adminTab === 'audio' && (
                  <div className="space-y-6">
                      <div className="grid gap-4 max-h-[600px] overflow-y-auto">
                          {(examList || []).filter(e => e.language === adminLangFilter).map((ex, idx) => (
                              <div key={ex.id || idx} className="bg-white/5 p-4 rounded-lg space-y-3 border border-white/5">
                                  <div className="flex justify-between items-center">
                                      <span className="font-bold text-cyan-300">{ex.id}</span>
                                      <span className={`text-xs px-2 py-1 rounded ${ex.isAudioUrl ? 'bg-green-500/20 text-green-300' : 'bg-white/10'}`}>{ex.isAudioUrl ? 'URL' : 'Text'}</span>
                                  </div>
                                  <div className="flex gap-2 items-center">
                                      <input type="text" className="w-full bg-black/20 border border-white/10 rounded px-2 py-2 text-sm text-white" value={ex.listeningText || ""} readOnly />
                                      <label className="cursor-pointer bg-purple-500/20 text-purple-300 px-3 py-2 rounded text-sm border border-purple-500/30">
                                          <span>🎵 Yuklash</span>
                                          <input type="file" accept="audio/*" className="hidden" onChange={(e) => handleAudioUpload(e, ex)} />
                                      </label>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              )}

              {adminTab === 'keys' && (
                  <div className="space-y-4">
                      <div className="flex justify-between items-center">
                          <h3 className="text-xl font-bold">Kalitlar Cloud Bazasi ({(keyList || []).length})</h3>
                          <div className="flex gap-2">
                              <button onClick={handleResetKeys} className="bg-red-500/20 text-red-300 px-3 py-1 rounded text-sm border border-red-500/30">Tozalash</button>
                              <button onClick={copyKeysWithNumbers} className="bg-white/10 px-3 py-1 rounded text-sm border border-white/20">Nusxalash</button>
                              <button onClick={handleSaveKeys} className="bg-green-500 text-white px-4 py-1 rounded text-sm font-bold">Saqlash</button>
                          </div>
                      </div>
                      <div className="flex gap-4 h-[400px]">
                           <div className="flex-1 flex bg-black/40 rounded-xl border border-white/20 overflow-hidden">
                                <div ref={keysLinesRef} className="w-12 bg-white/5 text-white/30 font-mono text-sm leading-6 text-right py-4 pr-3 select-none border-r border-white/10">
                                    {(keyList || []).map((_, i) => <div key={i}>{i + 1}-</div>)}
                                </div>
                                <textarea ref={keysTextAreaRef} onScroll={handleKeysScroll} value={(keyList || []).join('\n')} onChange={(e) => setKeyList(e.target.value.split('\n'))} className="flex-1 bg-transparent font-mono text-sm leading-6 p-4 outline-none text-white resize-none" wrap="off" />
                           </div>
                           <div className="w-1/3 bg-white/5 rounded-xl p-4 flex flex-col">
                               <h4 className="font-bold mb-2">Ishlatilganlar ({usedKeyList.length})</h4>
                               <div className="flex-1 overflow-y-auto text-xs font-mono text-white/60 space-y-1">
                                   {usedKeyList.map((k, i) => <div key={i}>{i + 1}. {k}</div>)}
                               </div>
                           </div>
                      </div>
                  </div>
              )}
          </div>
        </GlassCard>
      </div>
    );
  };

  const renderIntro = () => {
    const langMap = { es: 'Ispan (Español)', ko: 'Koreys (한국어)', pt: 'Portugal (Português)', fr: 'Fransuz (Français)' };
    const label = state.selectedLanguage ? langMap[state.selectedLanguage] : 'Spanish';
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <GlassCard className="max-w-2xl w-full text-center space-y-6 relative">
            <div className="absolute top-4 left-4">
               <button onClick={handleLogout} className="flex items-center gap-2 text-white/40 hover:text-white text-xs uppercase tracking-wide">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
                 Yangi test yechish
               </button>
            </div>
            <div className="space-y-4 pt-6">
                <h1 className="text-4xl md:text-6xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">Odilxon AI</h1>
                <p className="text-lg md:text-xl font-light text-white/80">Language Competence Exam</p>
                <div className="bg-white/10 inline-block px-4 py-2 rounded-full border border-white/20 mt-2"><span className="text-cyan-300 font-bold">{label}</span></div>
                {state.user && <p className="text-white/50 font-mono text-sm">Student: {state.user}</p>}
            </div>
            <p className="text-white/70">Xush kelibsiz. Imtihon avtomatik tizim orqali olinadi.</p>
            {state.error && <div className="bg-red-500/20 border border-red-500/50 p-4 rounded-lg text-red-200">{state.error}</div>}
            <div className="flex justify-center pt-6">
              <Button onClick={handleStart} className="w-full sm:w-auto px-8 py-3 text-lg">Imtihonni Boshlash (Start)</Button>
            </div>
          </GlassCard>
        </div>
    );
  };

  const renderLoading = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 space-y-6">
       <div className="relative w-24 h-24"><div className="absolute inset-0 border-t-4 border-cyan-400 rounded-full animate-spin"></div></div>
       <h2 className="text-xl font-heading animate-pulse text-center">Yuklanmoqda...</h2>
    </div>
  );

  const renderExam = () => {
    if (!state.data) return null;
    const tasks = state.data.tasks || [];
    const isEssayPhase = state.currentTaskIndex === tasks.length;
    const totalSteps = tasks.length + 2; 
    return (
        <div className="min-h-screen py-6 px-3 md:px-8 max-w-5xl mx-auto space-y-6 md:space-y-8">
            <header className="flex justify-between items-center bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 sticky top-4 z-50 shadow-lg">
                <h2 className="text-lg md:text-xl font-bold font-heading hidden sm:block">Odilxon AI</h2>
                <div className="flex-1 mx-4 max-w-[150px] md:max-w-xs"><ProgressBar current={state.currentTaskIndex + 1} total={totalSteps} /></div>
                <div className="text-xs md:text-sm font-mono text-white/60">{state.currentTaskIndex + 1}/{totalSteps}</div>
            </header>
            <main className="space-y-6 md:space-y-8">
                {state.currentTaskIndex < tasks.length ? (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                         <div className="space-y-2"><h2 className="text-2xl md:text-3xl font-heading font-bold text-white">{tasks[state.currentTaskIndex]?.title}</h2><p className="text-white/60">{tasks[state.currentTaskIndex]?.description}</p></div>
                         <TaskContainer questions={tasks[state.currentTaskIndex]?.questions || []} type={tasks[state.currentTaskIndex]?.type} answers={state.answers as Record<string, string>} setAnswer={handleAnswer} />
                    </div>
                ) : isEssayPhase ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-2xl md:text-3xl font-heading font-bold">Essay</h2>
                        <GlassCard className="min-h-[400px] flex flex-col gap-4"><div className="bg-white/5 p-4 rounded-xl border-l-4 border-purple-400"><h3 className="text-lg font-bold">Mavzu:</h3><p className="text-lg md:text-xl">{state.data.essayPrompt}</p></div><textarea className="flex-1 w-full bg-black/20 border border-white/10 rounded-xl p-4 text-white" placeholder="Write here..." value={(state.answers['essay'] as string) || ''} onChange={(e) => handleAnswer('essay', e.target.value)} /></GlassCard>
                    </div>
                ) : (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-2xl md:text-3xl font-heading font-bold">Listening</h2>
                        <GlassCard className="flex flex-col items-center justify-center gap-6 py-12"><div className="w-20 h-20 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg"><button onClick={playListening} className="transform hover:scale-110 transition-transform">▶</button></div></GlassCard>
                        <div className="grid gap-4">{(state.data.listeningQuestions || []).map((q) => (<GlassCard key={q.id} className="flex flex-col sm:flex-row items-center justify-between gap-4"><p className="font-medium text-base md:text-lg w-full sm:w-2/3">{q.statement}</p><div className="flex gap-2"><button onClick={() => handleAnswer(q.id, true)} className={`px-4 py-2 rounded-lg border ${state.answers[q.id] === true ? 'bg-green-500/30 border-green-400' : 'border-white/20'}`}>True</button><button onClick={() => handleAnswer(q.id, false)} className={`px-4 py-2 rounded-lg border ${state.answers[q.id] === false ? 'bg-red-500/30 border-red-400' : 'border-white/20'}`}>False</button></div></GlassCard>))}</div>
                    </div>
                )}
            </main>
            <footer className="flex justify-between pt-4 pb-8">
                 <Button variant="ghost" onClick={() => setState(p => ({ ...p, currentTaskIndex: Math.max(0, p.currentTaskIndex - 1) }))} disabled={state.currentTaskIndex === 0}>← Oldingi</Button>
                 {state.currentTaskIndex < totalSteps - 1 ? (<Button onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setState(p => ({ ...p, currentTaskIndex: p.currentTaskIndex + 1 })); }}>Keyingi →</Button>) : (<Button onClick={finishExam} className="bg-gradient-to-r from-green-400 to-emerald-600 border-none text-white shadow-green-500/50">Tugatish</Button>)}
            </footer>
        </div>
    );
  };

  const renderResults = () => {
    const score = calculateScore();
    return (
        <div className="min-h-screen p-4 flex flex-col items-center justify-center">
             <div className="max-w-4xl w-full space-y-8">
                <GlassCard className="text-center space-y-8">
                    <h2 className="text-3xl md:text-4xl font-heading font-bold">Natijalar</h2>
                    <div className="text-5xl font-bold">{score}%</div>
                    <div className="flex justify-center gap-4 flex-wrap mt-6">
                        <Button onClick={() => setShowReview(!showReview)} variant="primary">{showReview ? "Yashirish" : "Xatolarimni ko'rish"}</Button>
                        <Button onClick={handleRestart} className="bg-gradient-to-r from-cyan-600 to-blue-600">🔄 Yangi Test</Button>
                        <Button onClick={handleLogout} variant="ghost" className="text-red-300">🚪 Chiqish</Button>
                    </div>
                </GlassCard>
                {showReview && state.data && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-10 fade-in duration-500 pb-12">
                        {(state.data.tasks || []).map((task) => (<div key={task.id} className="space-y-4"><h3 className="text-xl font-heading font-bold">{task.title}</h3><TaskContainer questions={task.questions || []} type={task.type} answers={state.answers as Record<string, string>} setAnswer={() => {}} isReview={true} /></div>))}
                    </div>
                )}
             </div>
        </div>
    );
  };

  return (
    <div className="min-h-screen font-sans relative">
        {notification && (
            <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 animate-in slide-in-from-top-4 duration-300 border backdrop-blur-md ${notification.type === 'success' ? 'bg-green-500/80 border-green-300 text-white' : 'bg-red-500/80 border-red-300 text-white'}`}>
                <span className="text-xl">{notification.type === 'success' ? '💾' : '⚠️'}</span> <span className="font-bold">{notification.msg}</span>
            </div>
        )}
        {state.status === 'login' && (
            <LoginView 
                onLogin={handleStudentLogin} 
                onAdminLogin={handleAdminLogin} 
                onGoogleLogin={handleGoogleAdminLogin} 
            />
        )}
        {state.status === 'admin' && renderAdmin()}
        {state.status === 'idle' && renderIntro()}
        {state.status === 'loading' && renderLoading()}
        {state.status === 'exam' && renderExam()}
        {state.status === 'results' && renderResults()}
    </div>
  );
};

export default App;