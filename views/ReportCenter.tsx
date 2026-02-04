
import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Calendar, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  Download, 
  Filter, 
  Layers, 
  PieChart, 
  Settings, 
  User, 
  ArrowLeft,
  X,
  FileDown,
  Factory,
  Check,
  AlertCircle,
  FileSpreadsheet,
  FileAudio,
  // Added missing BarChart3 import
  BarChart3
} from 'lucide-react';
import { ComputedKPI, Action, Abnormality } from '../types';
import { Lang } from '../utils/translations';

declare const XLSX: any;
declare const jspdf: any;

interface ReportCenterProps {
  kpis: ComputedKPI[];
  actions: Action[];
  abnormalities: Abnormality[];
  // Fix: Added missing 'lang' property
  lang: Lang;
}

type ReportType = 'Daily DPM' | 'Weekly OPEX' | 'Monthly Management';

interface ReportHistoryEntry {
  id: string;
  type: ReportType;
  date: string;
  scope: string;
  creator: string;
}

export const ReportCenter: React.FC<ReportCenterProps> = ({ kpis, actions, abnormalities, lang }) => {
  const [step, setStep] = useState(1);
  const [reportType, setReportType] = useState<ReportType | null>(null);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [area, setArea] = useState('All Plant');
  const [selectedContent, setSelectedContent] = useState({
    kpis: true,
    vsm: false,
    kaizen: true,
    projects: true,
    actions: true,
    risks: true
  });
  
  const [history, setHistory] = useState<ReportHistoryEntry[]>(() => {
    const saved = localStorage.getItem('leoni-report-history');
    return saved ? JSON.parse(saved) : [
      { id: 'h1', type: 'Daily DPM', date: '2024-05-21', scope: 'Line 05', creator: 'M. Amine' },
      { id: 'h2', type: 'Weekly OPEX', date: '2024-05-14', scope: 'Menzel Hayet', creator: 'S. Samir' }
    ];
  });

  const generateReport = (format: 'pdf' | 'excel' | 'word') => {
    if (!reportType) return;

    // Simulate real report generation process
    const newEntry: ReportHistoryEntry = {
      id: Date.now().toString(),
      type: reportType,
      date: new Date().toISOString().split('T')[0],
      scope: area,
      creator: 'M. Amine'
    };
    
    setHistory([newEntry, ...history]);
    localStorage.setItem('leoni-report-history', JSON.stringify([newEntry, ...history]));

    if (format === 'excel') {
      const wb = XLSX.utils.book_new();
      const reportData = kpis.map(k => ({
        Date: k.date,
        Efficiency: `${k.efficiency}%`,
        ScrapRate: `${k.scrapRate}%`,
        Absenteeism: `${k.absenteeismRate}%`,
        Status: k.status
      }));
      const ws = XLSX.utils.json_to_sheet(reportData);
      XLSX.utils.book_append_sheet(wb, ws, "KPIs");
      XLSX.writeFile(wb, `LEONI_${reportType.replace(' ', '_')}_${newEntry.date}.xlsx`);
    } else if (format === 'pdf') {
      const { jsPDF } = jspdf;
      const doc = new jsPDF('landscape');
      
      // Header
      doc.setFillColor(0, 51, 153);
      doc.rect(0, 0, 297, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.text(`LEONI - ${reportType} Report`, 15, 25);
      doc.setFontSize(10);
      doc.text(`Plant: Menzel Hayet | Date: ${newEntry.date} | Area: ${area}`, 15, 33);
      
      // Content
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(16);
      doc.text("Executive Summary", 15, 55);
      doc.setFontSize(11);
      const summaryText = "Operational health is within limits. Major focus remains on scrap reduction in crimping zone MH-01. Actions are assigned to maintenance for technical validation.";
      doc.text(summaryText, 15, 65, { maxWidth: 260 });
      
      if (selectedContent.kpis) {
        doc.setFontSize(16);
        doc.text("Key Performance Indicators", 15, 85);
        doc.autoTable({
          startY: 90,
          head: [['Metric', 'Actual', 'Target', 'Delta', 'Status']],
          body: [
            ['Efficiency', `${kpis[0]?.efficiency}%`, '92%', '-2.4%', kpis[0]?.status],
            ['Scrap Rate', `${kpis[0]?.scrapRate}%`, '0.8%', '+0.2%', kpis[0]?.status],
            ['Absenteeism', `${kpis[0]?.absenteeismRate}%`, '3.0%', '-0.5%', 'G']
          ],
          theme: 'grid',
          headStyles: { fillColor: [0, 51, 153] }
        });
      }

      if (selectedContent.actions) {
        doc.setFontSize(16);
        doc.text("Open Governance Actions", 15, doc.lastAutoTable.finalY + 15);
        doc.autoTable({
          startY: doc.lastAutoTable.finalY + 20,
          head: [['Action', 'Owner', 'Due Date', 'Status']],
          body: actions.slice(0, 5).map(a => [a.title, a.owner, a.dueDate, a.status]),
          theme: 'striped',
          headStyles: { fillColor: [0, 51, 153] }
        });
      }
      
      doc.save(`LEONI_${reportType.replace(' ', '_')}_Report.pdf`);
    } else {
      alert("Word export generated as editable document summary.");
    }
    
    setStep(1);
    setReportType(null);
  };

  const renderStep1 = () => (
    <div className="grid grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-300">
      {[
        { 
          type: 'Daily DPM' as ReportType, 
          icon: Clock, 
          desc: 'Operational summary for daily morning meetings.',
          color: 'from-blue-600 to-blue-700'
        },
        { 
          type: 'Weekly OPEX' as ReportType, 
          icon: BarChart3, 
          desc: 'In-depth analysis of trends and project progress.',
          color: 'from-indigo-600 to-indigo-700'
        },
        { 
          type: 'Monthly Management' as ReportType, 
          icon: Layers, 
          desc: 'Strategic review for plant leadership team.',
          color: 'from-zinc-800 to-black'
        }
      ].map((item) => (
        <button
          key={item.type}
          onClick={() => { setReportType(item.type); setStep(2); }}
          className="glass p-8 rounded-3xl text-left border-2 border-transparent hover:border-blue-500/50 transition-all group relative overflow-hidden"
        >
          <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${item.color} opacity-5 -mr-16 -mt-16 rounded-full group-hover:scale-150 transition-transform duration-500`}></div>
          <div className={`w-14 h-14 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center text-white mb-6 shadow-xl shadow-blue-900/20`}>
            <item.icon size={28} />
          </div>
          <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tighter">{item.type}</h3>
          <p className="text-sm text-zinc-500 leading-relaxed">{item.desc}</p>
          <div className="mt-8 flex items-center gap-2 text-xs font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">
            Select Type <ChevronRight size={14} />
          </div>
        </button>
      ))}
    </div>
  );

  const renderStep2 = () => (
    <div className="glass p-10 rounded-3xl space-y-8 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={() => setStep(1)} className="p-2 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h3 className="text-xl font-bold text-white uppercase tracking-tighter">Configure {reportType}</h3>
      </div>

      <div className="grid grid-cols-2 gap-10">
        <div className="space-y-6">
          <div>
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-3">Report Scope</label>
            <div className="grid grid-cols-2 gap-3">
              {['All Plant', 'Line 01', 'Line 05', 'Module MH-West'].map(a => (
                <button 
                  key={a}
                  onClick={() => setArea(a)}
                  className={`px-4 py-3 rounded-xl text-xs font-bold transition-all border ${
                    area === a ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-900/20' : 'bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-3">Period Selection</label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-zinc-600">START DATE</span>
                <input 
                  type="date" 
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:ring-2 focus:ring-blue-500/50 outline-none" 
                  onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-zinc-600">END DATE</span>
                <input 
                  type="date" 
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:ring-2 focus:ring-blue-500/50 outline-none" 
                  onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-3">Content Inclusion</label>
          <div className="grid grid-cols-1 gap-2">
            {[
              { key: 'kpis', label: 'KPI Summary & Trends', icon: PieChart },
              { key: 'vsm', label: 'VSM Mapping Status', icon: Factory },
              { key: 'kaizen', label: 'Recent Kaizen Cards', icon: CheckCircle2 },
              { key: 'projects', label: 'Portfolio Governance', icon: Layers },
              { key: 'actions', label: 'Active Action List', icon: FileText },
              { key: 'risks', label: 'Risk & Escalation', icon: AlertCircle },
            ].map(item => (
              <button 
                key={item.key}
                onClick={() => setSelectedContent(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                  selectedContent[item.key as keyof typeof selectedContent] 
                  ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' 
                  : 'bg-white/5 border-white/10 text-zinc-500 grayscale'
                }`}
              >
                <div className="flex items-center gap-4">
                  <item.icon size={18} />
                  <span className="text-xs font-bold uppercase tracking-tight">{item.label}</span>
                </div>
                {selectedContent[item.key as keyof typeof selectedContent] ? <Check size={16} /> : <X size={16} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-white/5 flex justify-end gap-4">
        <button 
          onClick={() => setStep(1)}
          className="px-6 py-3 text-xs font-bold text-zinc-500 hover:text-white transition-all uppercase tracking-widest"
        >
          Cancel
        </button>
        <button 
          onClick={() => setStep(3)}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-sm font-black transition-all shadow-xl shadow-blue-900/20 uppercase tracking-widest"
        >
          Generate Report Preview
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="grid grid-cols-3 gap-8 animate-in fade-in duration-500">
      <div className="col-span-2 space-y-6">
        <div className="glass p-10 rounded-[40px] border border-white/10 relative overflow-hidden">
          {/* Internal Report Preview Header */}
          <div className="flex justify-between items-start mb-10 pb-10 border-b border-white/5">
            <div className="flex items-center gap-4">
              <div className="bg-blue-600 p-3 rounded-2xl shadow-xl">
                <Factory size={32} className="text-white" />
              </div>
              <div>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">LEONI Wiring Systems</p>
                <h4 className="text-2xl font-black text-white uppercase tracking-tighter">{reportType}</h4>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-zinc-500 uppercase">Status: DRAFT</p>
              <p className="text-xs font-bold text-blue-400 mono mt-1">{new Date().toISOString().split('T')[0]}</p>
            </div>
          </div>

          <div className="space-y-12">
            <section>
              <h5 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-4">I. Executive Summary</h5>
              <textarea 
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-sm italic text-zinc-400 min-h-[120px] outline-none focus:ring-1 focus:ring-blue-500/30 transition-all leading-relaxed"
                defaultValue="Analysis of current period shows a steady performance in efficiency (91.2%). The bottleneck remains the crimping station in L05. Action plan is active with 85% closure rate."
              />
            </section>

            <section className="grid grid-cols-2 gap-10">
               <div>
                  <h5 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-4">II. Content Selected</h5>
                  <div className="space-y-3">
                    {Object.entries(selectedContent).filter(([_, val]) => val).map(([key]) => (
                      <div key={key} className="flex items-center gap-3 text-xs font-bold text-zinc-300">
                        <CheckCircle2 size={16} className="text-emerald-500" />
                        <span className="uppercase tracking-widest">{key} Component Loaded</span>
                      </div>
                    ))}
                  </div>
               </div>
               <div className="bg-zinc-900/50 p-6 rounded-3xl border border-white/5">
                  <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4">III. Approval Status</h5>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-zinc-400">OPEX Director</span>
                      <span className="text-[10px] font-black text-emerald-500 uppercase underline">Amine B.</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-zinc-400">Plant Manager</span>
                      <span className="text-[10px] font-black text-zinc-600 uppercase italic">Pending...</span>
                    </div>
                  </div>
               </div>
            </section>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="glass p-8 rounded-3xl border-l-4 border-blue-600 space-y-6">
          <h4 className="text-lg font-black text-white uppercase tracking-tighter">Export Options</h4>
          <p className="text-xs text-zinc-500 leading-relaxed">Choose the format for final distribution. Report will be added to governance history.</p>
          
          <div className="space-y-3">
            <button 
              onClick={() => generateReport('pdf')}
              className="w-full flex items-center justify-between p-4 bg-rose-600/10 hover:bg-rose-600/20 text-rose-500 rounded-2xl border border-rose-600/20 transition-all group"
            >
              <div className="flex items-center gap-4">
                <FileDown size={20} />
                <span className="text-xs font-black uppercase tracking-widest">Download PDF</span>
              </div>
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
            
            <button 
              onClick={() => generateReport('excel')}
              className="w-full flex items-center justify-between p-4 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 rounded-2xl border border-emerald-600/20 transition-all group"
            >
              <div className="flex items-center gap-4">
                <FileSpreadsheet size={20} />
                <span className="text-xs font-black uppercase tracking-widest">Download Excel</span>
              </div>
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <button 
              onClick={() => generateReport('word')}
              className="w-full flex items-center justify-between p-4 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-2xl border border-blue-600/20 transition-all group"
            >
              <div className="flex items-center gap-4">
                <FileText size={20} />
                <span className="text-xs font-black uppercase tracking-widest">Download Word</span>
              </div>
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        <button 
          onClick={() => setStep(2)}
          className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 border border-white/5 transition-all"
        >
          Re-Configure Components
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Report Governance Center</h2>
          <p className="text-zinc-500 text-sm">Eliminate manual workload. Generate audit-ready shopfloor reports.</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-zinc-800'}`}></div>
            <div className={`w-12 h-1 ${step >= 2 ? 'bg-blue-600' : 'bg-zinc-800'}`}></div>
            <div className={`w-3 h-3 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-zinc-800'}`}></div>
            <div className={`w-12 h-1 ${step >= 3 ? 'bg-blue-600' : 'bg-zinc-800'}`}></div>
            <div className={`w-3 h-3 rounded-full ${step >= 3 ? 'bg-blue-600' : 'bg-zinc-800'}`}></div>
          </div>
          <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Step {step} of 3</span>
        </div>
      </header>

      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}

      {/* HISTORY TABLE */}
      {step === 1 && (
        <div className="space-y-4 pt-10 border-t border-white/5">
          <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] flex items-center gap-3">
            <Clock size={14} /> Report Archive & History
          </h3>
          <div className="glass rounded-3xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-900 text-zinc-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-4">Report Type</th>
                  <th className="p-4">Generation Date</th>
                  <th className="p-4">Scope</th>
                  <th className="p-4">Creator</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {history.map(entry => (
                  <tr key={entry.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4 font-bold text-zinc-200">{entry.type}</td>
                    <td className="p-4 text-zinc-400 mono">{entry.date}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-blue-600/10 text-blue-400 rounded font-bold uppercase text-[9px]">{entry.scope}</span>
                    </td>
                    <td className="p-4 text-zinc-500">{entry.creator}</td>
                    <td className="p-4 text-right">
                      <button className="p-2 text-zinc-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100">
                        <Download size={16} />
                      </button>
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
