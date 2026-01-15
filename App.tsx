
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User, DiaryEntry, ProjectInfo, Comment } from './types';
import { INITIAL_USERS, I18N, DEFAULT_PROJECT } from './constants';
import { Avatar } from './components/Avatar';

const App: React.FC = () => {
  const [lang, setLang] = useState<'CN' | 'EN'>('CN');
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthed, setIsAuthed] = useState(false);
  const [entries, setEntries] = useState<Record<number, DiaryEntry[]>>({});
  const [projects, setProjects] = useState<Record<number, ProjectInfo>>({});
  
  // Track which user ID is owned by this device
  const [claimedUserId, setClaimedUserId] = useState<number | null>(null);

  const [authMode, setAuthMode] = useState<'LOGIN' | 'INIT' | null>(null);
  const [authForm, setAuthForm] = useState({ name: '', password: '', avatar: '' });
  const [projectForm, setProjectForm] = useState<ProjectInfo>(DEFAULT_PROJECT);
  const [activeUserToAuth, setActiveUserToAuth] = useState<User | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  // Roadmap Interaction State
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const [summary, setSummary] = useState<{id: number, text: string} | null>(null);
  const roadmapRef = useRef<HTMLDivElement>(null);

  const t = I18N[lang];

  useEffect(() => {
    const saved = localStorage.getItem('opc_diary_v4');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.users) setUsers(parsed.users);
      if (parsed.entries) setEntries(parsed.entries);
      if (parsed.projects) setProjects(parsed.projects);
      
      // Infer claimed user ID from initialized status
      const claimed = parsed.users?.find((u: User) => u.isInitialized);
      if (claimed) setClaimedUserId(claimed.id);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('opc_diary_v4', JSON.stringify({ users, entries, projects }));
  }, [users, entries, projects]);

  // Check if this user has already claimed any account on this device
  const hasClaimedAny = useMemo(() => claimedUserId !== null, [claimedUserId]);

  const currentEntries = useMemo(() => {
    if (!currentUser) return [];
    return entries[currentUser.id] || [];
  }, [currentUser, entries]);

  const filteredEntries = useMemo(() => {
    return currentEntries
      .filter(e => e.text.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentEntries, searchTerm]);

  const handleUserSelection = (user: User) => {
    // Case 1: Uninitialized account and no account claimed yet -> Go to Claim/Init
    if (!user.isInitialized && !hasClaimedAny) {
      setActiveUserToAuth(user);
      setAuthForm({ name: user.name, password: '', avatar: '' });
      setProjectForm({ ...DEFAULT_PROJECT, title: `${user.name} Project` });
      setAuthMode('INIT');
    } else {
      // Case 2: Switching to an account. 
      // If it's the account I own, I should be authed. Otherwise, visitor.
      setCurrentUser(user);
      setIsAuthed(user.id === claimedUserId); 
      setAuthMode(null);
      setIsExpanded(false);
      setEditingId(null);
      setIsEditingProject(false);
    }
  };

  const attemptLogin = () => {
    if (!currentUser) return;
    const password = prompt(lang === 'CN' ? '请输入密码以进行编辑操作:' : 'Enter password to perform edit operations:');
    if (password === currentUser.password) {
      setIsAuthed(true);
      // If logging in successfully, we also mark this device as owner of this account
      setClaimedUserId(currentUser.id);
    } else if (password !== null) {
      alert(lang === 'CN' ? '密码错误' : 'Incorrect password');
    }
  };

  const submitAuth = () => {
    if (!activeUserToAuth) return;
    if (authMode === 'INIT') {
      const updatedUsers = users.map(u => u.id === activeUserToAuth.id ? 
        { ...u, name: authForm.name, password: authForm.password, customAvatar: authForm.avatar, isInitialized: true } : u
      );
      setUsers(updatedUsers);
      setProjects({ ...projects, [activeUserToAuth.id]: projectForm });
      const newUser = updatedUsers.find(u => u.id === activeUserToAuth.id)!;
      setCurrentUser(newUser);
      setIsAuthed(true);
      setClaimedUserId(newUser.id); // Permanent claim
    }
    setAuthMode(null);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthed(false);
    setAuthMode(null);
  };

  const handleCreate = () => {
    if (!currentUser || !isAuthed) return;
    const newEntry: DiaryEntry = {
      id: Date.now(),
      text: '',
      image: null,
      createdAt: new Date().toISOString(),
      published: false,
      comments: []
    };
    setEntries({ ...entries, [currentUser.id]: [newEntry, ...(entries[currentUser.id] || [])] });
    setEditingId(newEntry.id);
  };

  const deleteEntry = (id: number) => {
    if (!confirm(lang === 'CN' ? '确认删除?' : 'Confirm delete?')) return;
    const userEntries = entries[currentUser!.id].filter(e => e.id !== id);
    setEntries({ ...entries, [currentUser!.id]: userEntries });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsDragging(true);
      dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setOffset({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const showSummary = (entry: DiaryEntry) => {
    const summaryText = lang === 'CN' 
      ? `智能回顾: "${entry.text.substring(0, 60)}${entry.text.length > 60 ? '...' : ''}" —— 记录于 ${new Date(entry.createdAt).toLocaleDateString()}`
      : `AI Memory: "${entry.text.substring(0, 60)}${entry.text.length > 60 ? '...' : ''}" —— Logged on ${new Date(entry.createdAt).toLocaleDateString()}`;
    setSummary({ id: entry.id, text: summaryText });
  };

  const ProjectTooltip = ({ user }: { user: User }) => {
    const p = projects[user.id] || DEFAULT_PROJECT;
    if (!user.isInitialized) return null;
    return (
      <div className="absolute top-full left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-0 mt-3 w-72 bg-white pudding-border p-4 z-[9999] text-left hidden group-hover:block pointer-events-none transition-all">
        <h4 className="font-black text-xs uppercase border-b-2 border-black pb-1 mb-2 tracking-tighter text-black">{p.title}</h4>
        <div className="space-y-1 text-[10px] font-bold uppercase text-black">
          <p><span className="text-gray-400">{t.projectFields.valuation}:</span> {p.valuation}</p>
          <p><span className="text-gray-400">{t.projectFields.cycle}:</span> {p.cycle}</p>
          <p><span className="text-gray-400">{t.projectFields.targetAudience}:</span> {p.targetAudience}</p>
          <p><span className="text-gray-400">{t.projectFields.pricing}:</span> {p.pricing}</p>
          <p><span className="text-gray-400">{t.projectFields.deliveryTime}:</span> {p.deliveryTime}</p>
          <p><span className="text-gray-400">{t.projectFields.roi}:</span> {p.roi}</p>
        </div>
      </div>
    );
  };

  const currentProject = projects[currentUser?.id || 0] || DEFAULT_PROJECT;
  const entriesToShow = isExpanded ? filteredEntries : filteredEntries.slice(0, 5);

  if (!currentUser && !authMode) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <button onClick={() => setLang(lang === 'CN' ? 'EN' : 'CN')} className="absolute top-6 right-6 pudding-border-sm bg-black text-white px-4 py-1 font-black text-xs uppercase z-50">
          {lang === 'CN' ? 'EN' : 'CN'}
        </button>
        <div className="max-w-4xl w-full text-center">
          <div className="mb-12 transform -rotate-1">
            <h1 className="text-7xl md:text-8xl font-black uppercase tracking-tighter text-black leading-none">{t.title}</h1>
            <p className="text-xl font-bold text-gray-500 mt-4 uppercase tracking-widest">{t.tagline}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-6">
            {users.map(user => (
              <div key={user.id} className="relative group">
                <button onClick={() => handleUserSelection(user)} className={`w-full bg-white pudding-border p-4 transition-all hover:-translate-y-2 ${user.id === claimedUserId ? 'bg-yellow-50 border-yellow-400 shadow-[4px_4px_0px_#facc15]' : 'hover:bg-yellow-50'}`}>
                  {user.customAvatar ? <img src={user.customAvatar} className="w-16 h-16 mx-auto object-cover pudding-border-sm" /> : <Avatar type={user.avatarType} color={user.color} size={64} />}
                  <div className="mt-3 font-black text-black border-t-2 border-black pt-2 uppercase text-[10px] truncate">
                    {user.name}
                    {user.id === claimedUserId && <span className="ml-1 text-[8px] text-orange-500">(YOU)</span>}
                  </div>
                  {!user.isInitialized && !hasClaimedAny && <span className="absolute top-1 right-1 bg-[#ff3e00] text-white text-[8px] px-1 font-black">CLAIM</span>}
                </button>
                <ProjectTooltip user={user} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (authMode === 'INIT') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#1a1a1a]/10 overflow-y-auto">
        <div className="bg-white pudding-border p-8 max-w-2xl w-full my-8">
          <h2 className="text-3xl font-black uppercase mb-6 tracking-tighter">{t.initAccount}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-black text-xs uppercase text-gray-400">Credentials</h3>
              <input type="text" placeholder="DISPLAY NAME" className="w-full p-2 pudding-border-sm font-bold text-sm" value={authForm.name} onChange={e => setAuthForm({...authForm, name: e.target.value})} />
              <input type="password" placeholder={t.password} className="w-full p-2 pudding-border-sm font-bold text-sm" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} />
              <label className="block p-3 pudding-border-sm bg-gray-50 font-bold cursor-pointer hover:bg-white text-center text-xs uppercase">
                {t.uploadAvatar}
                <input type="file" className="hidden" onChange={e => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const reader = new FileReader();
                    reader.onload = (ev) => setAuthForm({...authForm, avatar: ev.target?.result as string});
                    reader.readAsDataURL(f);
                  }
                }} />
              </label>
              {authForm.avatar && <img src={authForm.avatar} className="w-16 h-16 mx-auto pudding-border-sm object-cover" />}
            </div>
            <div className="space-y-4">
              <h3 className="font-black text-xs uppercase text-gray-400">Solo Project Metrics</h3>
              {Object.keys(t.projectFields).map((key) => (
                <div key={key}>
                  <label className="text-[8px] font-black uppercase text-gray-400">{t.projectFields[key as keyof typeof t.projectFields]}</label>
                  <input type="text" className="w-full p-2 pudding-border-sm font-bold text-xs" value={(projectForm as any)[key]} onChange={e => setProjectForm({...projectForm, [key]: e.target.value})} />
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-8">
            <button onClick={submitAuth} className="flex-1 bg-black text-white py-4 font-black uppercase shadow-[4px_4px_0px_#ff3e00] hover:-translate-y-0.5 active:translate-y-0.5 transition-all">{t.save}</button>
            <button onClick={() => setAuthMode(null)} className="flex-1 pudding-border-sm py-4 font-black uppercase text-sm hover:bg-gray-100">{t.cancel}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 selection:bg-yellow-200">
      <header className="sticky top-0 bg-white border-b-4 border-black z-[5000]">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
             <div onClick={handleLogout} className="cursor-pointer hover:scale-105 transition-transform">
               {currentUser!.customAvatar ? <img src={currentUser!.customAvatar} className="w-14 h-14 object-cover pudding-border-sm" /> : <Avatar type={currentUser!.avatarType} color={currentUser!.color} size={56} />}
             </div>
             <div>
               <h2 className="text-2xl font-black uppercase tracking-tighter leading-none">{currentUser!.name}</h2>
               <div className="flex items-center gap-2">
                 <p className={`text-[10px] font-black uppercase tracking-widest ${isAuthed ? 'text-[#ff3e00]' : 'text-gray-500'}`}>
                   {isAuthed ? t.status : t.visitor}
                 </p>
                 {!isAuthed && currentUser!.isInitialized && (
                   <button onClick={attemptLogin} className="text-[10px] font-black underline uppercase text-orange-600 hover:text-black transition-colors">Owner Login</button>
                 )}
               </div>
             </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {users.map(u => (
              <div key={u.id} className="relative group">
                <button 
                  onClick={() => handleUserSelection(u)}
                  className={`p-1 transition-all transform hover:scale-110 ${u.id === currentUser?.id ? 'pudding-border-sm bg-yellow-100' : 'opacity-40 grayscale hover:grayscale-0 hover:opacity-100'} ${u.id === claimedUserId ? 'ring-2 ring-orange-400' : ''}`}
                >
                  {u.customAvatar ? <img src={u.customAvatar} className="w-8 h-8 object-cover" /> : <Avatar type={u.avatarType} color={u.color} size={32} />}
                </button>
                <ProjectTooltip user={u} />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => setLang(lang === 'CN' ? 'EN' : 'CN')} className="pudding-border-sm bg-black text-white px-3 py-1 font-black text-xs uppercase">{lang === 'CN' ? 'EN' : 'CN'}</button>
            <button onClick={handleLogout} className="font-black text-[10px] underline uppercase tracking-tighter">← {lang === 'CN' ? '返回首页' : 'Home'}</button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8">
        <div className="bg-white pudding-border p-6 mb-8 relative group">
          {isAuthed && <button onClick={() => setIsEditingProject(!isEditingProject)} className="absolute top-4 right-4 text-[10px] font-black underline uppercase opacity-0 group-hover:opacity-100 transition-opacity">{isEditingProject ? t.save : t.edit}</button>}
          <div className="inline-block bg-black text-white text-[9px] px-2 py-1 font-black mb-2 tracking-widest uppercase">{currentProject.status}</div>
          {isEditingProject ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <input className="col-span-2 w-full p-2 pudding-border-sm font-black text-2xl uppercase" value={currentProject.title} onChange={e => setProjects({...projects, [currentUser!.id]: {...currentProject, title: e.target.value}})} />
               <textarea className="col-span-2 w-full p-2 pudding-border-sm font-bold text-sm" value={currentProject.description} onChange={e => setProjects({...projects, [currentUser!.id]: {...currentProject, description: e.target.value}})} />
               {Object.keys(t.projectFields).filter(k => k !== 'title').map(key => (
                  <div key={key}>
                    <label className="text-[8px] font-black uppercase text-gray-400">{t.projectFields[key as keyof typeof t.projectFields]}</label>
                    <input className="w-full p-2 pudding-border-sm font-bold text-xs" value={(currentProject as any)[key]} onChange={e => setProjects({...projects, [currentUser!.id]: {...currentProject, [key]: e.target.value}})} />
                  </div>
               ))}
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2">
                <h1 className="text-4xl font-black tracking-tighter leading-none mb-2 uppercase">{currentProject.title}</h1>
                <p className="text-sm font-medium text-gray-600 leading-relaxed mb-4">{currentProject.description}</p>
              </div>
              <div className="bg-gray-50 pudding-border-sm p-4 space-y-1 self-start">
                <div className="text-[9px] font-black uppercase border-b-2 border-black/10 pb-1 mb-1 tracking-widest">Scorecard</div>
                {Object.entries(t.projectFields).filter(([k]) => k !== 'title').map(([key, label]) => (
                  <div key={key} className="text-[9px] font-bold uppercase flex justify-between gap-4">
                    <span className="text-gray-400">{label}:</span> 
                    <span className="text-right">{(currentProject as any)[key]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {isAuthed && <button onClick={handleCreate} className="w-full bg-[#ff3e00] text-white pudding-border p-4 text-xl font-black uppercase mb-8 pudding-btn tracking-tighter shadow-[6px_6px_0px_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 transition-all">{t.logProgress}</button>}

        <div className="space-y-3">
          {entriesToShow.map(entry => (
            <div key={entry.id} className="bg-white pudding-border-sm p-3 flex flex-col md:flex-row gap-4 items-center transition-all hover:bg-gray-50 border-black/10">
              <div className="text-[9px] font-black text-gray-400 uppercase w-24 text-center md:text-left flex-shrink-0 leading-tight">
                {new Date(entry.createdAt).toLocaleDateString()}<br/>{new Date(entry.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
              </div>
              {editingId === entry.id ? (
                <div className="flex-grow w-full space-y-2">
                  <textarea className="w-full p-2 pudding-border-sm font-bold text-sm" value={entry.text} onChange={e => setEntries({...entries, [currentUser!.id]: entries[currentUser!.id].map(en => en.id === entry.id ? {...en, text: e.target.value} : en)})} />
                  <div className="flex justify-between items-center">
                    <label className="pudding-border-sm px-3 py-1 bg-yellow-100 cursor-pointer font-black text-[9px] uppercase hover:bg-yellow-200">
                      📸 {lang === 'CN' ? '图片' : 'IMG'}
                      <input type="file" className="hidden" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            const updated = entries[currentUser!.id].map(en => en.id === entry.id ? { ...en, image: ev.target?.result as string } : en);
                            setEntries({ ...entries, [currentUser!.id]: updated });
                          };
                          reader.readAsDataURL(file);
                        }
                      }} />
                    </label>
                    <div className="flex gap-2">
                      <button onClick={() => {
                        const userEntries = entries[currentUser!.id].map(e => e.id === entry.id ? { ...e, published: true } : e);
                        setEntries({ ...entries, [currentUser!.id]: userEntries });
                        setEditingId(null);
                      }} className="bg-black text-white px-4 py-1 font-black uppercase text-[10px] hover:bg-[#ff3e00] transition-colors">{t.publish}</button>
                      <button onClick={() => setEditingId(null)} className="pudding-border-sm px-4 py-1 font-black uppercase text-[10px] hover:bg-gray-100">{t.cancel}</button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex-grow font-bold text-sm leading-tight break-words text-black/80">{entry.text || <span className="opacity-10 italic">Quiet moment...</span>}</div>
                  {entry.image && (
                    <img 
                      src={entry.image} 
                      className="w-12 h-12 object-cover pudding-border-sm cursor-zoom-in hover:scale-125 transition-transform" 
                      onClick={() => { window.open(entry.image!, '_blank') }}
                    />
                  )}
                  <div className="flex items-center gap-4 flex-shrink-0 border-l border-black/10 pl-4">
                    <div className="text-[10px] font-black uppercase text-gray-400">{t.comments} {entry.comments.length}</div>
                    {isAuthed && (
                      <div className="flex gap-3">
                        <button onClick={() => setEditingId(entry.id)} className="text-[10px] font-black underline uppercase hover:text-orange-600">Edit</button>
                        <button onClick={() => deleteEntry(entry.id)} className="text-[10px] font-black underline uppercase text-red-500 hover:text-black">Del</button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}

          {filteredEntries.length > 5 && (
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full p-4 border-2 border-black border-dashed font-black uppercase text-xs hover:bg-white transition-colors tracking-widest mt-2 hover:border-solid hover:bg-yellow-50"
            >
              {isExpanded ? (lang === 'CN' ? '↑ 收起历史记录' : '↑ COLLAPSE HISTORY') : `${lang === 'CN' ? '↓ 展开更多记忆' : '↓ VIEW MORE MEMORIES'} (${filteredEntries.length - 5})`}
            </button>
          )}
        </div>

        {/* Roadmap Interaction Section */}
        <section className="mt-20 border-t-4 border-black pt-10 mb-20">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h3 className="text-3xl font-black uppercase flex items-center gap-3">
                <span className="text-4xl">📍</span> {t.roadmap}
              </h3>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Growth visualized as a sequential timeline</p>
            </div>
          </div>
          
          <div 
            ref={roadmapRef}
            className="pudding-border bg-white relative overflow-hidden h-[450px] cursor-grab active:cursor-grabbing group/roadmap"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onContextMenu={handleContextMenu}
          >
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

            <div 
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              style={{ 
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transition: isDragging ? 'none' : 'transform 0.15s cubic-bezier(0.2, 0.0, 0.0, 1.0)'
              }}
            >
              <div className="flex items-center gap-14 px-32 pointer-events-auto">
                {filteredEntries.length === 0 ? (
                  <div className="text-gray-300 font-black uppercase text-3xl tracking-tighter opacity-20">Awaiting First Entry...</div>
                ) : (
                  [...filteredEntries].reverse().map((entry, idx) => (
                    <React.Fragment key={entry.id}>
                      <div className="flex-shrink-0 relative">
                        <button 
                          onClick={() => showSummary(entry)}
                          className={`w-16 h-16 rounded-full pudding-border-sm bg-white flex items-center justify-center font-black text-2xl hover:scale-125 hover:rotate-6 transition-all shadow-lg active:scale-95 ${summary?.id === entry.id ? 'bg-yellow-200 -rotate-6' : ''}`}
                        >
                          {entry.image ? '🖼️' : '📝'}
                        </button>
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-black whitespace-nowrap bg-black text-white px-2 py-0.5 uppercase tracking-tighter">
                          Step {idx + 1}
                        </div>
                      </div>
                      {idx < filteredEntries.length - 1 && (
                        <div className="w-16 h-1.5 bg-black flex-shrink-0 relative overflow-hidden">
                           <div className="absolute inset-0 bg-yellow-400 w-1/2 animate-pulse" />
                        </div>
                      )}
                    </React.Fragment>
                  ))
                )}
              </div>
            </div>

            {summary && (
              <div className="absolute top-6 left-6 right-6 bg-black text-white p-4 pudding-border-sm z-[100] animate-in fade-in slide-in-from-top-4">
                <div className="flex justify-between items-center gap-6">
                  <div className="flex items-start gap-3">
                    <span className="text-xl">🤖</span>
                    <p className="text-xs font-bold leading-relaxed">{summary.text}</p>
                  </div>
                  <button onClick={() => setSummary(null)} className="text-white hover:text-[#ff3e00] font-black text-2xl leading-none">&times;</button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
