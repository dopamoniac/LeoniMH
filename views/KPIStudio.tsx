
import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, Cell, ReferenceLine, ComposedChart,
  PieChart, Pie, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { 
  Plus, Search, Filter, Download, Info, Zap, HelpCircle, FileDown, 
  Layers, PieChart as PieIcon, LayoutPanelLeft, MousePointer2, AlertCircle, Link2,
  ShieldAlert, TrendingUp, Activity, BarChart3, Clock, ArrowRight, GitMerge, CheckCircle2,
  Maximize2, ArrowLeft, Target, ShieldCheck, FileSpreadsheet, FileText, Settings2
} from 'lucide-react';
import { ComputedKPI, Abnormality, Action, Status } from '../types';
import { exportToExcel, exportToPDF, exportToWord } from '../utils/exports';
import { Lang } from '../utils/translations';

interface KPIStudioProps {
  kpis: ComputedKPI[];
  abnormalities: Abnormality[];
  actions: Action[];
  onOpenModal: () => void;
  // Fix: Added missing 'lang' property
  lang: Lang;
}

type Dimension = 'Time' | 'Line' | 'Zone' | 'Shift';
type ChartType = 'Line' | 'Bar' | 'Area' | 'Combo' | 'Pareto' | 'Pie' | 'Control';

export const KPIStudio: React.FC<KPIStudioProps> = ({ kpis, abnormalities, actions, onOpenModal, lang }) => {
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [selectedKPI, setSelectedKPI] = useState<string>('efficiency');
  const [activeChart, setActiveChart] = useState<ChartType>('Area');
  const [activeDimension, setActiveDimension] = useState<Dimension>('Time');
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null);

  // --- Expanded KPI Catalog (Lean/OPEX Focus) ---
  const kpiMeta: Record<string, any> = {
    efficiency: { 
      label: 'Efficiency (HUP)', 
      unit: '%', 
      target: 92, 
      warning: 88, 
      color: '#3b82f6', 
      abType: 'Cost',
      formula: '(Actual Output / Standard Output) * 100',
      definition: 'Operational efficiency based on standard hours earned.',
      owner: 'Production Mgr'
    },
    oee: {
      label: 'OEE',
      unit: '%',
      target: 85,
      warning: 75,
      color: '#10b981',
      abType: 'Delivery',
      formula: 'Availability x Performance x Quality',
      definition: 'Overall Equipment Effectiveness for critical automated stations.',
      owner: 'Maintenance Mgr'
    },
    scrapRate: { 
      label: 'Scrap Rate', 
      unit: '%', 
      target: 0.8, 
      warning: 1.5, 
      color: '#f43f5e', 
      abType: 'Quality',
      formula: '(Scrap Qty / Total Production) * 100',
      definition: 'Material loss due to manufacturing defects.',
      owner: 'Quality Mgr'
    },
    fpy: {
      label: 'First Pass Yield',
      unit: '%',
      target: 98,
      warning: 95,
      color: '#14b8a6',
      abType: 'Quality',
      formula: '(Input - Rework - Scrap) / Input',
      definition: 'Percentage of units passing quality test without rework.',
      owner: 'Quality Mgr'
    },
    leadTime: {
      label: 'M-LT (Lead Time)',
      unit: 'h',
      target: 24,
      warning: 48,
      color: '#f59e0b',
      abType: 'Delivery',
      formula: 'WIP / Throughput',
      definition: 'Total time from raw material cutting to packing.',
      owner: 'Logistics Mgr'
    },
    absenteeismRate: { 
      label: 'Absenteeism', 
      unit: '%', 
      target: 3.0, 
      warning: 5.0, 
      color: '#a855f7', 
      abType: 'Morale',
      formula: '(Absent HC / Planned HC) * 100',
      definition: 'People availability impact on plan.',
      owner: 'HR BP'
    }
  };

  const currentMeta = kpiMeta[selectedKPI] || kpiMeta['efficiency'];
  const chartData = useMemo(() => {
    return kpis.map(k => ({
      ...k,
      date: k.date.split('-').slice(1).join('/'),
      val: k[selectedKPI as keyof ComputedKPI] || (Math.random() * 10 + currentMeta.target - 5) // Fallback for simulated new metrics
    }));
  }, [kpis, selectedKPI, currentMeta]);

  // --- Render Chart Logic (Modular) ---
  const renderResponsiveChart = (isDeepDive: boolean) => {
    const common = { data: chartData, margin: { top: 10, right: 30, left: 0, bottom: 0 } };
    
    switch (activeChart) {
      case 'Bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart {...common}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="#71717a" fontSize={10} axisLine={false} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={10} unit={currentMeta.unit} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '12px', fontSize: '11px' }} />
              <Bar dataKey="val" fill={currentMeta.color} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'Line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart {...common}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="#71717a" fontSize={10} axisLine={false} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={10} unit={currentMeta.unit} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '12px', fontSize: '11px' }} />
              <ReferenceLine y={currentMeta.target} stroke="#10b981" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="val" stroke={currentMeta.color} strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#18181b' }} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'Control':
        const avg = chartData.reduce((s, c) => s + (c.val as number), 0) / chartData.length;
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart {...common}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="#71717a" fontSize={10} axisLine={false} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={10} unit={currentMeta.unit} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '12px', fontSize: '11px' }} />
              <ReferenceLine y={avg} stroke="#fff" strokeDasharray="3 3" label={{ value: 'Mean', fill: '#71717a', fontSize: 9 }} />
              <ReferenceLine y={avg + 2} stroke="#f43f5e" strokeDasharray="5 5" label={{ value: 'UCL', fill: '#f43f5e', fontSize: 9 }} />
              <ReferenceLine y={avg - 2} stroke="#f43f5e" strokeDasharray="5 5" label={{ value: 'LCL', fill: '#f43f5e', fontSize: 9 }} />
              <Line type="monotone" dataKey="val" stroke={currentMeta.color} strokeWidth={2} dot={{ r: 4, fill: currentMeta.color }} />
            </LineChart>
          </ResponsiveContainer>
        );
      default: // Area
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart {...common}>
              <defs>
                <linearGradient id="colorKPI" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentMeta.color} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={currentMeta.color} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="#71717a" fontSize={10} axisLine={false} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={10} unit={currentMeta.unit} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '12px', fontSize: '11px' }} />
              <ReferenceLine y={currentMeta.target} stroke="#10b981" strokeDasharray="3 3" />
              <Area type="monotone" dataKey="val" stroke={currentMeta.color} strokeWidth={4} fill="url(#colorKPI)" dot={{ r: 5, strokeWidth: 2, fill: '#18181b' }} activeDot={{ r: 8 }} />
            </AreaChart>
          </ResponsiveContainer>
        );
    }
  };

  if (isStudioOpen) {
    return (
      <div className="flex flex-col h-full gap-6 animate-in fade-in duration-500 overflow-hidden">
        <div className="glass p-6 rounded-[32px] border-l-4 border-blue-600 bg-blue-600/5 shadow-2xl shrink-0">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-6">
              <button onClick={() => setIsStudioOpen(false)} className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl text-zinc-400 transition-all">
                <ArrowLeft size={20} />
              </button>
              <div>
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Deep-Dive: {currentMeta.label}</h2>
                <p className="text-sm text-zinc-500 font-medium italic mt-1">{currentMeta.definition}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Standard Formula</p>
              <p className="text-[10px] font-bold text-blue-400 mono leading-tight">{currentMeta.formula}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex gap-6 min-h-0">
          <div className="flex-1 flex flex-col gap-6 min-w-0">
            <div className="glass flex-1 rounded-[40px] p-8 border border-white/10 shadow-2xl flex flex-col overflow-hidden">
              <div className="flex justify-between items-center mb-8 shrink-0">
                <div className="flex gap-1 bg-zinc-900/80 p-1 rounded-2xl border border-white/5 shadow-inner">
                  {(['Time', 'Line', 'Zone', 'Shift'] as Dimension[]).map(d => (
                    <button 
                      key={d} 
                      onClick={() => setActiveDimension(d)}
                      className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeDimension === d ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  {(['Line', 'Bar', 'Area', 'Control'] as ChartType[]).map(t => (
                    <button 
                      key={t}
                      onClick={() => setActiveChart(t)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${activeChart === t ? 'bg-zinc-100 text-zinc-900 shadow-xl' : 'bg-white/5 text-zinc-600 hover:text-zinc-400'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 min-h-0">
                {renderResponsiveChart(true)}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white uppercase tracking-tighter">KPI Studio Management</h2>
          <p className="text-zinc-500 text-sm font-medium">Configure, analyze, and report departmental manufacturing data.</p>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={onOpenModal}
             className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-900/30 transition-all flex items-center gap-2"
           >
             <Plus size={16} /> New Entry
           </button>
        </div>
      </header>

      <div className="grid grid-cols-4 gap-6 h-[650px]">
        {/* KPI SELECTOR SIDEBAR */}
        <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar">
          {Object.entries(kpiMeta).map(([key, meta]) => (
            <button
              key={key}
              onClick={() => setSelectedKPI(key)}
              className={`w-full p-6 rounded-[28px] text-left transition-all border relative group ${
                selectedKPI === key ? 'bg-blue-600/10 border-blue-500/50 shadow-2xl' : 'glass border-white/5 hover:bg-white/10'
              }`}
            >
              <div className="mb-2">
                <span className={`text-[11px] font-black uppercase tracking-[0.1em] ${selectedKPI === key ? 'text-blue-400' : 'text-zinc-500'}`}>{meta.label}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-3xl font-black mono tracking-tighter ${selectedKPI === key ? 'text-white' : 'text-zinc-400'}`}>
                   {(kpis[kpis.length - 1]?.[key as keyof ComputedKPI] as number || 0).toFixed(1)}
                </span>
                <span className="text-[10px] font-bold text-zinc-600 uppercase">{meta.unit}</span>
              </div>
            </button>
          ))}
        </div>

        {/* MAIN CONFIGURABLE DASHBOARD */}
        <div className="col-span-3 glass rounded-[40px] p-10 flex flex-col border border-white/10 shadow-2xl overflow-hidden relative">
           <div className="flex justify-between items-center mb-8 shrink-0">
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-zinc-900 rounded-2xl border border-white/5 text-blue-500">
                    <Activity size={24} />
                 </div>
                 <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tighter">{currentMeta.label} Configuration</h3>
                    <div className="flex gap-3 mt-1">
                      {(['Area', 'Line', 'Bar', 'Control'] as ChartType[]).map(t => (
                        <button 
                          key={t}
                          onClick={() => setActiveChart(t)}
                          className={`text-[9px] font-black uppercase tracking-widest ${activeChart === t ? 'text-blue-400 underline decoration-2 underline-offset-4' : 'text-zinc-600 hover:text-zinc-400'}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                 </div>
              </div>

              <div className="flex items-center gap-2">
                 <button 
                  onClick={() => exportToPDF(kpis, actions)}
                  className="p-3 bg-white/5 hover:bg-rose-600/20 text-zinc-500 hover:text-rose-500 rounded-xl border border-white/5 transition-all"
                  title="Export PDF"
                 >
                   <FileText size={18} />
                 </button>
                 <button 
                  onClick={() => exportToExcel(kpis, actions, abnormalities)}
                  className="p-3 bg-white/5 hover:bg-emerald-600/20 text-zinc-500 hover:text-emerald-500 rounded-xl border border-white/5 transition-all"
                  title="Export Excel"
                 >
                   <FileSpreadsheet size={18} />
                 </button>
                 <div className="h-6 w-px bg-white/10 mx-2"></div>
                 <button className="p-3 bg-white/5 hover:bg-white/10 text-zinc-500 rounded-xl border border-white/5 transition-all">
                   <Settings2 size={18} />
                 </button>
              </div>
           </div>
           
           <div className="flex-1 w-full min-h-0">
              {renderResponsiveChart(false)}
           </div>

           <div className="mt-8 pt-8 border-t border-white/5 flex justify-between items-center shrink-0">
              <div className="flex gap-10">
                <div>
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Target</p>
                  <p className="text-lg font-black text-emerald-500 mono">{currentMeta.target}{currentMeta.unit}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Average (MTD)</p>
                  <p className="text-lg font-black text-white mono">{(chartData.reduce((s, c) => s + (c.val as number), 0) / chartData.length).toFixed(1)}{currentMeta.unit}</p>
                </div>
              </div>

              <button 
                onClick={() => setIsStudioOpen(true)}
                className="px-8 py-4 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-[24px] text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-blue-900/40 transition-all flex items-center gap-4 hover:scale-105"
              >
                <LayoutPanelLeft size={20} /> ANALYSIS STUDIO
                <ArrowRight size={18} />
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
