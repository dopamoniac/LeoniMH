
import React, { useState, useEffect, useMemo } from 'react';
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Users, 
  ArrowRight, 
  Plus, 
  Zap, 
  ShieldAlert, 
  UserPlus, 
  MoreVertical,
  Filter,
  Search,
  Check,
  X,
  AlertTriangle,
  Factory,
  SearchCheck,
  ClipboardList,
  GitMerge,
  BarChart3,
  History,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  ArrowDown,
  TrendingUp,
  MousePointer2,
  ExternalLink,
  Target,
  ChevronRight
} from 'lucide-react';
import { 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  Cell
} from 'recharts';
import { Abnormality, Action, Status, Dept } from '../types';
import { Lang, useTranslate } from '../utils/translations';

// --- Internal Types ---

type RCAMethod = '5why' | 'ishikawa' | 'pareto';
type RCAStatus = 'Hypothesis' | 'Confirmed';
type Effectiveness = 'Effective' | 'Partially' | 'Ineffective';

interface RCAEntry {
  id: string;
  abnormalityId: string;
  method: RCAMethod;
  status: RCAStatus;
  owner: string;
  data: any; 
  effectiveness?: Effectiveness;
  updatedAt: string;
}

interface WorkforceEntry {
  line: string;
  planned: number;
  present: number;
  atWork: number;
  shift: 'Morning' | 'Evening' | 'Night';
  lastUpdate: string;
}

interface AbnormalityActionsProps {
  lang: Lang;
}

const INITIAL_WORKFORCE: WorkforceEntry[] = [
  { line: 'L_MH_01', planned: 42, present: 40, atWork: 40, shift: 'Morning', lastUpdate: '08:15' },
  { line: 'L_MH_02', planned: 38, present: 38, atWork: 38, shift: 'Morning', lastUpdate: '08:05' },
  { line: 'L_MH_05', planned: 45, present: 35, atWork: 35, shift: 'Morning', lastUpdate: '08:22' },
  { line: 'L_MH_08', planned: 30, present: 29, atWork: 29, shift: 'Morning', lastUpdate: '07:55' },
];

export const AbnormalityActions: React.FC<AbnormalityActionsProps> = ({ lang }) => {
  const t = useTranslate(lang);
  const [activeTab, setActiveTab] = useState<'workforce' | 'abnormalities' | 'rca' | 'actions'>('workforce');
  const [workforce, setWorkforce] = useState<WorkforceEntry[]>(INITIAL_WORKFORCE);
  
  const [abnormalities, setAbnormalities] = useState<Abnormality[]>(() => {
    const saved = localStorage.getItem('leoni-abnormalities-sim');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [actions, setActions] = useState<Action[]>(() => {
    const saved = localStorage.getItem('leoni-actions-sim');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [rcaEntries, setRcaEntries] = useState<RCAEntry[]>(() => {
    const saved = localStorage.getItem('leoni-rca-records');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeRCAId, setActiveRCAId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('leoni-rca-records', JSON.stringify(rcaEntries));
  }, [rcaEntries]);

  // --- Logic ---

  const getWorkforceStatus = (w: WorkforceEntry): Status => {
    const gap = w.planned - w.present;
    if (gap <= 0) return 'G';
    if (gap <= 2) return 'O';
    return 'R';
  };

  const createAbnormalityFromWorkforce = (w: WorkforceEntry) => {
    const newAb: Abnormality = {
      id: Date.now().toString(),
      type: 'Morale',
      description: `Manpower shortage - ${w.line}: Missing ${w.planned - w.present} employees.`,
      zone: w.line,
      shift: w.shift,
      escalation: w.planned - w.present > 5 ? 'L3' : 'L2',
      timestamp: new Date().toISOString(),
      resolved: false
    };
    const updatedAbs = [newAb, ...abnormalities];
    setAbnormalities(updatedAbs);
    localStorage.setItem('leoni-abnormalities-sim', JSON.stringify(updatedAbs));
    setActiveTab('abnormalities');
  };

  const getRCAForAbnormality = (abId: string) => rcaEntries.find(r => r.abnormalityId === abId);

  const startRCA = (ab: Abnormality) => {
    const existing = getRCAForAbnormality(ab.id);
    if (existing) {
      setActiveRCAId(existing.id);
    } else {
      const newRCA: RCAEntry = {
        id: 'RCA-' + Date.now(),
        abnormalityId: ab.id,
        method: '5why',
        status: 'Hypothesis',
        owner: 'M. Amine',
        data: { why1: '', why2: '', why3: '', why4: '', why5: '' },
        updatedAt: new Date().toISOString()
      };
      setRcaEntries([newRCA, ...rcaEntries]);
      setActiveRCAId(newRCA.id);
    }
    setActiveTab('rca');
  };

  const updateRCA = (id: string, updates: Partial<RCAEntry>) => {
    setRcaEntries(prev => prev.map(r => r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r));
  };

  const toggleAbnormalityResolved = (id: string) => {
    const ab = abnormalities.find(a => a.id === id);
    if (!ab) return;
    
    const rca = getRCAForAbnormality(id);
    const isL1 = ab.escalation === 'L1';

    if (!isL1 && (!rca || rca.status !== 'Confirmed')) {
      alert('Governance Rule: RCA must be CONFIRMED before closing L2/L3 abnormalities.');
      return;
    }

    setAbnormalities(prev => prev.map(a => a.id === id ? { ...a, resolved: !a.resolved } : a));
  };

  const activeRCA = useMemo(() => rcaEntries.find(r => r.id === activeRCAId), [activeRCAId, rcaEntries]);
  const linkedAbnormality = abnormalities.find(a => a.id === activeRCA?.abnormalityId);

  // --- Pareto Data Simulation ---
  const paretoData = useMemo(() => {
    if (!linkedAbnormality) return [];
    
    let raw: { name: string; value: number }[] = activeRCA?.data?.rawLosses || [];
    
    if (raw.length === 0) {
        if (linkedAbnormality.type === 'Quality') {
          raw = [
            { name: 'Terminal Damage', value: 45 },
            { name: 'Insulation Strip Error', value: 28 },
            { name: 'Cross Section Error', value: 15 },
            { name: 'Wrong Component', value: 10 },
            { name: 'Label Missing', value: 2 },
          ];
        } else if (linkedAbnormality.type === 'Cost' || linkedAbnormality.type === 'Delivery') {
          raw = [
            { name: 'Machine Breakdown', value: 140 },
            { name: 'Material Shortage', value: 85 },
            { name: 'Setup/Changeover Delay', value: 45 },
            { name: 'Waiting for WIP', value: 30 },
            { name: 'System Crash', value: 15 },
          ];
        } else if (linkedAbnormality.type === 'Morale') {
          raw = [
            { name: 'Sick Leave', value: 12 },
            { name: 'Late Arrival', value: 5 },
            { name: 'Training Absence', value: 4 },
            { name: 'Personal Leave', value: 3 },
          ];
        } else {
            raw = [{ name: 'Unknown Deviation', value: 100 }];
        }
    }

    const total = raw.reduce((sum, item) => sum + item.value, 0);
    let cumulative = 0;
    return raw.sort((a, b) => b.value - a.value).map(item => {
      cumulative += item.value;
      return {
        ...item,
        cumulative: parseFloat(((cumulative / total) * 100).toFixed(1))
      };
    });
  }, [linkedAbnormality, activeRCA?.data?.rawLosses]);

  const renderRCAEditor = () => {
    if (!activeRCA || !linkedAbnormality) return (
      <div className="flex flex-col items-center justify-center p-20 glass rounded-[40px] text-zinc-600">
        <GitMerge size={48} className="mb-4 opacity-20" />
        <p className="font-black uppercase tracking-widest">Select an abnormality to begin analysis</p>
        <button onClick={() => setActiveTab('abnormalities')} className="mt-4 text-blue-500 font-bold hover:underline">Go to Log</button>
      </div>
    );

    return (
      <div className="grid grid-cols-3 gap-8 animate-in slide-in-from-right-4 duration-300">
        <div className="col-span-2 space-y-6">
          <div className="glass p-8 rounded-[40px] border-l-4 border-blue-600">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Root Cause Record</span>
                <h3 className="text-xl font-black text-white uppercase tracking-tighter mt-1">{linkedAbnormality.description}</h3>
                <div className="flex gap-4 mt-2">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1">
                    <Target size={12} className="text-blue-400" /> Impacted KPI: {linkedAbnormality.type}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1">
                    <Users size={12} className="text-blue-400" /> Owner: {activeRCA.owner}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className={`px-4 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${activeRCA.status === 'Confirmed' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' : 'bg-amber-500 text-black shadow-lg shadow-amber-900/20'}`}>
                  {activeRCA.status}
                </span>
                <p className="text-[9px] text-zinc-600 font-bold uppercase mt-3">Ref: {activeRCA.id}</p>
              </div>
            </div>

            <div className="flex gap-2 mb-10 border-b border-white/5 pb-6">
              {(['5why', 'ishikawa', 'pareto'] as RCAMethod[]).map(m => (
                <button
                  key={m}
                  onClick={() => updateRCA(activeRCA.id, { 
                    method: m, 
                    data: m === 'pareto' ? { ...activeRCA.data, selectedCauses: activeRCA.data.selectedCauses || [] } : activeRCA.data 
                  })}
                  className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeRCA.method === m ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/30' : 'bg-white/5 text-zinc-500 hover:text-zinc-300'}`}
                >
                  {m === '5why' ? '5 Why' : m === 'ishikawa' ? 'Ishikawa (Fishbone)' : 'Pareto Analysis'}
                </button>
              ))}
            </div>

            {activeRCA.method === '5why' && (
              <div className="space-y-6 max-w-xl mx-auto">
                <div className="p-4 bg-zinc-900/50 rounded-2xl border border-white/5 text-zinc-400 italic text-sm">
                  <p className="font-black text-[10px] uppercase text-zinc-600 mb-1">Problem Statement</p>
                  {linkedAbnormality.description}
                </div>
                {[1, 2, 3, 4, 5].map(i => {
                  const whyKey = `why${i}`;
                  const prevKey = `why${i-1}`;
                  const isVisible = i === 1 || !!activeRCA.data[whyKey] || !!activeRCA.data[prevKey];
                  if (!isVisible) return null;
                  return (
                    <div key={i} className="flex gap-4 animate-in slide-in-from-left-2">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-500 flex items-center justify-center font-black text-xs border border-blue-500/20">{i}</div>
                        {i < 5 && <ArrowDown size={14} className="text-zinc-800" />}
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] font-black text-zinc-500 uppercase mb-1 block">Why did this happen?</label>
                        <input 
                          value={activeRCA.data[whyKey] || ''}
                          onChange={(e) => updateRCA(activeRCA.id, { data: { ...activeRCA.data, [whyKey]: e.target.value } })}
                          placeholder={i === 5 ? "Define candidate root cause..." : "Enter reason..."}
                          className={`w-full bg-black/40 border ${i === 5 ? 'border-blue-500/50 text-blue-400' : 'border-white/10 text-zinc-300'} rounded-xl p-4 text-sm focus:ring-1 focus:ring-blue-500/50 outline-none transition-all`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeRCA.method === 'ishikawa' && (
              <div className="grid grid-cols-3 gap-6">
                {['Man', 'Machine', 'Method', 'Material', 'Measurement', 'Environment'].map((cat) => {
                  const key = cat.toLowerCase();
                  const causes = activeRCA.data[key] || [];
                  return (
                    <div key={cat} className="p-4 bg-zinc-900/40 rounded-3xl border border-white/5 hover:border-blue-500/20 transition-all">
                      <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <AlertCircle size={14} className="text-blue-500" /> {cat}
                      </h4>
                      <div className="space-y-2">
                        {causes.map((c: string, idx: number) => (
                          <div key={idx} className="flex items-center justify-between text-xs text-zinc-300 bg-white/5 p-2 rounded-xl group">
                            <span className="truncate">{c}</span>
                            <button 
                              onClick={() => updateRCA(activeRCA.id, { data: { ...activeRCA.data, [key]: causes.filter((_: any, i: number) => i !== idx) } })}
                              className="opacity-0 group-hover:opacity-100 text-rose-500"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                        <input 
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const val = (e.target as HTMLInputElement).value;
                              if (val) {
                                updateRCA(activeRCA.id, { data: { ...activeRCA.data, [key]: [...causes, val] } });
                                (e.target as HTMLInputElement).value = '';
                              }
                            }
                          }}
                          placeholder="+ Add Cause"
                          className="w-full bg-transparent border-b border-white/5 py-1 text-[11px] outline-none text-zinc-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeRCA.method === 'pareto' && (
              <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
                <div className="h-[350px] w-full bg-zinc-900/40 rounded-3xl p-6 border border-white/5 relative">
                  <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 px-3 py-1 rounded-full text-[10px] font-black text-blue-400 uppercase tracking-widest">
                    <MousePointer2 size={12} /> Click bars to select Root Cause candidates
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={paretoData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis yAxisId="left" stroke="#71717a" fontSize={10} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="right" orientation="right" stroke="#71717a" fontSize={10} axisLine={false} tickLine={false} unit="%" />
                      <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '12px', fontSize: '11px' }} />
                      <ReferenceLine yAxisId="right" y={80} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: '80%', fill: '#f43f5e', fontSize: 10, position: 'right' }} />
                      <Bar yAxisId="left" dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                      <Line yAxisId="right" type="monotone" dataKey="cumulative" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, fill: '#f43f5e' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass p-8 rounded-[40px] border-l-4 border-amber-500">
             <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-6 flex items-center justify-between">
               Analysis Controls
               <ShieldAlert size={18} />
             </h4>
             <div className="space-y-4">
                <button 
                  onClick={() => updateRCA(activeRCA.id, { status: activeRCA.status === 'Confirmed' ? 'Hypothesis' : 'Confirmed' })}
                  className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeRCA.status === 'Confirmed' ? 'bg-zinc-800 text-zinc-500' : 'bg-amber-500 text-black shadow-lg shadow-amber-900/20'}`}
                >
                  {activeRCA.status === 'Confirmed' ? 'Return to Hypothesis' : 'Confirm Root Cause'}
                </button>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                   <p className="text-[9px] font-black text-zinc-500 uppercase">Analysis Traceability</p>
                   <div className="flex justify-between text-[10px] font-bold text-zinc-400">
                     <span>Last Modified:</span>
                     <span className="text-zinc-200">{new Date(activeRCA.updatedAt).toLocaleTimeString()}</span>
                   </div>
                   <div className="flex justify-between text-[10px] font-bold text-zinc-400">
                     <span>Confidence:</span>
                     <span className="text-blue-400 uppercase">High</span>
                   </div>
                </div>
             </div>
          </div>
          
          <button className="w-full py-4 glass border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white transition-all flex items-center justify-center gap-2">
            <ExternalLink size={14} /> Export Analysis (PDF)
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Abnormality & Governance</h2>
          <p className="text-zinc-500 text-sm">Industrial problem solving and containment workflow.</p>
        </div>
        <div className="flex bg-zinc-900 rounded-2xl p-1 border border-white/5 shadow-xl">
           {(['workforce', 'abnormalities', 'rca', 'actions'] as const).map(tab => (
             <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === tab ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
             >
               {tab}
             </button>
           ))}
        </div>
      </header>

      {/* WORKFORCE MANAGEMENT TAB */}
      {activeTab === 'workforce' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
          <div className="grid grid-cols-4 gap-4">
             {workforce.map(w => {
               const status = getWorkforceStatus(w);
               const gap = w.planned - w.present;
               return (
                 <div key={w.line} className={`glass p-6 rounded-[32px] border-t-4 ${status === 'G' ? 'border-emerald-500' : status === 'O' ? 'border-amber-500' : 'border-rose-500'}`}>
                    <div className="flex justify-between items-start mb-4">
                      <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{w.line}</p>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${status === 'G' ? 'bg-emerald-500/10 text-emerald-500' : status === 'O' ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'}`}>
                        {gap <= 0 ? 'Full Team' : `${gap} Missing`}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                       <span className="text-3xl font-black text-white">{w.present}</span>
                       <span className="text-zinc-600 font-bold">/ {w.planned}</span>
                    </div>
                    {gap > 0 && (
                      <button 
                        onClick={() => createAbnormalityFromWorkforce(w)}
                        className="mt-6 w-full py-2 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border border-rose-600/20"
                      >
                        Declare Deviation
                      </button>
                    )}
                 </div>
               );
             })}
          </div>

          <div className="glass rounded-[40px] overflow-hidden">
             <table className="w-full text-left text-xs">
                <thead className="bg-zinc-900/50 text-zinc-500 uppercase text-[10px] font-black tracking-widest">
                  <tr>
                    <th className="p-6">Work Zone / Line</th>
                    <th className="p-6">Shift Details</th>
                    <th className="p-6 text-center">Planned HC</th>
                    <th className="p-6 text-center">Present HC</th>
                    <th className="p-6 text-center">Actual At Work</th>
                    <th className="p-6 text-right">Coverage %</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {workforce.map(w => (
                    <tr key={w.line} className="hover:bg-white/5 transition-colors">
                      <td className="p-6 font-black text-zinc-200 uppercase">{w.line}</td>
                      <td className="p-6">
                        <div className="flex items-center gap-2 text-zinc-400">
                          <Clock size={12} className="text-zinc-600" />
                          <span className="font-bold">{w.shift} (Updated {w.lastUpdate})</span>
                        </div>
                      </td>
                      <td className="p-6 text-center font-black text-zinc-500">{w.planned}</td>
                      <td className="p-6 text-center font-black text-white">{w.present}</td>
                      <td className="p-6 text-center font-black text-white">{w.atWork}</td>
                      <td className="p-6 text-right font-black mono">
                        <span className={w.present < w.planned ? 'text-amber-500' : 'text-emerald-500'}>
                          {((w.present / w.planned) * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td className="p-6 text-right">
                         <button className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-500 transition-all"><MoreVertical size={16}/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
             </table>
          </div>
        </div>
      )}

      {/* ABNORMALITIES LOG TAB */}
      {activeTab === 'abnormalities' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
          <div className="glass rounded-[40px] overflow-hidden">
             <table className="w-full text-left text-xs">
                <thead className="bg-zinc-900/50 text-zinc-500 uppercase text-[10px] font-black tracking-widest">
                  <tr>
                    <th className="p-6">Severity / Type</th>
                    <th className="p-6">Abnormality Description</th>
                    <th className="p-6">Zone</th>
                    <th className="p-6">RCA Status</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {abnormalities.map(ab => {
                    const rca = getRCAForAbnormality(ab.id);
                    return (
                      <tr key={ab.id} className={`hover:bg-white/5 transition-colors ${ab.resolved ? 'opacity-40' : ''}`}>
                        <td className="p-6">
                           <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${
                                ab.escalation === 'L3' ? 'bg-rose-600 text-white' : 
                                ab.escalation === 'L2' ? 'bg-amber-500 text-black' : 
                                'bg-zinc-800 text-zinc-400'
                              }`}>
                                {ab.escalation}
                              </div>
                              <div>
                                <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{ab.type}</p>
                                <p className="text-[8px] text-zinc-600 font-bold uppercase mono">{new Date(ab.timestamp).toLocaleString()}</p>
                              </div>
                           </div>
                        </td>
                        <td className="p-6 font-bold text-zinc-200 uppercase tracking-tight max-w-md">{ab.description}</td>
                        <td className="p-6 font-black text-zinc-500 uppercase">{ab.zone}</td>
                        <td className="p-6">
                           {rca ? (
                             <div className="flex items-center gap-2">
                               <div className={`w-2 h-2 rounded-full ${rca.status === 'Confirmed' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></div>
                               <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{rca.status} ({rca.method})</span>
                             </div>
                           ) : (
                             <span className="text-[10px] font-bold text-zinc-700 uppercase italic">Analysis Pending</span>
                           )}
                        </td>
                        <td className="p-6 text-right">
                           <div className="flex justify-end gap-2">
                              {!ab.resolved && (
                                <button 
                                  onClick={() => startRCA(ab)}
                                  className="px-4 py-2 bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                                >
                                  {rca ? 'Edit RCA' : 'Start RCA'}
                                </button>
                              )}
                              <button 
                                onClick={() => toggleAbnormalityResolved(ab.id)}
                                className={`p-2 rounded-xl transition-all ${ab.resolved ? 'bg-emerald-600/20 text-emerald-500' : 'bg-white/5 text-zinc-500 hover:text-zinc-200'}`}
                              >
                                <CheckCircle size={18} />
                              </button>
                           </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
             </table>
          </div>
        </div>
      )}

      {/* RCA ANALYSIS TAB */}
      {activeTab === 'rca' && renderRCAEditor()}

      {/* ACTIONS TAB */}
      {activeTab === 'actions' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
           <div className="flex justify-between items-center px-4">
              <div className="flex gap-4 items-center">
                 <div className="relative w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                    <input placeholder="Search corrective actions..." className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-xs outline-none focus:ring-1 focus:ring-blue-500/50" />
                 </div>
                 <span className="text-[10px] font-black text-zinc-600 uppercase">Showing {actions.length} global actions</span>
              </div>
              <button className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-900/20 transition-all flex items-center gap-2">
                 <Plus size={16} /> New Action
              </button>
           </div>

           <div className="glass rounded-[40px] overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-900/50 text-zinc-500 uppercase text-[10px] font-black tracking-widest">
                  <tr>
                    <th className="p-6">Priority</th>
                    <th className="p-6">Action Title</th>
                    <th className="p-6">Owner / Dept</th>
                    <th className="p-6 text-center">Due Date</th>
                    <th className="p-6 text-center">Status</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {actions.map(action => (
                    <tr key={action.id} className="hover:bg-white/5 transition-colors group">
                      <td className="p-6">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${
                          action.priority === 'L3' ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20' : 
                          action.priority === 'L2' ? 'bg-amber-500 text-black shadow-lg shadow-amber-900/20' : 
                          'bg-zinc-800 text-zinc-500'
                        }`}>
                          {action.priority}
                        </span>
                      </td>
                      <td className="p-6 font-bold text-zinc-200 uppercase tracking-tight max-w-sm">{action.title}</td>
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-black text-blue-500">
                             {action.owner[0]}
                           </div>
                           <div>
                             <p className="font-bold text-zinc-300">{action.owner}</p>
                             <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{action.department}</p>
                           </div>
                        </div>
                      </td>
                      <td className="p-6 text-center">
                        <div className="flex flex-col items-center">
                           <span className="font-black mono text-zinc-400">{action.dueDate}</span>
                           <span className="text-[8px] font-black text-zinc-600 uppercase mt-1">SLA Target</span>
                        </div>
                      </td>
                      <td className="p-6 text-center">
                         <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                           action.status === 'Closed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                           action.status === 'In Progress' ? 'bg-blue-600/10 text-blue-500 border-blue-600/20' : 
                           action.status === 'Overdue' ? 'bg-rose-600 text-white border-rose-600' :
                           'bg-zinc-900 text-zinc-500 border-white/5'
                         }`}>
                           {action.status}
                         </span>
                      </td>
                      <td className="p-6 text-right">
                         <button className="p-2 opacity-0 group-hover:opacity-100 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-500 transition-all"><ChevronRight size={16}/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
           </div>
        </div>
      )}
    </div>
  );
};
