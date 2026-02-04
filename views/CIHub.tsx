
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Lightbulb, 
  Plus, 
  Search, 
  Filter, 
  ChevronRight, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  Target, 
  Award, 
  ShieldCheck, 
  Zap, 
  DollarSign, 
  FileText, 
  Image as ImageIcon,
  Check,
  X,
  History,
  GitBranch,
  ArrowRight,
  User,
  LayoutGrid,
  List,
  Eye
} from 'lucide-react';
import { Lang } from '../utils/translations';

// --- Internal Types for Kaizen Governance ---
type KaizenStatus = 'Proposed' | 'In Progress' | 'Implemented' | 'Standardized';
type KaizenTrigger = 'Abnormality' | 'KPI' | 'Suggestion';
type Effectiveness = 'High' | 'Medium' | 'Low' | 'Pending';

interface KaizenRecord {
  id: string;
  title: string;
  status: KaizenStatus;
  trigger: KaizenTrigger;
  triggerId?: string;
  line: string;
  owner: string;
  linkedKPI: string;
  problemStatement: string;
  implementationDate: string;
  effectiveness: Effectiveness;
  // Visuals
  beforeImage: string;
  afterImage: string;
  beforeNotes: string[];
  afterNotes: string[];
  // Change details
  changeDescription: string;
  rootCauseAddressed: string;
  // Impact
  gainTime: number; // min/day
  gainScrap: number; // %
  gainEuro: number; // annualized
  // Sustainment (Governance)
  sustainment: {
    sopUpdated: boolean;
    visualStandard: boolean;
    teamTrained: boolean;
    auditPlannedDate: string;
    confirmedByOpex: boolean;
  };
}

// Fix: Added Lang to CIHub component props
interface CIHubProps {
  lang: Lang;
}

// --- Mock Initial Data ---
const MOCK_KAIZENS: KaizenRecord[] = [
  {
    id: 'K-2024-001',
    title: 'Crimping Station Ergonomic Jig',
    status: 'Standardized',
    trigger: 'Abnormality',
    triggerId: 'AB-992',
    line: 'L_MH_01',
    owner: 'Amine B.',
    linkedKPI: 'Efficiency',
    problemStatement: 'High handling time on terminal positioning causing 12% loss in cycle time.',
    implementationDate: '2024-05-10',
    effectiveness: 'High',
    beforeImage: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=600',
    afterImage: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=600',
    beforeNotes: ['Manual alignment required', 'High variability in crimp height', 'Operator fatigue'],
    afterNotes: ['Magnetic positioning jig installed', 'Fixed cycle time achieved', 'Zero handling effort'],
    changeDescription: 'Designed and 3D printed a magnetic alignment jig to fix terminal orientation.',
    rootCauseAddressed: 'Lack of mechanical centering device.',
    gainTime: 45,
    gainScrap: 0.2,
    gainEuro: 4500,
    sustainment: {
      sopUpdated: true,
      visualStandard: true,
      teamTrained: true,
      auditPlannedDate: '2024-06-15',
      confirmedByOpex: true
    }
  },
  {
    id: 'K-2024-002',
    title: 'Color Coding for Wire Buckets',
    status: 'In Progress',
    trigger: 'KPI',
    line: 'L_MH_05',
    owner: 'Salma K.',
    linkedKPI: 'Downtime',
    problemStatement: 'Material feeding errors causing frequent line stops for component replacement.',
    implementationDate: '2024-05-22',
    effectiveness: 'Pending',
    beforeImage: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600',
    afterImage: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&q=80&w=600',
    beforeNotes: ['Unlabeled containers', 'Similar wire diameters', 'Mixed lots'],
    afterNotes: ['Visual color management', 'Poka-Yoke labels', 'Clear FIFO flow'],
    changeDescription: 'Implemented a 5S visual management system for raw wire storage.',
    rootCauseAddressed: 'Missing visual standards for material identification.',
    gainTime: 20,
    gainScrap: 0.1,
    gainEuro: 1200,
    sustainment: {
      sopUpdated: false,
      visualStandard: true,
      teamTrained: false,
      auditPlannedDate: '2024-05-30',
      confirmedByOpex: false
    }
  }
];

export const CIHub: React.FC<CIHubProps> = ({ lang }) => {
  const [view, setView] = useState<'list' | 'detail' | 'poster'>('list');
  const [kaizens, setKaizens] = useState<KaizenRecord[]>(MOCK_KAIZENS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  const selectedKaizen = kaizens.find(k => k.id === selectedId) || kaizens[0];

  const filteredKaizens = kaizens.filter(k => 
    (filterStatus === 'All' || k.status === filterStatus) &&
    (k.title.toLowerCase().includes(searchTerm.toLowerCase()) || k.owner.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const stats = {
    total: kaizens.length,
    standardized: kaizens.filter(k => k.status === 'Standardized').length,
    ytdGains: kaizens.reduce((sum, k) => sum + k.gainEuro, 0)
  };

  const getStatusColor = (status: KaizenStatus) => {
    switch (status) {
      case 'Standardized': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'Implemented': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'In Progress': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      default: return 'text-zinc-500 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  // --- Views ---

  const renderListView = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-3 gap-4">
        <div className="glass p-5 rounded-3xl border-l-4 border-blue-600">
          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Active Kaizen Pipeline</p>
          <p className="text-3xl font-black text-white mono">{stats.total}</p>
        </div>
        <div className="glass p-5 rounded-3xl border-l-4 border-emerald-500">
          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Standardized (Sustained)</p>
          <p className="text-3xl font-black text-emerald-500 mono">{stats.standardized}</p>
        </div>
        <div className="glass p-5 rounded-3xl border-l-4 border-amber-500">
          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Annualized Gains YTD</p>
          <p className="text-3xl font-black text-amber-500 mono">€{stats.ytdGains.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
          <input 
            type="text" 
            placeholder="Search by title or owner..." 
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-zinc-400 focus:outline-none"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Standardized">Standardized</option>
          <option value="Implemented">Implemented</option>
          <option value="In Progress">In Progress</option>
          <option value="Proposed">Proposed</option>
        </select>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-blue-900/20">
          <Plus size={14} className="inline mr-1" /> Log Suggestion
        </button>
      </div>

      <div className="glass rounded-[40px] overflow-hidden border border-white/5 shadow-2xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-900/50 text-zinc-500 uppercase text-[10px] font-black tracking-widest">
            <tr>
              <th className="p-6">ID / Kaizen Title</th>
              <th className="p-6 text-center">Status</th>
              <th className="p-6">Trigger Source</th>
              <th className="p-6">Line / Area</th>
              <th className="p-6 text-center">Linked KPI</th>
              <th className="p-6 text-right">Effectiveness</th>
              <th className="p-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredKaizens.map(k => (
              <tr key={k.id} className="hover:bg-white/5 transition-all group">
                <td className="p-6">
                  <div>
                    <p className="text-[10px] font-black text-blue-500 uppercase mono">{k.id}</p>
                    <p className="text-sm font-bold text-zinc-200 uppercase tracking-tighter group-hover:text-white transition-colors">{k.title}</p>
                  </div>
                </td>
                <td className="p-6 text-center">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black border uppercase tracking-widest ${getStatusColor(k.status)}`}>
                    {k.status}
                  </span>
                </td>
                <td className="p-6">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <History size={12} className="text-zinc-600" />
                    <span className="font-bold uppercase text-[10px]">{k.trigger} {k.triggerId && `(${k.triggerId})`}</span>
                  </div>
                </td>
                <td className="p-6 font-black text-zinc-400 uppercase tracking-tighter">{k.line}</td>
                <td className="p-6 text-center">
                  <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest underline underline-offset-4 decoration-blue-500/30">{k.linkedKPI}</span>
                </td>
                <td className="p-6 text-right">
                   <span className={`font-black text-[10px] uppercase ${k.effectiveness === 'High' ? 'text-emerald-500' : k.effectiveness === 'Medium' ? 'text-amber-500' : 'text-zinc-600'}`}>
                     {k.effectiveness}
                   </span>
                </td>
                <td className="p-6 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => { setSelectedId(k.id); setView('poster'); }}
                      className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-500 hover:text-white transition-all"
                      title="View Poster"
                    >
                      <Eye size={16} />
                    </button>
                    <button 
                      onClick={() => { setSelectedId(k.id); setView('detail'); }}
                      className="p-2 bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white rounded-lg transition-all"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderDetailView = () => (
    <div className="grid grid-cols-4 gap-6 animate-in slide-in-from-right-4 duration-300">
      <div className="col-span-3 space-y-6">
        {/* A) CONTEXT PANEL */}
        <div className="glass p-8 rounded-[40px] border-l-4 border-blue-600 bg-blue-600/5 shadow-xl">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 bg-blue-600 text-white rounded text-[10px] font-black uppercase tracking-widest">{selectedKaizen.id}</span>
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">{selectedKaizen.title}</h3>
              </div>
              <p className="text-zinc-400 font-medium italic text-sm mt-2">Problem Statement: {selectedKaizen.problemStatement}</p>
            </div>
            <div className="text-right flex flex-col items-end gap-2">
               <span className={`px-4 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg ${getStatusColor(selectedKaizen.status)}`}>
                 {selectedKaizen.status}
               </span>
               <div className="flex items-center gap-4 text-[10px] font-bold text-zinc-500 mt-2 uppercase">
                 <span>Area: <span className="text-white">{selectedKaizen.line}</span></span>
                 <span>Owner: <span className="text-white">{selectedKaizen.owner}</span></span>
               </div>
            </div>
          </div>
        </div>

        {/* B) BEFORE / AFTER (SECONDARY) */}
        <div className="grid grid-cols-2 gap-6">
          <div className="glass p-6 rounded-[32px] border border-rose-500/20 bg-rose-500/5">
             <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-4 flex items-center gap-2">
               <AlertTriangle size={14} /> Avant / Situation Initiale
             </h4>
             <div className="aspect-video bg-black/40 rounded-2xl overflow-hidden mb-4 border border-white/5 relative group">
               <img src={selectedKaizen.beforeImage} className="w-full h-full object-cover grayscale opacity-60 group-hover:opacity-100 transition-all" />
               <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 text-white text-[10px] font-black uppercase">
                 <ImageIcon size={20} className="mr-2" /> View Full
               </div>
             </div>
             <ul className="space-y-2">
                {selectedKaizen.beforeNotes.map((note, i) => (
                  <li key={i} className="flex gap-2 text-xs text-zinc-400 items-start">
                    <span className="text-rose-500 font-bold">•</span> {note}
                  </li>
                ))}
             </ul>
          </div>

          <div className="glass p-6 rounded-[32px] border border-emerald-500/20 bg-emerald-500/5">
             <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-4 flex items-center gap-2">
               <ShieldCheck size={14} /> Après / Amélioration Standard
             </h4>
             <div className="aspect-video bg-black/40 rounded-2xl overflow-hidden mb-4 border border-white/5 relative group">
               <img src={selectedKaizen.afterImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
               <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 text-white text-[10px] font-black uppercase">
                 <ImageIcon size={20} className="mr-2" /> View Full
               </div>
             </div>
             <ul className="space-y-2">
                {selectedKaizen.afterNotes.map((note, i) => (
                  <li key={i} className="flex gap-2 text-xs text-zinc-200 items-start">
                    <span className="text-emerald-500 font-bold">•</span> {note}
                  </li>
                ))}
             </ul>
          </div>
        </div>

        {/* C) IMPROVEMENT DETAILS & D) KPI IMPACT */}
        <div className="grid grid-cols-5 gap-6">
          <div className="col-span-3 glass p-8 rounded-[40px] border border-white/10 shadow-xl space-y-6">
             <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-2 mb-4">
               <GitBranch size={16} className="text-blue-500" /> Détails Technique / Technical Change
             </h4>
             <div className="space-y-4">
               <div>
                 <p className="text-[9px] font-bold text-zinc-600 uppercase mb-1">What was changed?</p>
                 <p className="text-sm text-zinc-300 font-medium leading-relaxed">{selectedKaizen.changeDescription}</p>
               </div>
               <div className="pt-4 border-t border-white/5">
                 <p className="text-[9px] font-bold text-zinc-600 uppercase mb-1">Root Cause Addressed</p>
                 <p className="text-sm text-zinc-300 font-medium italic">{selectedKaizen.rootCauseAddressed}</p>
               </div>
             </div>
          </div>

          <div className="col-span-2 glass p-8 rounded-[40px] border border-amber-500/20 bg-amber-500/5 shadow-xl flex flex-col justify-between">
             <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-2 mb-6">
               <TrendingUp size={16} /> Validation de l'Impact KPI
             </h4>
             <div className="space-y-6">
                <div className="flex justify-between items-end border-b border-white/5 pb-4">
                  <div>
                    <p className="text-[9px] font-bold text-zinc-500 uppercase">Gain Temps / Time</p>
                    <p className="text-2xl font-black text-white mono">+{selectedKaizen.gainTime} <span className="text-xs text-zinc-600">Min/Day</span></p>
                  </div>
                  <Clock size={20} className="text-blue-500 mb-1" />
                </div>
                <div className="flex justify-between items-end border-b border-white/5 pb-4">
                  <div>
                    <p className="text-[9px] font-bold text-zinc-500 uppercase">Gain Scrap</p>
                    <p className="text-2xl font-black text-white mono">-{selectedKaizen.gainScrap}% <span className="text-xs text-zinc-600">Ratio</span></p>
                  </div>
                  <Target size={20} className="text-rose-500 mb-1" />
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[9px] font-bold text-zinc-500 uppercase">Gain Financier / Cost</p>
                    <p className="text-2xl font-black text-emerald-500 mono">€{selectedKaizen.gainEuro.toLocaleString()} <span className="text-xs text-zinc-600 italic">Annualized</span></p>
                  </div>
                  <DollarSign size={20} className="text-emerald-500 mb-1" />
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* 3) STANDARDIZATION & SUSTAINMENT (GOVERNANCE SIDEBAR) */}
      <div className="space-y-6">
        <div className="glass p-8 rounded-[40px] border-l-4 border-emerald-500 shadow-2xl bg-emerald-500/5">
           <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-8 flex justify-between items-center">
             Sustainment & Governance
             <ShieldCheck size={20} />
           </h4>

           <div className="space-y-6">
              {[
                { label: 'SOP / Fiche de poste à jour', checked: selectedKaizen.sustainment.sopUpdated },
                { label: 'Standard Visuel affiché', checked: selectedKaizen.sustainment.visualStandard },
                { label: 'Équipe formée (Training Log)', checked: selectedKaizen.sustainment.teamTrained },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center group">
                  <span className="text-xs font-bold text-zinc-400 group-hover:text-zinc-200 transition-colors uppercase tracking-tight">{item.label}</span>
                  {item.checked ? <CheckCircle2 size={20} className="text-emerald-500" /> : <Clock size={20} className="text-zinc-700" />}
                </div>
              ))}

              <div className="pt-8 border-t border-white/10 space-y-4">
                 <div>
                    <label className="text-[10px] font-black text-zinc-500 uppercase block mb-2">Follow-up Audit Date</label>
                    <div className="p-3 bg-black/40 rounded-xl border border-white/5 text-xs font-black text-blue-400 mono text-center">
                      {selectedKaizen.sustainment.auditPlannedDate}
                    </div>
                 </div>
                 
                 <div className="flex items-center gap-3 p-4 bg-zinc-900/50 rounded-2xl border border-white/5">
                    <User size={16} className="text-zinc-600" />
                    <div>
                       <p className="text-[9px] font-black text-zinc-500 uppercase">OPEX Validation</p>
                       <p className="text-xs font-bold text-white uppercase tracking-tighter">
                         {selectedKaizen.sustainment.confirmedByOpex ? 'Amine Ben Romdhane' : 'Waiting for Validation'}
                       </p>
                    </div>
                 </div>
              </div>

              <button 
                disabled={!selectedKaizen.sustainment.confirmedByOpex}
                className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl ${
                  selectedKaizen.sustainment.confirmedByOpex 
                  ? 'bg-emerald-600 text-white shadow-emerald-900/20 hover:bg-emerald-500' 
                  : 'bg-zinc-800 text-zinc-600 cursor-not-allowed border border-white/5'
                }`}
              >
                Standardiser & Clôturer
              </button>
           </div>
        </div>

        <button 
          onClick={() => setView('poster')}
          className="w-full p-4 glass hover:bg-white/5 rounded-3xl border border-white/10 text-zinc-400 hover:text-white transition-all flex items-center justify-center gap-3 group"
        >
          <Award size={20} className="group-hover:text-yellow-500 transition-colors" />
          <span className="text-[10px] font-black uppercase tracking-widest">Générer Kaizen Card</span>
        </button>
        
        <div className="p-6 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
           <h5 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Traceability</h5>
           <div className="flex items-center gap-3 text-[10px] font-bold text-zinc-500 uppercase">
             <Clock size={12} />
             Created: {new Date(selectedKaizen.implementationDate).toLocaleDateString()}
           </div>
           <div className="flex items-center gap-3 text-[10px] font-bold text-zinc-500 uppercase">
             <Zap size={12} />
             Type: {selectedKaizen.trigger} Analysis
           </div>
        </div>
      </div>
    </div>
  );

  const renderPosterView = () => (
    <div className="flex flex-col items-center animate-in zoom-in-95 duration-500">
      <div className="w-full flex justify-between mb-6">
        <button onClick={() => setView('detail')} className="flex items-center gap-2 text-[10px] font-black text-zinc-500 uppercase tracking-widest hover:text-white transition-colors">
          <ArrowLeft size={16} /> Retour au Management
        </button>
        <button 
          onClick={() => window.print()}
          className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-900/20 transition-all flex items-center gap-2"
        >
          <FileText size={14} /> Imprimer Kaizen Card
        </button>
      </div>

      {/* READ-ONLY RECOGNITION POSTER */}
      <div className="w-[1050px] bg-white text-zinc-900 rounded-sm shadow-2xl overflow-hidden border border-zinc-200">
        <div className="bg-[#003399] p-6 flex justify-between items-center text-white h-28">
          <div className="flex items-center gap-4">
            <Award size={40} />
            <div className="flex flex-col">
              <span className="font-black text-3xl tracking-tighter italic leading-none">OPEX</span>
              <span className="text-[9px] font-black opacity-60 uppercase tracking-widest">Menzel Hayet Plant</span>
            </div>
          </div>
          <div className="text-center flex-1 mx-8">
            <h1 className="text-4xl font-black uppercase tracking-tight">Best Kaizen Card: {selectedKaizen.title}</h1>
            <p className="text-sm font-bold opacity-80 uppercase tracking-widest mt-1">Area: {selectedKaizen.line} | Period: {new Date(selectedKaizen.implementationDate).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</p>
          </div>
          <div className="text-right flex flex-col items-end">
            <span className="font-black text-4xl leading-none tracking-tighter">LEONI</span>
            <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest">Wiring Systems</span>
          </div>
        </div>

        <div className="flex relative">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <div className="bg-white p-4 rounded-full border-8 border-zinc-100 shadow-2xl">
               <div className="w-20 h-20 bg-[#003399]/5 rounded-full flex items-center justify-center">
                 <Lightbulb size={40} className="text-amber-500" fill="currentColor" />
               </div>
            </div>
          </div>

          <div className="w-1/2 p-12 bg-rose-50/20 border-r border-zinc-100 relative">
             <div className="absolute top-8 left-8 bg-rose-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">Avant / Situation Initiale</div>
             <div className="aspect-video bg-zinc-100 border-[8px] border-rose-500 rounded-sm overflow-hidden mb-8 shadow-2xl">
                <img src={selectedKaizen.beforeImage} className="w-full h-full object-cover grayscale" />
             </div>
             <ul className="space-y-4">
               {selectedKaizen.beforeNotes.map((note, i) => (
                 <li key={i} className="flex gap-3 text-lg font-bold text-zinc-600 items-start">
                   <span className="text-rose-500 font-black">•</span> {note}
                 </li>
               ))}
             </ul>
          </div>

          <div className="w-1/2 p-12 bg-emerald-50/10 relative">
             <div className="absolute top-8 left-8 bg-emerald-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">Après / Amélioration</div>
             <div className="aspect-video bg-zinc-100 border-[8px] border-emerald-500 rounded-sm overflow-hidden mb-8 shadow-2xl">
                <img src={selectedKaizen.afterImage} className="w-full h-full object-cover" />
             </div>
             <ul className="space-y-4">
               {selectedKaizen.afterNotes.map((note, i) => (
                 <li key={i} className="flex gap-3 text-lg font-bold text-zinc-900 items-start">
                   <span className="text-emerald-500 font-black">•</span> {note}
                 </li>
               ))}
             </ul>
          </div>
        </div>

        <div className="bg-zinc-50 border-t border-zinc-200 p-8 grid grid-cols-3 gap-8 text-center">
           <div className="flex flex-col items-center gap-2 border-r border-zinc-200">
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Gain Temps</span>
              <span className="text-3xl font-black text-[#003399] italic">{selectedKaizen.gainTime} Mins/Day</span>
           </div>
           <div className="flex flex-col items-center gap-2 border-r border-zinc-200">
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Gain Financier</span>
              <span className="text-3xl font-black text-emerald-600 italic">€{selectedKaizen.gainEuro.toLocaleString()} / Year</span>
           </div>
           <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Impact KPI Principal</span>
              <span className="text-3xl font-black text-zinc-900 italic">{selectedKaizen.linkedKPI} Impact</span>
           </div>
        </div>

        <div className="p-4 bg-[#003399] text-white flex justify-between items-center text-[10px] font-bold uppercase tracking-[0.2em]">
           <span>LEONI MENZEL HAYET OPEX MANAGEMENT SYSTEM</span>
           <div className="flex gap-4">
              <span>Owner: {selectedKaizen.owner}</span>
              <span>Ref: {selectedKaizen.id}</span>
           </div>
        </div>
      </div>
    </div>
  );

  // --- Main Layout ---

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div className="flex items-center gap-4">
          {view !== 'list' && (
            <button 
              onClick={() => setView('list')}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-zinc-400 transition-all"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
              <Lightbulb size={32} className="text-blue-500" /> CI / Kaizen Hub
            </h2>
            <p className="text-zinc-500 text-sm italic">Système de gestion et de validation des idées d'amélioration continue.</p>
          </div>
        </div>
        
        {view === 'list' && (
          <div className="flex bg-zinc-900 rounded-2xl p-1 border border-white/5 shadow-xl">
            <button className="px-6 py-2 text-xs font-black uppercase tracking-widest bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-900/20">
              <LayoutGrid size={14} className="inline mr-2" /> Management Board
            </button>
            <button className="px-6 py-2 text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-zinc-300 transition-all">
              <Award size={14} className="inline mr-2" /> Recognition Hall
            </button>
          </div>
        )}
      </header>

      {view === 'list' && renderListView()}
      {view === 'detail' && renderDetailView()}
      {view === 'poster' && renderPosterView()}
    </div>
  );
};
