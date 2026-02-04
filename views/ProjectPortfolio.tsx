
import React, { useState } from 'react';
import { 
  Briefcase, 
  BarChart, 
  List, 
  ChevronRight, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  Target, 
  Users, 
  ShieldCheck, 
  Zap, 
  DollarSign, 
  Filter, 
  LayoutGrid,
  Search,
  MoreVertical,
  Calendar,
  AlertTriangle,
  FileText,
  Plus
} from 'lucide-react';
import { 
  BarChart as ReBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Lang } from '../utils/translations';

// --- Types ---

type ProjectStatus = 'Green' | 'Orange' | 'Red';
type ProjectCategory = 'Productivity' | 'Quality' | 'Cost' | 'Safety' | 'Ergonomics';
type ProjectType = 'Kaizen' | 'CI Project' | 'Structural Improvement';
type EscalationLevel = 'L1' | 'L2' | 'L3';

interface ProjectAction {
  id: string;
  description: string;
  responsible: string;
  dueDate: string;
  status: 'Open' | 'Closed' | 'Blocked';
}

interface ProjectRisk {
  id: string;
  description: string;
  countermeasure: string;
  escalation: EscalationLevel;
}

interface Project {
  id: string;
  name: string;
  owner: string;
  team: string[];
  area: string;
  category: ProjectCategory;
  type: ProjectType;
  impactedKPI: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  expectedGain: number; // Annual €
  realizedGain: number; // Annual €
  baselineBefore: string;
  targetAfter: string;
  actions: ProjectAction[];
  risks: ProjectRisk[];
  standardization: {
    updated: boolean;
    training: boolean;
    auditPlanned: boolean;
    followUpDate: string;
    responsible: string;
  };
}

// Fix: Added Lang to ProjectPortfolio component props
interface ProjectPortfolioProps {
  lang: Lang;
}

// --- Mock Data ---

const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Automation of Crimping Station MH-01',
    owner: 'Amine Ben Romdhane',
    team: ['Sami K.', 'Laila M.', 'Oussama T.'],
    area: 'Ligne 05',
    category: 'Productivity',
    type: 'CI Project',
    impactedKPI: 'Efficiency',
    status: 'Green',
    startDate: '2024-02-15',
    endDate: '2024-06-30',
    expectedGain: 45000,
    realizedGain: 12000,
    baselineBefore: 'Manual crimping cycle time: 22s. High operator fatigue.',
    targetAfter: 'Automated crimping: 12s. Reduced handling.',
    actions: [
      { id: 'a1', description: 'Procurement of new sensor', responsible: 'Amine B.', dueDate: '2024-03-01', status: 'Closed' },
      { id: 'a2', description: 'Software validation', responsible: 'Sami K.', dueDate: '2024-05-15', status: 'Closed' },
      { id: 'a3', description: 'Staff training on new HMI', responsible: 'Laila M.', dueDate: '2024-06-10', status: 'Open' },
    ],
    risks: [
      { id: 'r1', description: 'Delay in sensor delivery', countermeasure: 'Contact alternative supplier', escalation: 'L1' }
    ],
    standardization: {
      updated: true,
      training: true,
      auditPlanned: true,
      followUpDate: '2024-07-15',
      responsible: 'Amine B.'
    }
  },
  {
    id: 'p2',
    name: 'Scrap Reduction - Heatshrink Zone',
    owner: 'Mounir S.',
    team: ['Rim H.', 'Khaled B.'],
    area: 'Module MH-West',
    category: 'Quality',
    type: 'Kaizen',
    impactedKPI: 'Scrap Rate',
    status: 'Orange',
    startDate: '2024-04-01',
    endDate: '2024-05-30',
    expectedGain: 28000,
    realizedGain: 5000,
    baselineBefore: 'Temperature variance causing 3% scrap.',
    targetAfter: 'Stable temperature. Scrap < 0.5%.',
    actions: [
      { id: 'a1', description: 'Install digital thermostats', responsible: 'Maintenance', dueDate: '2024-04-15', status: 'Closed' },
      { id: 'a2', description: 'Root cause analysis workshop', responsible: 'Mounir S.', dueDate: '2024-05-05', status: 'Blocked' },
    ],
    risks: [
      { id: 'r1', description: 'Inconsistent material quality', countermeasure: 'QC check for incoming raw wires', escalation: 'L2' }
    ],
    standardization: {
      updated: false,
      training: false,
      auditPlanned: false,
      followUpDate: '2024-06-01',
      responsible: 'Mounir S.'
    }
  },
  {
    id: 'p3',
    name: 'Warehouse Flow Optimization',
    owner: 'Salma K.',
    team: ['Yassine R.', 'Ahmed G.'],
    area: 'Logistics',
    category: 'Cost',
    type: 'Structural Improvement',
    impactedKPI: 'Downtime Rate',
    status: 'Red',
    startDate: '2024-01-10',
    endDate: '2024-04-15',
    expectedGain: 65000,
    realizedGain: 40000,
    baselineBefore: 'High searching time. Poor shelf organization.',
    targetAfter: 'FIFO implementation. Searching time -60%.',
    actions: [
      { id: 'a1', description: 'Shelf re-labeling', responsible: 'Yassine R.', dueDate: '2024-02-15', status: 'Closed' },
      { id: 'a2', description: 'FIFO Zone markings', responsible: 'Logistics Team', dueDate: '2024-03-20', status: 'Closed' },
      { id: 'a3', description: 'Final audit and standard', responsible: 'Salma K.', dueDate: '2024-04-10', status: 'Blocked' },
    ],
    risks: [
      { id: 'r1', description: 'Lack of forklift drivers', countermeasure: 'Escalate to HR for recruitment', escalation: 'L3' }
    ],
    standardization: {
      updated: true,
      training: false,
      auditPlanned: true,
      followUpDate: '2024-05-20',
      responsible: 'Salma K.'
    }
  }
];

// --- Components ---

const StatusBadge = ({ status }: { status: ProjectStatus }) => {
  const colors = {
    Green: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    Orange: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Red: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${colors[status]}`}>
      {status}
    </span>
  );
};

export const ProjectPortfolio: React.FC<ProjectPortfolioProps> = ({ lang }) => {
  const [view, setView] = useState<'overview' | 'list' | 'detail'>('overview');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const selectedProject = MOCK_PROJECTS.find(p => p.id === selectedProjectId);

  const stats = {
    total: MOCK_PROJECTS.length,
    green: MOCK_PROJECTS.filter(p => p.status === 'Green').length,
    orange: MOCK_PROJECTS.filter(p => p.status === 'Orange').length,
    red: MOCK_PROJECTS.filter(p => p.status === 'Red').length,
    expectedGains: MOCK_PROJECTS.reduce((acc, p) => acc + p.expectedGain, 0),
    realizedGains: MOCK_PROJECTS.reduce((acc, p) => acc + p.realizedGain, 0)
  };

  const pieData = [
    { name: 'Green', value: stats.green, color: '#10b981' },
    { name: 'Orange', value: stats.orange, color: '#f59e0b' },
    { name: 'Red', value: stats.red, color: '#f43f5e' }
  ];

  const categoryData = [
    { name: 'Prod.', value: MOCK_PROJECTS.filter(p => p.category === 'Productivity').length },
    { name: 'Qual.', value: MOCK_PROJECTS.filter(p => p.category === 'Quality').length },
    { name: 'Cost', value: MOCK_PROJECTS.filter(p => p.category === 'Cost').length },
    { name: 'Safety', value: MOCK_PROJECTS.filter(p => p.category === 'Safety').length },
    { name: 'Ergo', value: MOCK_PROJECTS.filter(p => p.category === 'Ergonomics').length }
  ];

  const filteredProjects = MOCK_PROJECTS.filter(p => 
    (filterCategory === 'All' || p.category === filterCategory) &&
    (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.owner.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header with Internal Navigation */}
      <header className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          {view === 'detail' && (
            <button 
              onClick={() => setView('list')}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-zinc-400 hover:text-white"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold text-white">OPEX Project Portfolio</h2>
            <p className="text-zinc-500 text-sm">Automotive continuous improvement governance tool</p>
          </div>
        </div>
        
        <div className="flex bg-zinc-900 rounded-xl p-1 border border-white/5 shadow-sm">
          <button 
            onClick={() => setView('overview')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              view === 'overview' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <BarChart size={14} /> OVERVIEW
          </button>
          <button 
            onClick={() => setView('list')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
              view === 'list' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <List size={14} /> PROJECTS
          </button>
        </div>
      </header>

      {/* VIEW: OVERVIEW */}
      {view === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="glass p-5 rounded-2xl">
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Active Projects</p>
              <p className="text-3xl font-bold text-white mono">{stats.total}</p>
              <div className="mt-3 flex gap-2">
                <div className="flex-1 h-1.5 bg-emerald-500 rounded-full" style={{ width: `${(stats.green / stats.total) * 100}%` }}></div>
                <div className="flex-1 h-1.5 bg-amber-500 rounded-full" style={{ width: `${(stats.orange / stats.total) * 100}%` }}></div>
                <div className="flex-1 h-1.5 bg-rose-500 rounded-full" style={{ width: `${(stats.red / stats.total) * 100}%` }}></div>
              </div>
            </div>
            <div className="glass p-5 rounded-2xl">
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Expected Gains</p>
              <p className="text-3xl font-bold text-blue-400 mono">€{stats.expectedGains.toLocaleString()}</p>
              <p className="text-[10px] text-zinc-500 mt-1 uppercase font-bold">Annualized € Target</p>
            </div>
            <div className="glass p-5 rounded-2xl">
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Realized Gains YTD</p>
              <p className="text-3xl font-bold text-emerald-400 mono">€{stats.realizedGains.toLocaleString()}</p>
              <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-zinc-500">
                <TrendingUp size={12} className="text-emerald-500" />
                {((stats.realizedGains / stats.expectedGains) * 100).toFixed(1)}% of Target
              </div>
            </div>
            <div className="glass p-5 rounded-2xl flex items-center gap-4">
              <div className="bg-blue-600/10 p-3 rounded-2xl text-blue-500">
                <Target size={24} />
              </div>
              <div>
                <p className="text-zinc-400 text-xs font-bold leading-tight">Governance Index</p>
                <p className="text-xl font-bold text-white">High</p>
                <p className="text-[10px] text-zinc-500 uppercase">Disciplined execution</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="glass rounded-2xl p-6 flex flex-col h-[350px]">
              <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck size={16} className="text-blue-500" />
                Portfolio Health (G/O/R)
              </h3>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }}></div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">{d.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-2 glass rounded-2xl p-6 flex flex-col h-[350px]">
              <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest flex items-center gap-2">
                <TrendingUp size={16} className="text-blue-500" />
                Projects by Performance Category
              </h3>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <ReBarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#71717a" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis stroke="#71717a" fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    />
                    <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </ReBarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: PROJECT LIST */}
      {view === 'list' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
              <input 
                type="text" 
                placeholder="Search projects or owners..." 
                className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <select 
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-zinc-400 focus:outline-none"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Productivity">Productivity</option>
                <option value="Quality">Quality</option>
                <option value="Cost">Cost</option>
                <option value="Safety">Safety</option>
                <option value="Ergonomics">Ergonomics</option>
              </select>
              <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2">
                <Plus size={14} /> REGISTER PROJECT
              </button>
            </div>
          </div>

          <div className="glass rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-900 text-zinc-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-4">Project Name</th>
                  <th className="p-4">Area / Line</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-center">Impact KPI</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4">Owner</th>
                  <th className="p-4 text-right">Expected €</th>
                  <th className="p-4 text-right">Realized €</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredProjects.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-zinc-200">{p.name}</span>
                        <span className="text-[10px] text-zinc-500">{p.type}</span>
                      </div>
                    </td>
                    <td className="p-4 text-zinc-400">{p.area}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 rounded-md text-[9px] font-bold uppercase">{p.category}</span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="text-blue-400 font-medium">{p.impactedKPI}</span>
                    </td>
                    <td className="p-4 text-center">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-blue-400">
                          {p.owner.split(' ')[0][0]}{p.owner.split(' ')[1]?.[0]}
                        </div>
                        <span className="text-zinc-300">{p.owner}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right mono text-zinc-400">€{p.expectedGain.toLocaleString()}</td>
                    <td className="p-4 text-right mono font-bold text-emerald-400">€{p.realizedGain.toLocaleString()}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => { setSelectedProjectId(p.id); setView('detail'); }}
                        className="p-2 opacity-0 group-hover:opacity-100 bg-white/5 hover:bg-white/10 rounded-lg transition-all text-zinc-400 hover:text-white"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW: PROJECT DETAIL */}
      {view === 'detail' && selectedProject && (
        <div className="grid grid-cols-3 gap-6 animate-in slide-in-from-right-4 duration-300">
          
          {/* Section A: Identity & Status */}
          <div className="col-span-2 space-y-6">
            <div className="glass p-6 rounded-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Briefcase size={120} />
              </div>
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <StatusBadge status={selectedProject.status} />
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{selectedProject.type}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white tracking-tight">{selectedProject.name}</h3>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase mb-1">Impacted KPI</p>
                  <p className="text-lg font-bold text-blue-400 underline underline-offset-4">{selectedProject.impactedKPI}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/5">
                <div>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase mb-2 tracking-widest">Project Owner</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-900/40">
                      {selectedProject.owner.split(' ')[0][0]}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{selectedProject.owner}</p>
                      <p className="text-[10px] text-zinc-500">{selectedProject.area}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase mb-2 tracking-widest">Team Members</p>
                  <div className="flex -space-x-2">
                    {selectedProject.team.map((t, i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-[#0a0a0c] flex items-center justify-center text-[10px] font-bold text-zinc-400">
                        {t[0]}
                      </div>
                    ))}
                    <div className="w-8 h-8 rounded-full bg-blue-600/20 border-2 border-[#0a0a0c] flex items-center justify-center text-[10px] font-bold text-blue-400">
                      +
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase mb-2 tracking-widest">Timeline</p>
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-400">
                    <Calendar size={14} />
                    <span>{selectedProject.startDate}</span>
                    <ChevronRight size={12} className="text-zinc-600" />
                    <span className="text-white">{selectedProject.endDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section B: Problem & Objective */}
            <div className="grid grid-cols-2 gap-6">
              <div className="glass p-6 rounded-3xl">
                <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <AlertCircle size={14} /> Baseline (Before)
                </h4>
                <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                  {selectedProject.baselineBefore}
                </p>
              </div>
              <div className="glass p-6 rounded-3xl">
                <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Target size={14} /> Target (After)
                </h4>
                <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                  {selectedProject.targetAfter}
                </p>
              </div>
            </div>

            {/* Section C: Action Plan */}
            <div className="glass rounded-3xl overflow-hidden">
              <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <List size={14} className="text-blue-500" /> Improvement Action Plan
                </h4>
                <button className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all">
                  + Add Action
                </button>
              </div>
              <table className="w-full text-left text-[11px]">
                <thead className="bg-black/20 text-zinc-500 uppercase text-[9px] font-bold">
                  <tr>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3">Responsible</th>
                    <th className="px-6 py-3">Due Date</th>
                    <th className="px-6 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {selectedProject.actions.map(action => (
                    <tr key={action.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-medium text-zinc-200">{action.description}</td>
                      <td className="px-6 py-4 text-zinc-400">{action.responsible}</td>
                      <td className={`px-6 py-4 mono font-bold ${new Date(action.dueDate) < new Date() && action.status === 'Open' ? 'text-rose-500' : 'text-zinc-500'}`}>
                        {action.dueDate}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                          action.status === 'Closed' ? 'bg-emerald-500/10 text-emerald-500' : 
                          action.status === 'Blocked' ? 'bg-rose-500/10 text-rose-500' : 'bg-blue-500/10 text-blue-500'
                        }`}>
                          {action.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Side Column: Impact, Risk & Sustainment */}
          <div className="space-y-6">
            
            {/* Section D: Impact Tracking */}
            <div className="glass p-6 rounded-3xl border-l-4 border-emerald-500">
              <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-4 flex justify-between items-center">
                Financial Impact (Annualized)
                <TrendingUp size={14} />
              </h4>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-zinc-500">Target Efficiency Gain</span>
                    <span className="font-bold text-white">€{selectedProject.expectedGain.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-1000" 
                      style={{ width: `${(selectedProject.realizedGain / selectedProject.expectedGain) * 100}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-[10px] font-bold text-zinc-500">REALIZED</span>
                    <span className="text-lg font-black text-emerald-400 mono">€{selectedProject.realizedGain.toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-4 border-t border-white/5">
                  <div className="p-3 bg-white/5 rounded-2xl text-center">
                    <p className="text-[9px] font-bold text-zinc-500 uppercase">Impact Type</p>
                    <p className="text-xs font-bold text-zinc-300 mt-1 uppercase tracking-tighter">{selectedProject.category}</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-2xl text-center">
                    <p className="text-[9px] font-bold text-zinc-500 uppercase">Return Rate</p>
                    <p className="text-xs font-bold text-emerald-500 mt-1 uppercase tracking-tighter">
                      {((selectedProject.realizedGain / selectedProject.expectedGain) * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Section E: Risk & Escalation */}
            <div className={`glass p-6 rounded-3xl border-l-4 ${selectedProject.risks[0]?.escalation === 'L3' ? 'border-rose-500' : 'border-amber-500'}`}>
              <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <AlertTriangle size={14} /> Risk Assessment
              </h4>
              <div className="space-y-4">
                {selectedProject.risks.map(risk => (
                  <div key={risk.id} className="space-y-2">
                    <div className="flex justify-between items-start">
                      <p className="text-xs font-bold text-zinc-200">{risk.description}</p>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-black ${
                        risk.escalation === 'L3' ? 'bg-rose-500 text-white' : 'bg-amber-500 text-black'
                      }`}>
                        {risk.escalation}
                      </span>
                    </div>
                    <div className="p-3 bg-black/20 rounded-xl border border-white/5">
                      <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Countermeasure</p>
                      <p className="text-[11px] text-zinc-400 italic font-medium">{risk.countermeasure}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section F: Standardization & Sustainment */}
            <div className="glass p-6 rounded-3xl border-l-4 border-blue-500 bg-blue-500/5">
              <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <ShieldCheck size={14} /> Sustainment Strategy
              </h4>
              <div className="space-y-3">
                {[
                  { label: 'Work Standard Updated', checked: selectedProject.standardization.updated },
                  { label: 'Operator Training Completed', checked: selectedProject.standardization.training },
                  { label: 'Layered Audit Planned', checked: selectedProject.standardization.auditPlanned },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400 font-medium">{item.label}</span>
                    {item.checked ? (
                      <CheckCircle2 size={16} className="text-emerald-500" />
                    ) : (
                      <Clock size={16} className="text-zinc-600" />
                    )}
                  </div>
                ))}
                
                <div className="pt-4 border-t border-white/5 space-y-2">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-500 uppercase font-bold">Standard Owner</span>
                    <span className="text-zinc-300 font-bold">{selectedProject.standardization.responsible}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-500 uppercase font-bold">Next Audit</span>
                    <span className="text-blue-400 font-bold mono">{selectedProject.standardization.followUpDate}</span>
                  </div>
                </div>
              </div>
            </div>

            <button className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 text-[10px] font-black uppercase tracking-widest text-zinc-400 transition-all flex items-center justify-center gap-2 group">
              <FileText size={16} className="group-hover:text-white" />
              Generate Governance Sheet (A4)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
