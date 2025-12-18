
import React, { useState, useEffect, useMemo } from 'react';
import { Category, Milestone, DailyLog } from './types';
import { Icons } from './constants';
import Card from './components/Card';
import MomBot from './components/MomBot';

const STORAGE_KEY = "babysteps_state_v1";

interface AppState {
  babyName: string;
  babyAge: number;
  givenVaccines: number[];
  logs: DailyLog[];
  isSetupComplete: boolean;
}

const INDIA_VACCINE_SCHEDULE = [
  { week: 0, name: 'Birth Doses (BCG, OPV-0, Hep-B)', desc: 'Provides essential protection against Tuberculosis, Polio, and Hepatitis B right after birth.' },
  { week: 6, name: '6-Week Doses (Pentavalent-1, OPV-1, RVV-1, fIPV-1, PCV-1)', desc: 'First major round covering Diphtheria, Pertussis, Tetanus, Hep-B, HiB, Polio, Rotavirus, and Pneumonia.' },
  { week: 10, name: '10-Week Doses (Pentavalent-2, OPV-2, RVV-2)', desc: 'Second round of core immunizations to strengthen immunity against primary infections.' },
  { week: 14, name: '14-Week Doses (Pentavalent-3, OPV-3, RVV-3, fIPV-2, PCV-2)', desc: 'Final primary series round for maximum protection during early infancy.' },
  { week: 39, name: '9-Month Doses (MR-1, Vit-A, JE-1, PCV-B)', desc: 'Crucial protection against Measles-Rubella, Japanese Encephalitis, and Vitamin A deficiency.' },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Category>('Home');
  
  // Single Consolidated State
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure dates are correctly revived
        if (parsed.logs) {
          parsed.logs = parsed.logs.map((l: any) => ({ ...l, time: new Date(l.time) }));
        }
        return {
          babyName: parsed.babyName || '',
          babyAge: parsed.babyAge || 0,
          givenVaccines: parsed.givenVaccines || [],
          logs: parsed.logs || [],
          isSetupComplete: parsed.isSetupComplete || false
        };
      } catch (e) {
        console.error("Failed to parse state", e);
      }
    }
    return {
      babyName: '',
      babyAge: 0,
      givenVaccines: [],
      logs: [],
      isSetupComplete: false
    };
  });

  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [logType, setLogType] = useState<DailyLog['type']>('Feeding');
  
  // Form State for logging
  const [formValue, setFormValue] = useState<string>('');
  const [formSubType, setFormSubType] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [focusField, setFocusField] = useState<string | null>(null);

  // Auto-save whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updateState = (updates: Partial<AppState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const handleRefresh = () => {
    // Save current fields before refresh just in case
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.location.reload();
  };

  const openLogModal = (type: DailyLog['type']) => {
    setLogType(type);
    setFormValue('');
    setFormSubType(type === 'Feeding' ? 'Bottle' : type === 'Diaper' ? 'Wet' : '');
    setFormError('');
    setIsLogModalOpen(true);
  };

  const handleSaveLog = () => {
    if (logType === 'Feeding') {
      if (!formValue || isNaN(Number(formValue)) || Number(formValue) <= 0) {
        setFormError('Please enter a valid amount in ml');
        return;
      }
    } else if (logType === 'Sleep') {
      if (!formValue || isNaN(Number(formValue)) || Number(formValue) <= 0) {
        setFormError('Please enter duration in minutes');
        return;
      }
    }

    const newLog: DailyLog = {
      id: Math.random().toString(36).substr(2, 9),
      type: logType,
      time: new Date(),
      value: Number(formValue),
      subType: formSubType,
      details: generateLogDetails(logType, formValue, formSubType)
    };

    updateState({ logs: [newLog, ...state.logs] });
    setIsLogModalOpen(false);
  };

  const generateLogDetails = (type: string, val: string, sub: string) => {
    if (type === 'Feeding') return `${val}ml ${sub} feed`;
    if (type === 'Sleep') return `${val} mins nap`;
    if (type === 'Diaper') return `${sub} diaper change`;
    return 'Activity recorded';
  };

  const feedingStats = useMemo(() => {
    const today = new Date().toDateString();
    const todayFeeds = state.logs.filter(l => l.type === 'Feeding' && new Date(l.time).toDateString() === today);
    const totalMl = todayFeeds.reduce((acc, curr) => acc + (curr.value || 0), 0);
    return {
      count: todayFeeds.length,
      totalVolume: totalMl
    };
  }, [state.logs]);

  const nextVaccine = useMemo(() => {
    return INDIA_VACCINE_SCHEDULE.find(v => !state.givenVaccines.includes(v.week)) || null;
  }, [state.givenVaccines]);

  const calculateDueDate = (targetWeek: number) => {
    const weeksRemaining = targetWeek - state.babyAge;
    const date = new Date();
    date.setDate(date.getDate() + (weeksRemaining * 7));
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const getLogStyles = (type: DailyLog['type']) => {
    switch (type) {
      case 'Feeding': 
        return { 
          card: 'bg-[#F0F7FF] border-[#E0EFFF]', 
          iconBg: 'bg-white text-blue-500', 
          dot: 'bg-blue-400',
          icon: <Icons.Utensils strokeWidth={2.5} />
        };
      case 'Sleep': 
        return { 
          card: 'bg-[#FFF0F6] border-[#FFE0EE]', 
          iconBg: 'bg-white text-pink-500', 
          dot: 'bg-pink-400',
          icon: <Icons.Sparkles strokeWidth={2.5} />
        };
      case 'Diaper': 
        return { 
          card: 'bg-[#FFF9EB] border-[#FFEFCC]', 
          iconBg: 'bg-white text-yellow-600', 
          dot: 'bg-yellow-500',
          icon: <Icons.Baby strokeWidth={2.5} />
        };
      case 'Bath': 
        return { 
          card: 'bg-[#F0FFF4] border-[#DCFCE7]', 
          iconBg: 'bg-white text-green-600', 
          dot: 'bg-green-500',
          icon: <Icons.Sparkles strokeWidth={2.5} />
        };
      default: 
        return { 
          card: 'bg-white border-slate-100', 
          iconBg: 'bg-slate-50 text-slate-500', 
          dot: 'bg-slate-300',
          icon: <Icons.Plus strokeWidth={2.5} />
        };
    }
  };

  if (!state.isSetupComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative">
        <div className="absolute top-20 left-10 w-32 h-32 bg-pastel-pink opacity-20 rounded-full blur-2xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-48 h-48 bg-pastel-blue opacity-20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        
        <div className="w-full max-w-xl animate-in fade-in zoom-in duration-700">
          <div className="glass-panel p-10 md:p-14 rounded-[48px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.12)] space-y-10 border border-white/60">
            <div className="flex flex-col items-start gap-6">
              <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-gradient-to-r from-[#FF8AAE] to-[#FFB86C] rounded-full text-white pill-badge-glow shadow-lg">
                <Icons.Baby className="w-5 h-5" strokeWidth={3} />
                <span className="text-xs font-bold uppercase tracking-widest">Setup BabySteps</span>
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                  {state.babyName ? `Meet BabySteps, ${state.babyName}'s guide` : 'Meet BabySteps'}
                </h1>
                <p className="text-slate-500 text-lg md:text-xl font-light">
                  {state.babyName ? `Let's set up BabySteps for ${state.babyName}'s first year.` : "Let's personalize your parenting journey."}
                </p>
              </div>
            </div>

            <form id="baby-form" className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Baby's Name</label>
                <div className={`relative transition-all duration-300 ${focusField === 'name' ? 'scale-[1.02]' : ''}`}>
                  <input 
                    id="babyName"
                    type="text" 
                    value={state.babyName}
                    onFocus={() => setFocusField('name')}
                    onBlur={() => setFocusField(null)}
                    onChange={(e) => updateState({ babyName: e.target.value })}
                    placeholder="e.g. Jane"
                    className="w-full px-6 py-4.5 rounded-full bg-[#1F2430] text-[#F7F8FF] placeholder-[#7F8493] inner-shadow-input border-2 border-transparent focus:border-[#FF9BB7] outline-none transition-all font-inter font-medium"
                  />
                  {focusField === 'name' && (
                    <p className="absolute -bottom-6 left-4 text-[10px] text-pink-400 font-bold animate-in fade-in">
                      We'll use this for every card.
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Age (Weeks)</label>
                <div className={`relative transition-all duration-300 ${focusField === 'age' ? 'scale-[1.02]' : ''}`}>
                  <input 
                    id="babyAge"
                    type="number" 
                    value={state.babyAge || ''}
                    onFocus={() => setFocusField('age')}
                    onBlur={() => setFocusField(null)}
                    onChange={(e) => updateState({ babyAge: Number(e.target.value) })}
                    placeholder="e.g. 4"
                    className="w-full px-6 py-4.5 rounded-full bg-[#1F2430] text-[#F7F8FF] placeholder-[#7F8493] inner-shadow-input border-2 border-transparent focus:border-[#FF9BB7] outline-none transition-all font-inter font-medium"
                  />
                  {focusField === 'age' && (
                    <p className="absolute -bottom-6 left-4 text-[10px] text-blue-400 font-bold animate-in fade-in">
                      You can update this later.
                    </p>
                  )}
                </div>
              </div>
            </form>

            <div className="pt-4 space-y-4">
              <div className="flex gap-3">
                <button 
                  id="saveBtn"
                  onClick={() => {
                    if (state.babyName && state.babyAge >= 0) {
                      updateState({ isSetupComplete: true });
                    }
                  }}
                  className={`flex-1 py-5 rounded-full font-bold shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 group ${
                    state.babyName && state.babyAge >= 0 
                    ? 'bg-gradient-to-r from-[#151827] to-[#3C6EFF] text-white' 
                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                  disabled={!state.babyName || state.babyAge < 0}
                >
                  <span>Get Started</span>
                  <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7-7 7" />
                  </svg>
                </button>
                <button 
                  id="refreshBtn"
                  onClick={handleRefresh}
                  className="px-6 py-5 rounded-full bg-white border border-slate-200 text-slate-500 font-bold hover:bg-slate-50 transition-all shadow-md active:scale-95"
                  title="Refresh & Save State"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
              
              <button 
                onClick={() => {
                  updateState({ babyName: 'New Baby', babyAge: 0, isSetupComplete: true });
                }}
                className="w-full text-slate-400 text-xs font-bold uppercase tracking-widest hover:text-slate-600 transition-colors"
              >
                Skip for now
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'Home':
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <header className="mb-8 flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Hi, {state.babyName}'s Parent!</h1>
                <p className="text-slate-500 mt-1 font-medium">{state.babyName} is {state.babyAge} {state.babyAge === 1 ? 'week' : 'weeks'} old today.</p>
              </div>
              <button 
                onClick={() => updateState({ isSetupComplete: false })}
                className="p-3 bg-white rounded-2xl text-slate-400 hover:text-slate-600 transition-all shadow-sm active:scale-95"
              >
                <Icons.Plus />
              </button>
            </header>

            <Card 
              title={`Week ${state.babyAge} Milestone`} 
              subtitle="Growth & Development" 
              color="pink"
              icon={<Icons.Heart />}
              footerAction="Log Progress"
              onAction={() => setActiveTab('Growth')}
            >
              <p>You might notice {state.babyName} starting to follow moving objects with their eyes. This is a huge visual development step! Try using a colorful rattle.</p>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card title="Today's Tips" color="yellow" icon={<Icons.Sparkles />}>
                <p className="text-xs italic">"Skin-to-skin contact boosts bonding."</p>
              </Card>
              <Card title="Self Care" color="green" icon={<Icons.Heart />}>
                <p className="text-xs italic">Remember to drink water and take a 5-min breather today.</p>
              </Card>
            </div>

            <Card 
              title="Daily Rhythm" 
              subtitle="Quick Feed Overview" 
              color="blue"
              icon={<Icons.Utensils />}
              footerAction="Full Activity Log"
              onAction={() => setActiveTab('Routine')}
            >
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-slate-800">{feedingStats.count}</div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Feeds</div>
                </div>
                <div className="h-8 w-[1px] bg-slate-200"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-slate-800">{feedingStats.totalVolume}ml</div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Total</div>
                </div>
                <div className="ml-auto flex flex-col items-end">
                   <div className="text-xs bg-blue-50 text-blue-600 py-1 px-3 rounded-full font-bold mb-1">Perfect Rhythm</div>
                   <p className="text-[10px] text-slate-400">Next feed roughly at 4 PM</p>
                </div>
              </div>
            </Card>
            
            <div className="pt-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Parent Guidance</h3>
              <div className="space-y-4">
                <div className="p-5 bg-white border border-slate-100 rounded-[28px] shadow-sm flex items-center gap-4 group hover:shadow-md transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-pink-50 text-pink-500 flex items-center justify-center"><Icons.Heart /></div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-800 text-sm">Emotional Health</p>
                    <p className="text-[11px] text-slate-500">Tips for managing new parent fatigue.</p>
                  </div>
                  <Icons.Plus className="text-slate-300 group-hover:text-pink-400 transition-colors" />
                </div>
                <div className="p-5 bg-white border border-slate-100 rounded-[28px] shadow-sm flex items-center gap-4 group hover:shadow-md transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center"><Icons.Sparkles /></div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-800 text-sm">Did You Know?</p>
                    <p className="text-[11px] text-slate-500">Why babies smile in their sleep.</p>
                  </div>
                  <Icons.Plus className="text-slate-300 group-hover:text-blue-400 transition-colors" />
                </div>
              </div>
            </div>
          </div>
        );

      case 'Health':
        return (
          <div className="space-y-6 animate-in slide-in-from-right-10 duration-500">
            <h2 className="text-2xl font-bold text-slate-800">Health Tracker</h2>
            <Card title="Immunization Overview" color="yellow" icon={<Icons.Stethoscope />}>
              <p className="text-sm">Following the **Indian National Immunization Schedule (NIS)**.</p>
            </Card>

            {nextVaccine ? (
              <Card 
                title="Next Vaccination" 
                subtitle={`Target: ${nextVaccine.week} Weeks`}
                color="white" 
                icon={<Icons.Stethoscope />}
                footerAction="Mark as Given"
                onAction={() => updateState({ givenVaccines: [...state.givenVaccines, nextVaccine.week] })}
              >
                <div className="space-y-4">
                  <div className="flex gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="flex-1">
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Due Date</p>
                      <p className="text-sm font-bold text-slate-800">{calculateDueDate(nextVaccine.week)}</p>
                    </div>
                    <div className="flex-1 text-right">
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Age</p>
                      <p className="text-sm font-bold text-slate-800">{nextVaccine.week} Weeks</p>
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm">{nextVaccine.name}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{nextVaccine.desc}</p>
                </div>
              </Card>
            ) : (
              <Card title="All Clear!" color="green" icon={<Icons.Sparkles />}>
                <p className="text-sm">First-year NIS vaccinations complete!</p>
              </Card>
            )}
          </div>
        );

      case 'Routine':
        return (
          <div className="space-y-6 animate-in slide-in-from-right-10 duration-500 pb-10">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-800">Routine & Logs</h2>
              <button 
                onClick={() => openLogModal('Feeding')}
                className="text-white text-xs font-bold bg-slate-900 px-5 py-2.5 rounded-full shadow-lg active:scale-95 transition-all"
              >
                + Activity
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {['Feeding', 'Sleep', 'Diaper', 'Bath'].map(type => (
                <button 
                  key={type}
                  onClick={() => openLogModal(type as DailyLog['type'])}
                  className="px-5 py-2.5 rounded-2xl bg-white border border-slate-100 text-slate-600 text-xs font-bold whitespace-nowrap shadow-sm active:scale-95 transition-all hover:bg-slate-50"
                >
                  {type}
                </button>
              ))}
            </div>
            
            {state.logs.length > 0 ? (
              <div className="space-y-4">
                {state.logs.map(log => {
                  const styles = getLogStyles(log.type);
                  return (
                    <div key={log.id} className={`flex gap-5 items-center p-5 rounded-[32px] border ${styles.card} shadow-sm animate-in slide-in-from-bottom-3 duration-500`}>
                      <div className={`p-4 rounded-[22px] shadow-sm ${styles.iconBg}`}>
                        {styles.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900 text-[15px]">{log.type}</p>
                            <div className={`w-1 h-1 rounded-full ${styles.dot}`}></div>
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">
                              {new Date(log.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                        <p className="text-[13px] text-slate-600 font-medium leading-tight">{log.details}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-24 px-6 border-2 border-dashed border-slate-100 rounded-[40px] bg-white/40">
                <p className="text-slate-400 text-sm font-medium">No activity logged yet today.<br/>Keep track of {state.babyName}'s routine!</p>
              </div>
            )}
          </div>
        );

      case 'Growth':
      case 'Journal':
        return <div className="p-10 text-center text-slate-400 font-medium">Coming soon in the next update!</div>;
    }
  };

  return (
    <div className="min-h-screen pb-28 pt-8 px-6 max-w-lg mx-auto bg-transparent relative overflow-hidden font-inter">
      <main className="relative z-10">
        {renderContent()}
      </main>

      {isLogModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center px-4 pb-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-white rounded-[40px] shadow-2xl p-8 animate-in slide-in-from-bottom-10 duration-500">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-slate-800">Log {logType}</h3>
              <button onClick={() => setIsLogModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                <Icons.Plus className="rotate-45" />
              </button>
            </div>

            <div className="space-y-6">
              {logType === 'Feeding' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Method</label>
                    <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl">
                      {['Bottle', 'Breast'].map(m => (
                        <button
                          key={m}
                          onClick={() => setFormSubType(m)}
                          className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${formSubType === m ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Amount (ml)</label>
                    <input
                      type="number"
                      value={formValue}
                      onChange={(e) => { setFormValue(e.target.value); setFormError(''); }}
                      placeholder="e.g. 120"
                      className={`w-full px-5 py-4 rounded-2xl bg-slate-50 border ${formError ? 'border-red-200' : 'border-slate-100'} outline-none focus:ring-2 focus:ring-blue-200 transition-all font-bold`}
                    />
                  </div>
                </>
              )}
              {logType === 'Sleep' && (
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={formValue}
                    onChange={(e) => { setFormValue(e.target.value); setFormError(''); }}
                    placeholder="e.g. 45"
                    className={`w-full px-5 py-4 rounded-2xl bg-slate-50 border ${formError ? 'border-red-200' : 'border-slate-100'} outline-none focus:ring-2 focus:ring-pink-200 transition-all font-bold`}
                  />
                </div>
              )}
              {logType === 'Diaper' && (
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Status</label>
                  <div className="grid grid-cols-3 gap-2 p-1 bg-slate-50 rounded-2xl">
                    {['Wet', 'Dirty', 'Both'].map(s => (
                      <button
                        key={s}
                        onClick={() => setFormSubType(s)}
                        className={`py-3 rounded-xl text-[10px] font-bold transition-all ${formSubType === s ? 'bg-white shadow-sm text-yellow-600' : 'text-slate-400'}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {logType === 'Bath' && (
                <div className="py-8 text-center bg-slate-50 rounded-3xl">
                  <p className="text-sm font-medium text-slate-500">Record a soothing bath for {state.babyName}?</p>
                </div>
              )}
              {formError && <p className="text-xs font-bold text-red-500 animate-pulse">{formError}</p>}
              <button
                onClick={handleSaveLog}
                className="w-full py-4 bg-slate-900 text-white rounded-[24px] font-bold shadow-xl hover:bg-slate-800 transition-all active:scale-95"
              >
                Save Entry
              </button>
            </div>
          </div>
        </div>
      )}

      <MomBot babyAge={state.babyAge} />

      <nav className="fixed bottom-6 left-6 right-6 z-40">
        <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[32px] p-2 flex items-center justify-between shadow-xl max-w-lg mx-auto">
          {[
            { id: 'Home', icon: <Icons.Baby /> },
            { id: 'Growth', icon: <Icons.Heart /> },
            { id: 'Health', icon: <Icons.Stethoscope /> },
            { id: 'Routine', icon: <Icons.Utensils /> },
            { id: 'Journal', icon: <Icons.Camera /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Category)}
              className={`p-4 rounded-3xl transition-all relative ${
                activeTab === tab.id 
                  ? 'bg-slate-900 text-white shadow-lg scale-110 -translate-y-2' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab.icon}
              {activeTab === tab.id && (
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"></span>
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default App;
