
import React, { useState, useEffect, useRef } from 'react';
import { 
  Folder, 
  File, 
  FileText, 
  FileSpreadsheet, 
  Image as ImageIcon, 
  Upload, 
  Download, 
  Trash2, 
  Search, 
  ChevronLeft, 
  // Added missing ChevronRight import
  ChevronRight,
  Plus, 
  X, 
  Filter, 
  Link as LinkIcon,
  Info,
  Clock,
  User
} from 'lucide-react';
import { Lang } from '../utils/translations';

// --- Types ---

type FileType = 'pdf' | 'excel' | 'word' | 'image';
type Department = 'OPEX' | 'Production' | 'Quality' | 'Maintenance' | 'Logistics' | 'HR' | 'HSE' | 'Finance';
type LinkedType = 'KPI' | 'Project' | 'Kaizen' | 'VSM';

interface FileEntry {
  id: string;
  name: string;
  type: FileType;
  description: string;
  uploadedBy: string;
  uploadDate: string;
  department: Department;
  linkedTo?: {
    type: LinkedType;
    label: string;
  };
  size: string;
}

// Fix: Added Lang to FileSharing component props
interface FileSharingProps {
  lang: Lang;
}

// --- Mock Data ---

const INITIAL_FILES: FileEntry[] = [
  { id: 'f1', name: 'Line_05_Efficiency_Report_Q1.pdf', type: 'pdf', description: 'Monthly summary for Line 05 productivity analysis.', uploadedBy: 'Amine B.', uploadDate: '2024-05-15 14:20', department: 'OPEX', linkedTo: { type: 'KPI', label: 'Efficiency' }, size: '2.4 MB' },
  { id: 'f2', name: 'Scrap_Reduction_ActionPlan.xlsx', type: 'excel', description: 'Detailed actions for heatshrink zone optimization.', uploadedBy: 'Rim H.', uploadDate: '2024-05-20 09:45', department: 'Quality', linkedTo: { type: 'Project', label: 'Scrap Reduction' }, size: '1.1 MB' },
  { id: 'f3', name: 'Crimping_Machine_Maintenance_Log.pdf', type: 'pdf', description: 'Preventive maintenance schedule for crimping unit MH-01.', uploadedBy: 'Sami K.', uploadDate: '2024-05-21 16:30', department: 'Maintenance', linkedTo: { type: 'VSM', label: 'Crimping' }, size: '850 KB' },
];

const DEPARTMENTS: Department[] = ['OPEX', 'Production', 'Quality', 'Maintenance', 'Logistics', 'HR', 'HSE', 'Finance'];

// --- Components ---

const FileIcon = ({ type }: { type: FileType }) => {
  switch (type) {
    case 'pdf': return <FileText className="text-rose-500" size={20} />;
    case 'excel': return <FileSpreadsheet className="text-emerald-500" size={20} />;
    case 'word': return <File className="text-blue-500" size={20} />;
    case 'image': return <ImageIcon className="text-purple-500" size={20} />;
    default: return <File className="text-zinc-400" size={20} />;
  }
};

export const FileSharing: React.FC<FileSharingProps> = ({ lang }) => {
  const [files, setFiles] = useState<FileEntry[]>(() => {
    const saved = localStorage.getItem('fileSharing/files');
    return saved ? JSON.parse(saved) : INITIAL_FILES;
  });
  const [currentDept, setCurrentDept] = useState<Department | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'All' | FileType>('All');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadDept, setUploadDept] = useState<Department | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('fileSharing/files', JSON.stringify(files));
  }, [files]);

  const handleUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const fileName = (fd.get('fileName') as string) || 'document.pdf';
    
    const newFile: FileEntry = {
      id: Date.now().toString(),
      name: fileName,
      type: fileName.endsWith('.xlsx') ? 'excel' : fileName.endsWith('.docx') ? 'word' : (fileName.endsWith('.png') || fileName.endsWith('.jpg')) ? 'image' : 'pdf',
      description: fd.get('description') as string,
      uploadedBy: 'M. Amine', // Active User placeholder
      uploadDate: new Date().toLocaleString().split(',')[0] + ' ' + new Date().toLocaleTimeString().slice(0, 5),
      department: uploadDept || currentDept || 'OPEX',
      linkedTo: fd.get('linkedType') ? {
        type: fd.get('linkedType') as LinkedType,
        label: fd.get('linkedLabel') as string
      } : undefined,
      size: (Math.random() * 5 + 0.1).toFixed(1) + ' MB'
    };

    setFiles([newFile, ...files]);
    setIsUploadOpen(false);
    setUploadDept(null);
  };

  const deleteFile = (id: string) => {
    if (confirm('Are you sure you want to delete this file? This action will be logged for audit.')) {
      setFiles(files.filter(f => f.id !== id));
    }
  };

  const downloadFile = (file: FileEntry) => {
    // For demo: trigger a mock download notification
    alert(`Downloading ${file.name}... (Secure Link Active)`);
  };

  const filteredFiles = files.filter(f => 
    (!currentDept || f.department === currentDept) &&
    (searchTerm === '' || f.name.toLowerCase().includes(searchTerm.toLowerCase()) || f.description.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (filterType === 'All' || f.type === filterType)
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div className="flex items-center gap-4">
          {currentDept && (
            <button 
              onClick={() => setCurrentDept(null)}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-zinc-400 hover:text-white"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter">
              {currentDept ? `${currentDept} Repository` : 'Plant File Collaboration'}
            </h2>
            <p className="text-zinc-500 text-sm">
              {currentDept ? `Shared documentation for ${currentDept} operations.` : 'Audit-ready departmental knowledge sharing.'}
            </p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
            <input 
              type="text" 
              placeholder="Search documents..." 
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => { setUploadDept(currentDept); setIsUploadOpen(true); }}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black transition-all flex items-center gap-2 shadow-xl shadow-blue-900/20 uppercase tracking-widest"
          >
            <Upload size={14} /> Upload File
          </button>
        </div>
      </header>

      {/* DEPARTMENT FOLDERS VIEW */}
      {!currentDept && (
        <div className="grid grid-cols-4 gap-4 animate-in slide-in-from-bottom-4 duration-300">
          {DEPARTMENTS.map(dept => {
            const count = files.filter(f => f.department === dept).length;
            return (
              <button
                key={dept}
                onClick={() => setCurrentDept(dept)}
                className="glass p-6 rounded-3xl group relative overflow-hidden text-left border-2 border-transparent hover:border-blue-500/30 transition-all active:scale-[0.98]"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 -mr-12 -mt-12 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-600/10 rounded-2xl text-blue-500 group-hover:scale-110 transition-transform">
                    <Folder size={24} fill="currentColor" fillOpacity={0.2} />
                  </div>
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">{count} Files</span>
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors uppercase tracking-tighter">{dept}</h3>
                <p className="text-[10px] text-zinc-500 mt-1 uppercase font-bold tracking-widest">Repository Archive</p>
                <div className="mt-6 flex items-center gap-2 text-xs font-black text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">
                  Open Folder <ChevronRight size={14} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* FILE LIST VIEW */}
      {currentDept && (
        <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <span className="text-[10px] font-black text-zinc-500 uppercase flex items-center gap-2">
                <Filter size={12} /> Filter by Type:
              </span>
              {(['All', 'pdf', 'excel', 'word', 'image'] as const).map(t => (
                <button 
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                    filterType === t ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/10' : 'bg-white/5 text-zinc-500 hover:bg-white/10'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <p className="text-[10px] font-black text-zinc-500 uppercase">Showing {filteredFiles.length} shared documents</p>
          </div>

          <div className="glass rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-900/50 text-zinc-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-5">Document Name</th>
                  <th className="p-5">Traceability</th>
                  <th className="p-5">Linkage</th>
                  <th className="p-5">Size</th>
                  <th className="p-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredFiles.length > 0 ? filteredFiles.map(file => (
                  <tr key={file.id} className="hover:bg-white/5 transition-all group">
                    <td className="p-5 max-w-sm">
                      <div className="flex gap-4">
                        <div className="shrink-0 p-2 bg-zinc-800 rounded-xl group-hover:bg-zinc-700 transition-colors">
                          <FileIcon type={file.type} />
                        </div>
                        <div>
                          <p className="font-bold text-zinc-200 group-hover:text-white transition-colors truncate">{file.name}</p>
                          <p className="text-[10px] text-zinc-500 line-clamp-1 italic mt-1">{file.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-5">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-zinc-400">
                          <User size={12} className="text-blue-500" />
                          <span className="font-bold">{file.uploadedBy}</span>
                        </div>
                        <div className="flex items-center gap-2 text-zinc-500">
                          <Clock size={12} />
                          <span className="mono text-[10px]">{file.uploadDate}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-5">
                      {file.linkedTo ? (
                        <div className="flex items-center gap-2 px-3 py-1 bg-blue-600/10 border border-blue-500/20 rounded-full w-fit">
                          <LinkIcon size={12} className="text-blue-500" />
                          <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">{file.linkedTo.type}: {file.linkedTo.label}</span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-zinc-600 italic">No direct link</span>
                      )}
                    </td>
                    <td className="p-5 mono text-zinc-500 text-[10px] font-bold">{file.size}</td>
                    <td className="p-5 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => downloadFile(file)}
                          className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-lg transition-all"
                          title="Download"
                        >
                          <Download size={16} />
                        </button>
                        <button 
                          onClick={() => deleteFile(file.id)}
                          className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-lg transition-all"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="p-20 text-center">
                      <div className="flex flex-col items-center gap-4 text-zinc-500 opacity-50">
                        <Folder size={48} />
                        <p className="font-black uppercase tracking-widest">Repository Empty</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* UPLOAD MODAL */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setIsUploadOpen(false)}></div>
          <form 
            onSubmit={handleUpload}
            className="relative glass w-full max-w-lg rounded-[40px] p-10 border border-white/10 shadow-2xl modal-content"
          >
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Share Document</h3>
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Menzel Hayet Knowledge Base</p>
              </div>
              <button type="button" onClick={() => setIsUploadOpen(false)} className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-all">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-2">File Selector</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-white/10 rounded-3xl p-8 flex flex-col items-center gap-3 hover:bg-white/5 hover:border-blue-500/50 transition-all cursor-pointer text-zinc-500 hover:text-blue-400"
                >
                  <Upload size={32} />
                  <span className="text-xs font-bold uppercase tracking-widest">Select PDF, Excel, or Word</span>
                  <input type="file" ref={fileInputRef} className="hidden" name="file" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Mandatory Description</label>
                <textarea 
                  name="description"
                  required
                  placeholder="Explain usage and origin for audit purposes..."
                  className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm h-24 outline-none focus:ring-1 focus:ring-blue-500/50 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Destination</label>
                  <select 
                    name="uploadDept" 
                    defaultValue={uploadDept || 'OPEX'}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-xs font-bold text-white outline-none"
                  >
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Linking (Optional)</label>
                  <select 
                    name="linkedType"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-xs font-bold text-white outline-none"
                  >
                    <option value="">No Link</option>
                    <option value="KPI">Linked to KPI</option>
                    <option value="Project">Linked to Project</option>
                    <option value="Kaizen">Linked to Kaizen</option>
                    <option value="VSM">Linked to VSM</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-xl shadow-blue-900/30 transition-all active:scale-[0.98]"
              >
                Commit to Repository
              </button>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 opacity-30">
              <Info size={12} />
              <span className="text-[8px] font-black uppercase tracking-widest">Standard LEONI MH Storage Protocol Active</span>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
