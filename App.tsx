
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { WarRoom } from './views/WarRoom';
import { KPIStudio } from './views/KPIStudio';
import { VSMStudio } from './views/VSMStudio';
import { CIHub } from './views/CIHub';
import { ProjectPortfolio } from './views/ProjectPortfolio';
import { ReportCenter } from './views/ReportCenter';
import { FileSharing } from './views/FileSharing';
import { AdminMasterData } from './views/AdminMasterData';
import { AbnormalityActions } from './views/AbnormalityActions';
import { 
  INITIAL_ENTRIES, 
  INITIAL_ACTIONS, 
  INITIAL_ABNORMALITIES, 
  INITIAL_VSM 
} from './constants';
import { calculateKPIs } from './utils/calculations';
import { 
  Bell, 
  Search, 
  Calendar, 
  ChevronDown, 
  Maximize2,
  AlertTriangle,
  X,
  Plus,
  Globe
} from 'lucide-react';
import { KPIEntry, Action, Abnormality } from './types';
import { Lang, useTranslate } from './utils/translations';

const App: React.FC = () => {
  const [lang, setLang] = useState<Lang>(() => {
    return (localStorage.getItem('leoni-lang') as Lang) || 'fr';
  });
  const t = useTranslate(lang);
  
  const [activeView, setActiveView] = useState('war-room');
  
  const [entries, setEntries] = useState<KPIEntry[]>(() => {
    const saved = localStorage.getItem('leoni-kpis-sim');
    return saved ? JSON.parse(saved) : INITIAL_ENTRIES;
  });
  
  const [actions, setActions] = useState<Action[]>(() => {
    const saved = localStorage.getItem('leoni-actions-sim');
    return saved ? JSON.parse(saved) : INITIAL_ACTIONS;
  });
  
  const [abnormalities, setAbnormalities] = useState<Abnormality[]>(() => {
    const saved = localStorage.getItem('leoni-abnormalities-sim');
    return saved ? JSON.parse(saved) : INITIAL_ABNORMALITIES;
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'kpi' | 'action' | 'abnormality'>('kpi');

  useEffect(() => {
    localStorage.setItem('leoni-lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('leoni-kpis-sim', JSON.stringify(entries));
    localStorage.setItem('leoni-actions-sim', JSON.stringify(actions));
    localStorage.setItem('leoni-abnormalities-sim', JSON.stringify(abnormalities));
  }, [entries, actions, abnormalities]);

  const kpis = entries.map(calculateKPIs);

  const handleAddKPI = (entry: KPIEntry) => {
    setEntries(prev => [...prev, entry]);
    setIsModalOpen(false);
  };

  const renderView = () => {
    switch(activeView) {
      case 'war-room': return <WarRoom kpis={kpis} actions={actions} abnormalities={abnormalities} onSetView={setActiveView} lang={lang} />;
      case 'kpi-studio': return (
        <KPIStudio 
          kpis={kpis} 
          abnormalities={abnormalities} 
          actions={actions} 
          onOpenModal={() => { setModalType('kpi'); setIsModalOpen(true); }} 
          lang={lang}
        />
      );
      case 'abnormality': return <AbnormalityActions lang={lang} />;
      case 'vsm-studio': return <VSMStudio lang={lang} />;
      case 'ci-hub': return <CIHub lang={lang} />;
      case 'projects': return <ProjectPortfolio lang={lang} />;
      case 'reports': return <ReportCenter kpis={kpis} actions={actions} abnormalities={abnormalities} lang={lang} />;
      case 'files': return <FileSharing lang={lang} />;
      case 'admin': return <AdminMasterData lang={lang} />;
      default: return (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500 opacity-50">
          <AlertTriangle size={48} className="mb-4" />
          <h2 className="text-xl font-bold uppercase tracking-widest">Module Under Development</h2>
          <p className="text-sm">This revolutionary OPEX feature is being finalized for MH deployment.</p>
        </div>
      );
    }
  };

  return (
    <div className={`flex h-screen w-full bg-[#0a0a0c] text-zinc-300 overflow-hidden font-sans ${lang === 'ar' ? 'font-arabic' : ''}`}>
      <Sidebar activeView={activeView} onSetView={setActiveView} lang={lang} />
      
      <main className="flex-1 flex flex-col min-w-0 relative">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-black/40 backdrop-blur-md z-30 shadow-sm shrink-0">
          <div className="flex items-center gap-6">
            <div className="relative group">
              <Search className={`absolute ${lang === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-500 transition-colors`} size={16} />
              <input 
                type="text" 
                placeholder={t('search')}
                className={`bg-white/5 border border-white/10 rounded-full py-2 ${lang === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'} text-xs w-80 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white/10 transition-all text-white`}
              />
            </div>
            
            <div className={`flex items-center gap-4 text-xs font-medium text-zinc-500 border-l border-white/5 ${lang === 'ar' ? 'pr-6' : 'pl-6'}`}>
              <div className="flex items-center gap-2">
                <Calendar size={14} /> 22 May 2024
              </div>
              <div className="flex items-center gap-2">
                {t('zone')}: <span className="text-zinc-300">{t('all-factory')}</span> <ChevronDown size={14} />
              </div>
              <div className="flex items-center gap-2">
                {t('shift')}: <span className="text-zinc-300">S1</span> <ChevronDown size={14} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Language Toggle */}
            <div className="flex bg-white/5 rounded-xl p-1 border border-white/10 mr-4">
              <button 
                onClick={() => setLang('fr')}
                className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${lang === 'fr' ? 'bg-blue-600 text-white' : 'text-zinc-500 hover:text-white'}`}
              >
                FR
              </button>
              <button 
                onClick={() => setLang('ar')}
                className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${lang === 'ar' ? 'bg-blue-600 text-white' : 'text-zinc-500 hover:text-white'}`}
              >
                AR
              </button>
            </div>

            <button id="btn-notifications" className="p-2 hover:bg-white/5 rounded-lg transition-colors relative">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#0a0a0c]"></span>
            </button>
            <button id="btn-fullscreen" className="p-2 hover:bg-white/5 rounded-lg transition-colors">
              <Maximize2 size={18} />
            </button>
            <div className="h-8 w-[1px] bg-white/5 mx-2"></div>
            <div className={`flex items-center gap-2 ${lang === 'ar' ? 'pr-2' : 'pl-2'}`}>
              <div className={lang === 'ar' ? 'text-left' : 'text-right'}>
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">{t('director')}</p>
                <p className="text-xs font-semibold text-white">M. Amine</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center font-bold text-xs text-white shadow-lg shadow-blue-900/40">
                AM
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-8 bg-gradient-to-b from-[#0e0e11] to-[#0a0a0c] custom-scrollbar">
          <div className="max-w-[1400px] mx-auto min-h-full">
            {renderView()}
          </div>
        </div>
      </main>

      <button 
        id="btn-quick-entry"
        onClick={() => { setModalType('abnormality'); setIsModalOpen(true); }}
        className={`fixed bottom-8 ${lang === 'ar' ? 'left-8' : 'right-8'} w-14 h-14 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-2xl shadow-blue-600/50 flex items-center justify-center transition-all hover:scale-110 active:scale-95 group z-[40] border border-white/10`}
      >
        <Plus size={24} />
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md modal-overlay" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative glass w-full max-w-lg rounded-3xl p-8 modal-content border border-white/10 shadow-2xl overflow-hidden text-left" dir="ltr">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">
                  Log {modalType}
                </h3>
                <p className="text-xs text-zinc-500 font-medium">Standard OPEX Governance Entry</p>
              </div>
              <button id="btn-modal-close" onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-zinc-500 hover:text-white transition-all">
                <X size={20} />
              </button>
            </div>

            {modalType === 'kpi' && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                handleAddKPI({
                  id: Date.now().toString(),
                  date: fd.get('date') as string,
                  shift: 'S1',
                  line: 'L_MH_01',
                  plannedHC: Number(fd.get('phc')),
                  actualHC: Number(fd.get('ahc')),
                  absentHC: Math.max(0, Number(fd.get('phc')) - Number(fd.get('ahc'))),
                  plannedMinutes: 480,
                  unplannedDowntime: Number(fd.get('dt')),
                  actualOutput: Number(fd.get('ao')),
                  scrapQty: Number(fd.get('sq')),
                  reworkQty: Number(fd.get('rq')),
                  stdCycleTime: 22,
                  unitCost: 15.5,
                  laborCostPerMin: 0.25
                });
              }} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-2 tracking-widest">Entry Date</label>
                    <input name="date" type="date" required className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none text-white transition-all" defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-2 tracking-widest">Output Qty</label>
                    <input name="ao" type="number" required placeholder="1150" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none text-white transition-all" />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-2 tracking-widest">Downtime (min)</label>
                    <input name="dt" type="number" required placeholder="15" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none text-white transition-all" />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-2 tracking-widest">Planned HC</label>
                    <input name="phc" type="number" required placeholder="42" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none text-white transition-all" />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-2 tracking-widest">Actual HC</label>
                    <input name="ahc" type="number" required placeholder="40" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none text-white transition-all" />
                  </div>
                </div>
                <button id="btn-submit-form" type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl font-black text-sm text-white shadow-xl shadow-blue-900/20 transition-all uppercase tracking-widest">
                  Commit Daily Metrics
                </button>
              </form>
            )}

            {modalType === 'abnormality' && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const updatedAbs = [{
                  id: Date.now().toString(),
                  type: fd.get('type') as any,
                  description: fd.get('desc') as string,
                  zone: fd.get('zone') as string,
                  shift: 'S1',
                  escalation: fd.get('esc') as any,
                  timestamp: new Date().toISOString(),
                  resolved: false
                }, ...abnormalities];
                setAbnormalities(updatedAbs);
                localStorage.setItem('leoni-abnormalities-sim', JSON.stringify(updatedAbs));
                setIsModalOpen(false);
              }} className="space-y-6">
                 <div>
                    <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-2 tracking-widest">Classification</label>
                    <select name="type" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500/40">
                      <option value="Quality">Quality Deviation</option>
                      <option value="Delivery">Delivery Risk</option>
                      <option value="Safety">Safety Alert</option>
                      <option value="Cost">Cost Variance</option>
                      <option value="Morale">Morale / Manpower</option>
                    </select>
                 </div>
                 <div>
                    <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-2 tracking-widest">Event Description</label>
                    <textarea name="desc" required className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm h-32 outline-none text-white focus:ring-2 focus:ring-blue-500/40" placeholder="Specify root symptoms and immediate impact..."></textarea>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-2 tracking-widest">Work Zone</label>
                      <input name="zone" type="text" placeholder="Crimping MH-01" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500/40" />
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-2 tracking-widest">Severity</label>
                      <select name="esc" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500/40">
                        <option value="L1">L1 - Minor</option>
                        <option value="L2">L2 - Significant</option>
                        <option value="L3">L3 - Critical</option>
                      </select>
                    </div>
                 </div>
                 <button id="btn-submit-form" type="submit" className="w-full py-4 bg-rose-600 hover:bg-rose-500 rounded-2xl font-black text-sm text-white shadow-xl shadow-rose-900/20 transition-all uppercase tracking-widest">
                  Trigger Escalation Protocol
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.3);
        }
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;700;900&display=swap');
        .font-arabic {
          font-family: 'Noto Sans Arabic', sans-serif;
        }
      `}</style>
    </div>
  );
};

export default App;
