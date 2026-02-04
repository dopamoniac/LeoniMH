
import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Database, 
  DollarSign, 
  Factory, 
  Users, 
  Target, 
  ShieldCheck, 
  History, 
  Save, 
  AlertTriangle, 
  Info, 
  ChevronRight, 
  Lock,
  Edit2,
  CheckCircle2,
  Trash2,
  ArrowRight,
  // Added missing imports
  Clock,
  Zap,
  Plus
} from 'lucide-react';
import { Lang } from '../utils/translations';

// --- Types ---

type AdminTab = 'kpis' | 'costs' | 'production' | 'org' | 'targets' | 'roles' | 'audit';

interface MasterDataConfig {
  laborCostMin: number;
  plantName: string;
  currency: string;
  efficiencyTarget: number;
  scrapTarget: number;
  absenteeismTarget: number;
}

// Fix: Added Lang to AdminMasterData component props
interface AdminMasterDataProps {
  lang: Lang;
}

// --- Components ---

export const AdminMasterData: React.FC<AdminMasterDataProps> = ({ lang }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('kpis');
  const [isSaving, setIsSaving] = useState(false);
  const [config, setConfig] = useState<MasterDataConfig>({
    laborCostMin: 0.25,
    plantName: 'LEONI Menzel Hayet',
    currency: '€',
    efficiencyTarget: 92,
    scrapTarget: 0.8,
    absenteeismTarget: 3.0
  });

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      alert('Governance parameters committed to master records.');
    }, 800);
  };

  const SidebarButton = ({ id, icon: Icon, label }: { id: AdminTab, icon: any, label: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-bold uppercase tracking-widest ${
        activeTab === id 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
        : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
      }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="flex h-full gap-8 animate-in fade-in duration-500">
      {/* INTERNAL NAVIGATION */}
      <aside className="w-72 space-y-2 shrink-0">
        <div className="p-6 glass rounded-[32px] mb-4 border border-blue-500/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-600 rounded-lg">
              <ShieldCheck size={20} className="text-white" />
            </div>
            <h3 className="font-black text-white uppercase tracking-tighter">Governance Core</h3>
          </div>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Audit & Master Data Control</p>
        </div>
        
        <SidebarButton id="kpis" icon={Database} label="KPI Definitions" />
        <SidebarButton id="costs" icon={DollarSign} label="Financial Parameters" />
        <SidebarButton id="production" icon={Factory} label="Production Standards" />
        <SidebarButton id="org" icon={Users} label="Plant Structure" />
        <SidebarButton id="targets" icon={Target} label="Targets & Limits" />
        <SidebarButton id="roles" icon={Lock} label="Access Governance" />
        <SidebarButton id="audit" icon={History} label="Audit Trail" />
      </aside>

      {/* CONTENT AREA */}
      <div className="flex-1 flex flex-col gap-6">
        <header className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter">
              {activeTab === 'kpis' && 'Standard KPI Catalog'}
              {activeTab === 'costs' && 'Financial Logic Parameters'}
              {activeTab === 'production' && 'Standard Industrial Data'}
              {activeTab === 'org' && 'Organizational Hierarchy'}
              {activeTab === 'targets' && 'Governance Thresholds'}
              {activeTab === 'roles' && 'Role-Based Access Control'}
              {activeTab === 'audit' && 'System Transaction Log'}
            </h2>
            <p className="text-zinc-500 text-sm">Central repository for LEONI MH operational assumptions.</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${
              isSaving ? 'bg-zinc-800 text-zinc-500' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-900/30'
            }`}
          >
            {isSaving ? 'Processing...' : <><Save size={16} /> Save Changes</>}
          </button>
        </header>

        <div className="flex-1 glass rounded-[40px] p-10 border border-white/10 overflow-y-auto shadow-2xl relative">
          
          {/* Section: KPI MASTER DATA */}
          {activeTab === 'kpis' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-1 gap-4">
                {[
                  { name: 'Efficiency', desc: 'Ratio of Actual vs Std output adjusted for headcounts and downtime.', formula: '(Units * StdCT) / (ActualHC * AvailableTime)', owner: 'Production Mgr' },
                  { name: 'Scrap Rate', desc: 'Percentage of non-conforming units vs total produced units.', formula: '(ScrapQty / (TotalQty + ScrapQty)) * 100', owner: 'Quality Mgr' },
                  { name: 'Absenteeism', desc: 'Percentage of missing headcount vs planned personnel.', formula: '(AbsentHC / PlannedHC) * 100', owner: 'HR Director' },
                ].map(kpi => (
                  <div key={kpi.name} className="p-6 bg-white/5 rounded-3xl border border-white/5 flex items-center justify-between group hover:border-blue-500/30 transition-all">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-lg font-black text-white">{kpi.name}</span>
                        <span className="px-2 py-0.5 bg-zinc-800 text-zinc-500 rounded text-[9px] font-black uppercase tracking-widest">Active</span>
                      </div>
                      <p className="text-xs text-zinc-400 mb-4 max-w-xl">{kpi.desc}</p>
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600">
                          <Settings size={12} /> Formula: <span className="mono text-blue-400">{kpi.formula}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600">
                          <Users size={12} /> Owner: <span className="text-zinc-400 uppercase">{kpi.owner}</span>
                        </div>
                      </div>
                    </div>
                    <button className="p-4 bg-white/5 rounded-2xl text-zinc-500 hover:text-white transition-all">
                      <Edit2 size={20} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: COST & FINANCIAL PARAMETERS */}
          {activeTab === 'costs' && (
            <div className="grid grid-cols-2 gap-8 animate-in slide-in-from-right-4 duration-300">
              <div className="space-y-6">
                <div className="p-8 bg-blue-600/5 border border-blue-500/20 rounded-3xl">
                  <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-6">Labor Assumptions</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-zinc-400 block mb-2">Direct Labor Cost (€/min)</label>
                      <div className="flex items-center gap-4">
                        <input 
                          type="number" 
                          step="0.01" 
                          value={config.laborCostMin} 
                          onChange={e => setConfig({...config, laborCostMin: parseFloat(e.target.value)})}
                          className="bg-black/40 border border-white/10 rounded-xl p-4 text-xl font-bold text-blue-400 w-full outline-none focus:ring-1 focus:ring-blue-500/50" 
                        />
                        <span className="text-2xl font-black text-zinc-700">EUR</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-relaxed italic border-l-2 border-blue-500/30 pl-4 mt-4">
                      Used for calculating downtime financial impact and Kaizen savings. Cost includes gross salary + social charges + fixed plant overhead allocations.
                    </p>
                  </div>
                </div>

                <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
                  <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-6">Material Unit Costs</h4>
                  <div className="space-y-3">
                    {['Product Family A', 'Product Family B', 'Product Family C'].map(f => (
                      <div key={f} className="flex items-center justify-between p-4 bg-black/20 rounded-2xl">
                        <span className="text-xs font-bold text-zinc-400">{f}</span>
                        <div className="flex items-center gap-2">
                          <input type="number" defaultValue="12.50" className="bg-transparent text-right font-black text-white w-20 outline-none" />
                          <span className="text-[10px] font-bold text-zinc-600">EUR</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-8 glass rounded-3xl border border-amber-500/10">
                <div className="flex items-center gap-3 mb-6">
                  <AlertTriangle size={20} className="text-amber-500" />
                  <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Financial Guardrails</h4>
                </div>
                <div className="space-y-6 text-sm text-zinc-500 leading-relaxed">
                  <p>All financial assumptions must be validated by the Plant Finance Manager before quarterly lock.</p>
                  <ul className="space-y-4">
                    <li className="flex gap-3">
                      <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                      <span>Standard Scrap factor locked at 1.15x Raw Material cost.</span>
                    </li>
                    <li className="flex gap-3">
                      <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                      <span>Rework estimated at 3.5 minutes of labor per instance.</span>
                    </li>
                  </ul>
                  <div className="pt-10 border-t border-white/5">
                    <p className="text-[10px] font-black uppercase text-zinc-600 mb-2">Last Finance Audit</p>
                    <p className="text-xs font-bold text-zinc-400 mono italic">2024-03-12 by F. FinanceTeam</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section: PRODUCTION MASTER DATA */}
          {activeTab === 'production' && (
            <div className="space-y-10 animate-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-6">
                   <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                     <Clock size={14} className="text-blue-500" /> Shift & Capacity Config
                   </h4>
                   <div className="space-y-3">
                     {[
                       { label: 'Shift Duration', val: '480', unit: 'Min' },
                       { label: 'Standard Breaks', val: '30', unit: 'Min' },
                       { label: 'NPI Prep Time', val: '15', unit: 'Min' },
                     ].map(item => (
                       <div key={item.label} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                         <span className="text-xs font-bold text-zinc-400">{item.label}</span>
                         <div className="flex items-center gap-3">
                            <input type="number" defaultValue={item.val} className="bg-black/40 border border-white/5 rounded-lg px-3 py-1 text-xs font-bold text-white w-20 text-center" />
                            <span className="text-[10px] font-black text-zinc-600 uppercase">{item.unit}</span>
                         </div>
                       </div>
                     ))}
                   </div>
                </div>

                <div className="space-y-6">
                   <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                     <Zap size={14} className="text-amber-500" /> Standard Cycle Times
                   </h4>
                   <div className="glass rounded-2xl overflow-hidden border border-white/5">
                     <table className="w-full text-left text-xs">
                        <thead className="bg-zinc-900 text-[10px] font-black uppercase text-zinc-500">
                          <tr>
                            <th className="p-4">Process</th>
                            <th className="p-4">Std CT (Sec)</th>
                            <th className="p-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {['Cutting', 'Crimping', 'Manual Assembly', 'Final Test'].map(p => (
                            <tr key={p}>
                              <td className="p-4 font-bold text-zinc-300 uppercase tracking-tighter">{p}</td>
                              <td className="p-4">
                                <input type="number" defaultValue="22.5" className="bg-transparent text-blue-400 font-black outline-none w-16" />
                              </td>
                              <td className="p-4 text-right">
                                <button className="text-zinc-600 hover:text-white transition-all"><Edit2 size={14}/></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                     </table>
                   </div>
                </div>
              </div>
            </div>
          )}

          {/* Section: TARGETS & THRESHOLDS */}
          {activeTab === 'targets' && (
            <div className="space-y-12 animate-in slide-in-from-right-4 duration-300 max-w-2xl mx-auto">
              {[
                { label: 'Efficiency Target', key: 'efficiencyTarget', icon: Factory, color: 'text-emerald-500' },
                { label: 'Scrap Rate Limit', key: 'scrapTarget', icon: AlertTriangle, color: 'text-rose-500' },
                { label: 'Absence Rate Limit', key: 'absenteeismTarget', icon: Users, color: 'text-purple-500' },
              ].map(t => (
                <div key={t.key} className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-3">
                      <t.icon size={20} className={t.color} />
                      <h4 className="text-sm font-black text-white uppercase tracking-widest">{t.label}</h4>
                    </div>
                    <span className="text-2xl font-black text-white mono">{config[t.key as keyof MasterDataConfig]}%</span>
                  </div>
                  <div className="relative h-12 flex items-center">
                    <div className="absolute inset-0 bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 opacity-20 rounded-full blur-sm"></div>
                    <input 
                      type="range" 
                      min="0" max="100" step="0.5"
                      value={config[t.key as keyof MasterDataConfig]}
                      onChange={e => setConfig({...config, [t.key]: parseFloat(e.target.value)})}
                      className="relative z-10 w-full h-2 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-blue-500" 
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-black uppercase text-zinc-600 tracking-widest">
                    <span>Critical (Red)</span>
                    <span>Warning (Orange)</span>
                    <span>Operational (Green)</span>
                  </div>
                </div>
              ))}
              
              <div className="p-6 bg-amber-500/5 border border-amber-500/20 rounded-3xl mt-10">
                <p className="text-[10px] text-zinc-500 leading-relaxed italic text-center">
                  Notice: Changes to thresholds will trigger re-calculation of current month status indicators (G/O/R) across all dashboards.
                </p>
              </div>
            </div>
          )}

          {/* Section: ACCESS GOVERNANCE */}
          {activeTab === 'roles' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-1 gap-4">
                {[
                  { role: 'Plant Admin', scope: 'Full Access', users: 2, icon: ShieldCheck, color: 'text-blue-500' },
                  { role: 'OPEX Manager', scope: 'Governance + Read Admin', users: 5, icon: Settings, color: 'text-emerald-500' },
                  { role: 'OPEX Engineer', scope: 'Operational Data Entry + Analysis', users: 12, icon: Database, color: 'text-zinc-400' },
                  { role: 'Production Supervisor', scope: 'Daily DPM Only', users: 24, icon: Factory, color: 'text-zinc-500' },
                ].map(r => (
                  <div key={r.role} className="p-6 bg-white/5 rounded-3xl border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className={`p-4 rounded-2xl bg-black/40 ${r.color}`}>
                        <r.icon size={24} />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-widest">{r.role}</h4>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">{r.scope}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-10">
                      <div className="text-center">
                        <p className="text-xl font-black text-white mono">{r.users}</p>
                        <p className="text-[9px] font-black text-zinc-600 uppercase">Assigned Users</p>
                      </div>
                      <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-zinc-400">Manage Rules</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: AUDIT TRAIL */}
          {activeTab === 'audit' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
               <div className="flex justify-between items-center mb-6">
                 <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Recent System Configuration Transactions</h4>
                 <button className="text-[10px] font-black text-blue-500 uppercase hover:underline">Export Full Audit Log</button>
               </div>
               <div className="space-y-3">
                 {[
                   { user: 'M. Amine', action: 'Modified Labor Cost Factor', target: 'Costs', date: '2024-05-22 14:15', severity: 'High' },
                   { user: 'S. Samir', action: 'Updated Efficiency Target to 92%', target: 'Targets', date: '2024-05-20 09:30', severity: 'Critical' },
                   { user: 'R. Rim', action: 'Added New Product Family (VOWA)', target: 'Production', date: '2024-05-18 16:45', severity: 'Med' },
                   { user: 'K. Khaled', action: 'Bulk Uploaded Master Cycle Times', target: 'Production', date: '2024-05-15 11:20', severity: 'Med' },
                 ].map((log, i) => (
                   <div key={i} className="p-4 bg-black/20 rounded-2xl border-l-4 border-white/5 flex items-center justify-between group hover:border-blue-500 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-[10px] text-white">
                          {log.user.split(' ')[0][0]}{log.user.split(' ')[1]?.[0]}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-zinc-200">{log.action}</p>
                          <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mt-0.5">{log.target} Module</p>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-6">
                        <div className="hidden group-hover:block">
                           <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                             log.severity === 'Critical' ? 'bg-rose-500 text-white' : 
                             log.severity === 'High' ? 'bg-amber-500 text-black' : 'bg-blue-500 text-white'
                           }`}>{log.severity}</span>
                        </div>
                        <span className="text-[10px] font-bold text-zinc-600 mono">{log.date}</span>
                      </div>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {/* Section: ORG STRUCTURE */}
          {activeTab === 'org' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="p-8 bg-blue-600/5 border border-blue-500/20 rounded-[40px] flex items-center gap-10">
                <div className="p-6 bg-white rounded-3xl shadow-xl">
                  <Factory size={64} className="text-blue-600" />
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Plant Identity</label>
                    <input 
                      type="text" 
                      value={config.plantName} 
                      onChange={e => setConfig({...config, plantName: e.target.value})}
                      className="bg-transparent text-4xl font-black text-white outline-none w-full border-b border-white/10 pb-2 focus:border-blue-500 transition-all" 
                    />
                  </div>
                  <div className="flex gap-10">
                    <div>
                      <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Total Active Lines</p>
                      <p className="text-xl font-black text-white">14</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">OPEX Governance Status</p>
                      <p className="text-xl font-black text-emerald-500 uppercase italic">Compliant</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Registered Departments</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {['OPEX', 'Production', 'Quality', 'Maintenance', 'Logistics', 'HR', 'HSE', 'Finance'].map(d => (
                      <div key={d} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-300">{d}</span>
                        <ChevronRight size={14} className="text-zinc-600" />
                      </div>
                    ))}
                    <button className="p-4 border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center gap-2 text-zinc-600 hover:text-blue-500 hover:border-blue-500/50 transition-all">
                      <Plus size={16} /> <span className="text-[10px] font-black uppercase">Add Dept</span>
                    </button>
                  </div>
                </div>

                <div className="p-8 glass rounded-[40px] border border-white/10 flex flex-col justify-center items-center text-center space-y-4">
                  <ShieldCheck size={48} className="text-zinc-800" />
                  <p className="text-xs font-bold text-zinc-500 leading-relaxed max-w-xs">
                    Automated Hierarchy: Lines are automatically grouped under their respective Departments for rollup reporting.
                  </p>
                  <button className="text-xs font-black text-blue-500 uppercase tracking-widest flex items-center gap-2">
                    View Plant Hierarchy Tree <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
