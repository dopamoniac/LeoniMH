
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle, 
  ArrowUpRight, 
  ArrowDownRight,
  Users,
  Activity,
  Zap,
  ShieldCheck,
  AlertTriangle,
  Clock,
  ArrowRight,
  Shield,
  Briefcase,
  ChevronRight,
  Check,
  Monitor,
  Maximize2
} from 'lucide-react';
import { ComputedKPI, Action, Abnormality, Status } from '../types';
import { Lang, useTranslate } from '../utils/translations';

interface WarRoomProps {
  kpis: ComputedKPI[];
  actions: Action[];
  abnormalities: Abnormality[];
  onSetView: (view: string) => void;
  lang: Lang;
}

export const WarRoom: React.FC<WarRoomProps> = ({ kpis, actions, abnormalities, onSetView, lang }) => {
  const t = useTranslate(lang);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMeetingMode, setIsMeetingMode] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const latest = useMemo(() => kpis[kpis.length - 1] || { efficiency: 0, scrapRate: 0, absenteeismRate: 0, status: 'G' } as ComputedKPI, [kpis]);
  const prev = useMemo(() => kpis[kpis.length - 2] || latest, [kpis, latest]);

  const sqdcm = useMemo(() => [
    { code: 'S', label: t('sqdcm-s'), val: 142, unit: 'd', icon: ShieldCheck, target: 365, higher: true, prev: 141, statusText: t('healthy'), status: 'G' as Status },
    { code: 'Q', label: t('sqdcm-q'), val: latest.scrapRate, unit: '%', icon: ShieldAlert, target: 0.8, higher: false, prev: prev.scrapRate, statusText: latest.scrapRate > 1.5 ? t('critical') : t('healthy'), status: latest.status },
    // Fix: Removed reference to non-existent property 'target' on ComputedKPI type
    { code: 'D', label: t('sqdcm-d'), val: 98.4, unit: '%', icon: Zap, target: 100, higher: true, prev: 97.2, statusText: t('at-risk'), status: 'O' as Status },
    { code: 'C', label: t('sqdcm-c'), val: latest.efficiency, unit: '%', icon: Activity, target: 92, higher: true, prev: prev.efficiency, statusText: latest.efficiency < 88 ? t('critical') : t('healthy'), status: latest.status },
    { code: 'M', label: t('sqdcm-m'), val: latest.absenteeismRate, unit: '%', icon: Users, target: 3.0, higher: false, prev: prev.absenteeismRate, statusText: t('healthy'), status: 'G' as Status },
  ], [latest, prev, t]);

  const mainProblems = useMemo(() => {
    return abnormalities
      .filter(a => !a.resolved)
      .sort((a, b) => b.escalation.localeCompare(a.escalation))
      .slice(0, 3);
  }, [abnormalities]);

  const manpowerGaps = useMemo(() => [
    { line: 'L_MH_05', gap: 10, impact: 'High risk on Volume Plan' },
    { line: 'L_MH_08', gap: 2, impact: 'Shift balance required' },
  ].filter(m => m.gap > 0), []);

  const getElapsedTime = (timestamp: string) => {
    const diff = Math.floor((currentTime.getTime() - new Date(timestamp).getTime()) / (1000 * 60));
    if (diff < 0) return "0m";
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div className={`flex flex-col gap-8 animate-in fade-in duration-500 relative ${isMeetingMode ? 'pb-20' : ''}`}>
      
      {/* HEADER: EXECUTIVE CONTEXT */}
      <div className="flex justify-between items-center px-2 shrink-0">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tighter">{t('war-room-title')}</h1>
          <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest">{t('war-room-subtitle')}</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xl font-black text-white mono">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">S1 • {currentTime.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
          </div>
          <button 
            onClick={() => setIsMeetingMode(!isMeetingMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${isMeetingMode ? 'bg-blue-600 text-white shadow-lg' : 'bg-zinc-900 border border-white/5 text-zinc-400 hover:text-white'}`}
          >
            {isMeetingMode ? <Maximize2 size={14} /> : <Monitor size={14} />} 
            {isMeetingMode ? 'Exit Full Screen' : 'Meeting Mode'}
          </button>
        </div>
      </div>

      {/* ZONE 1: TODAY OVERVIEW (SQDCM CARDS) */}
      <div className="grid grid-cols-5 gap-4 shrink-0">
        {sqdcm.map((item) => {
          const delta = Number(item.val) - Number(item.prev);
          const isGoodDelta = item.higher ? delta >= 0 : delta <= 0;
          return (
            <div 
              key={item.code} 
              onClick={() => onSetView('kpi-studio')}
              className={`glass p-6 rounded-[32px] border-t-4 cursor-pointer hover:scale-[1.02] transition-all group ${
              item.status === 'G' ? 'border-emerald-500 bg-emerald-500/5' : 
              item.status === 'O' ? 'border-amber-500 bg-amber-500/5' : 
              'border-rose-500 bg-rose-500/5'
            }`}>
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-white/5 rounded-xl text-zinc-400 group-hover:text-white transition-colors">
                  <item.icon size={20} />
                </div>
                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                  item.status === 'G' ? 'bg-emerald-500/20 text-emerald-500' : 
                  item.status === 'O' ? 'bg-amber-500/20 text-amber-500' : 
                  'bg-rose-500/20 text-rose-500'
                }`}>
                  {item.statusText}
                </span>
              </div>
              
              <div className="mb-4">
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">{item.label}</p>
                <h2 className="text-4xl font-black text-white mono tracking-tighter">
                  {typeof item.val === 'number' ? item.val.toFixed(item.unit === '%' ? 1 : 0) : item.val}
                  <span className="text-lg text-zinc-600 ml-0.5">{item.unit}</span>
                </h2>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-white/5">
                <div className="text-[9px] font-bold text-zinc-500 uppercase">
                  {t('target')}: <span className="text-zinc-300">{item.target}{item.unit}</span>
                </div>
                <div className={`flex items-center gap-1 text-[11px] font-black ${isGoodDelta ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {delta >= 0 ? '+' : ''}{delta.toFixed(1)}
                  {delta >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-12 gap-8 pb-10">
        
        {/* ZONE 2: TODAY MAIN PROBLEMS (PRIMARY FOCUS) */}
        <div className="col-span-8 flex flex-col gap-4">
          <div className="flex justify-between items-center px-2 shrink-0">
            <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
              <AlertTriangle size={24} className="text-rose-500" /> {t('today-problems')}
            </h2>
            <button onClick={() => onSetView('abnormality')} className="text-xs font-bold text-zinc-500 hover:text-white uppercase tracking-widest flex items-center gap-2 transition-colors">
              {t('management-log')} <ChevronRight size={16} className={lang === 'ar' ? 'rotate-180' : ''} />
            </button>
          </div>

          <div className="space-y-4">
            {mainProblems.length > 0 ? mainProblems.map((problem) => (
              <div key={problem.id} className="glass p-8 rounded-[40px] border border-white/5 hover:border-white/10 transition-all flex gap-8 group">
                <div className={`w-20 shrink-0 flex flex-col items-center justify-center ${lang === 'ar' ? 'border-l' : 'border-r'} border-white/5 ${lang === 'ar' ? 'pl-8' : 'pr-8'}`}>
                  <span className="text-[10px] font-black text-zinc-600 uppercase mb-2">{t('severity')}</span>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg ${
                    problem.escalation === 'L3' ? 'bg-rose-600 text-white' : 
                    problem.escalation === 'L2' ? 'bg-amber-500 text-black' : 
                    'bg-zinc-800 text-zinc-400'
                  }`}>
                    {problem.escalation}
                  </div>
                </div>

                <div className="flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs font-black text-blue-500 uppercase tracking-widest">{problem.zone}</span>
                        <div className="w-1.5 h-1.5 bg-zinc-700 rounded-full"></div>
                        <span className={`text-[10px] font-black uppercase ${
                          problem.type === 'Quality' ? 'text-amber-500' : 
                          problem.type === 'Delivery' ? 'text-blue-400' : 'text-rose-500'
                        }`}>{problem.type} IMPACT</span>
                      </div>
                      <h3 className="text-xl font-black text-white uppercase tracking-tight leading-tight group-hover:text-blue-400 transition-colors">{problem.description}</h3>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-zinc-600 uppercase mb-1">{t('elapsed')}</p>
                       <p className="text-lg font-black text-zinc-300 mono flex items-center justify-end gap-2">
                         <Clock size={16} className="text-zinc-500" />
                         {getElapsedTime(problem.timestamp)}
                       </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t('status-containing')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check size={14} className="text-zinc-600" />
                        <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">{t('rca-validated')}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => onSetView('abnormality')}
                      className="flex items-center gap-2 px-5 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase text-zinc-400 hover:text-white transition-all border border-white/5"
                    >
                      {t('open-analysis')} <ArrowRight size={12} className={lang === 'ar' ? 'rotate-180' : ''} />
                    </button>
                  </div>
                </div>
              </div>
            )) : (
              <div className="p-20 flex flex-col items-center justify-center text-zinc-700 opacity-40 italic border-2 border-dashed border-white/5 rounded-[40px]">
                <ShieldCheck size={64} className="mb-4" />
                <p className="text-lg font-black uppercase tracking-widest">No Critical Abnormalities Reported</p>
              </div>
            )}
          </div>
        </div>

        {/* ZONE 3: ACTIONS & DECISIONS (RIGHT COLUMN) */}
        <div className="col-span-4 flex flex-col gap-6">
          
          {/* DECISIONS REQUIRED TODAY */}
          <div className="glass p-8 rounded-[40px] border border-white/5 flex flex-col shadow-xl">
            <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-6 flex items-center justify-between">
              {t('decisions-req')}
              <Briefcase size={16} className="text-blue-500" />
            </h3>
            <div className="space-y-5">
              {actions.slice(0, 4).map(action => (
                <div 
                  key={action.id} 
                  onClick={() => onSetView('abnormality')}
                  className={`group cursor-pointer ${lang === 'ar' ? 'border-r-2 pr-4' : 'border-l-2 pl-4'} border-transparent hover:border-blue-500 transition-all`}
                >
                  <p className="text-[9px] font-black text-zinc-600 uppercase mb-1 flex justify-between">
                    <span>{action.dueDate}</span>
                    <span className={action.priority === 'L3' ? 'text-rose-500' : 'text-zinc-600'}>{action.priority}</span>
                  </p>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase leading-snug group-hover:text-white transition-colors">
                    {action.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="w-5 h-5 rounded bg-blue-600/20 text-blue-500 flex items-center justify-center text-[8px] font-black uppercase">
                      {action.owner[0]}
                    </div>
                    <span className="text-[10px] font-bold text-zinc-500">{action.owner}</span>
                  </div>
                </div>
              ))}
              {actions.length === 0 && (
                <p className="text-center py-4 text-xs italic text-zinc-600">No actions pending validation</p>
              )}
            </div>
            <button className="mt-8 w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-900/20 transition-all flex items-center justify-center gap-2">
              <CheckCircle2 size={16} /> {t('validate-action')}
            </button>
          </div>

          {/* MANPOWER / RESOURCE GAP (CONDITIONAL) */}
          {manpowerGaps.length > 0 && (
            <div className="bg-rose-500/5 border border-rose-500/10 rounded-[40px] p-8">
              <h3 className="text-xs font-black text-rose-500 uppercase tracking-[0.2em] mb-6 flex items-center justify-between">
                {t('manpower-gap')}
                <Users size={16} />
              </h3>
              <div className="space-y-4">
                {manpowerGaps.map(m => (
                  <div key={m.line} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-black text-white">{m.line}</span>
                      <span className="text-lg font-black text-rose-500 mono">-{m.gap} HC</span>
                    </div>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">{m.impact}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-rose-500/10">
                <p className="text-[10px] font-black text-rose-500 uppercase italic">Escalation to HR BP Required</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
