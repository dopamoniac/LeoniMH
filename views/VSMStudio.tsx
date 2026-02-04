
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  ArrowRight, 
  AlertTriangle, 
  Zap, 
  Settings2, 
  Download, 
  Plus, 
  Target, 
  Layers, 
  FileText, 
  Factory, 
  Info,
  Maximize2,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  Printer,
  Minus,
  FileDown,
  X,
  MoreVertical,
  Copy,
  GripHorizontal
} from 'lucide-react';
import { VSMStep } from '../types';
import { INITIAL_VSM } from '../constants';
import { Lang } from '../utils/translations';

interface VSMContext {
  productFamily: string;
  line: string;
  demand: number; // units per day
  availableTime: number; // minutes per day
}

interface ContextMenuState {
  x: number;
  y: number;
  stepId: string;
}

interface InlineEditState {
  stepId: string;
  field: keyof VSMStep;
}

// Fix: Added Lang to VSMStudio component props
interface VSMStudioProps {
  lang: Lang;
}

export const VSMStudio: React.FC<VSMStudioProps> = ({ lang }) => {
  // --- 1. State Management ---
  const [viewMode, setViewMode] = useState<'current' | 'future'>('current');
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isPrintMode, setIsPrintMode] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [editingField, setEditingField] = useState<InlineEditState | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  
  const [context, setContext] = useState<VSMContext>(() => {
    const saved = localStorage.getItem('leoni-vsm-context');
    return saved ? JSON.parse(saved) : {
      productFamily: "Automotive Harness - VOWA 22",
      line: "L_MH_01",
      demand: 1200,
      availableTime: 450
    };
  });

  const [currentSteps, setCurrentSteps] = useState<VSMStep[]>(() => {
    const saved = localStorage.getItem('leoni-vsm-current');
    return saved ? JSON.parse(saved) : INITIAL_VSM;
  });

  const [futureSteps, setFutureSteps] = useState<VSMStep[]>(() => {
    const saved = localStorage.getItem('leoni-vsm-future');
    return saved ? JSON.parse(saved) : INITIAL_VSM;
  });

  // --- 2. Persistence ---
  useEffect(() => {
    localStorage.setItem('leoni-vsm-context', JSON.stringify(context));
    localStorage.setItem('leoni-vsm-current', JSON.stringify(currentSteps));
    localStorage.setItem('leoni-vsm-future', JSON.stringify(futureSteps));
  }, [context, currentSteps, futureSteps]);

  // --- 3. Dynamic Calculations ---
  const activeSteps = useMemo(() => viewMode === 'current' ? currentSteps : futureSteps, [viewMode, currentSteps, futureSteps]);

  const taktTime = useMemo(() => {
    if (context.demand <= 0) return 0;
    return (context.availableTime * 60) / context.demand;
  }, [context]);

  const stats = useMemo(() => {
    const vaTime = activeSteps.reduce((acc, s) => acc + s.cycleTime, 0);
    const nvaTimeMinutes = activeSteps.reduce((acc, s) => acc + (s.wip / context.demand) * context.availableTime, 0);
    const leadTimeMinutes = (vaTime / 60) + nvaTimeMinutes;
    const vaRatio = leadTimeMinutes > 0 ? ((vaTime / 60) / leadTimeMinutes) * 100 : 0;
    const bottleneck = [...activeSteps].sort((a, b) => b.cycleTime - a.cycleTime)[0];
    return { vaTime, nvaTimeMinutes, leadTimeMinutes, vaRatio, bottleneck };
  }, [activeSteps, context]);

  const selectedStep = useMemo(() => activeSteps.find(s => s.id === selectedStepId), [activeSteps, selectedStepId]);

  // --- 4. Handlers ---
  const handleZoom = (delta: number) => setZoom(prev => Math.min(2.5, Math.max(0.4, prev + delta)));
  
  const updateStep = (id: string, updates: Partial<VSMStep>) => {
    if (viewMode === 'current') return;
    setFutureSteps(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteStep = (id: string) => {
    if (viewMode === 'current') return;
    if (confirm("Delete this process step? This affects VSM calculations.")) {
      setFutureSteps(prev => prev.filter(s => s.id !== id));
      setSelectedStepId(null);
      setIsPanelOpen(false);
    }
  };

  const duplicateStep = (id: string) => {
    if (viewMode === 'current') return;
    const stepToCopy = activeSteps.find(s => s.id === id);
    if (!stepToCopy) return;
    const newStep = { ...stepToCopy, id: 'v-' + Date.now(), name: stepToCopy.name + ' (Copy)' };
    const idx = activeSteps.findIndex(s => s.id === id);
    const updated = [...activeSteps];
    updated.splice(idx + 1, 0, newStep);
    setFutureSteps(updated);
  };

  // Drag and Drop Reordering
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  
  const onDragStart = (idx: number) => {
    if (viewMode === 'current') return;
    setDraggedIdx(idx);
  };

  const onDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
  };

  const onDrop = (idx: number) => {
    if (viewMode === 'current' || draggedIdx === null) return;
    const updated = [...activeSteps];
    const [movedItem] = updated.splice(draggedIdx, 1);
    updated.splice(idx, 0, movedItem);
    setFutureSteps(updated);
    setDraggedIdx(null);
  };

  const handleContextMenu = (e: React.MouseEvent, id: string) => {
    if (viewMode === 'current') return;
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, stepId: id });
  };

  const handleInlineEditComplete = (id: string, field: keyof VSMStep, value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      updateStep(id, { [field]: num });
    }
    setEditingField(null);
  };

  // --- 5. Component: Inline Input ---
  const InlineInput = ({ stepId, field, value, suffix = "" }: { stepId: string, field: keyof VSMStep, value: number, suffix?: string }) => {
    const isEditing = editingField?.stepId === stepId && editingField?.field === field;
    if (isEditing && viewMode === 'future') {
      return (
        <input 
          autoFocus
          className="bg-blue-600/20 text-blue-400 font-black mono outline-none border-b border-blue-500 w-16 px-1 text-center"
          defaultValue={value}
          onBlur={(e) => handleInlineEditComplete(stepId, field, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleInlineEditComplete(stepId, field, e.currentTarget.value);
            if (e.key === 'Escape') setEditingField(null);
          }}
        />
      );
    }
    return (
      <span 
        onDoubleClick={() => viewMode === 'future' && setEditingField({ stepId, field })}
        className={`font-black mono transition-all ${viewMode === 'future' ? 'cursor-edit hover:text-blue-400' : ''}`}
      >
        {value}{suffix}
      </span>
    );
  };

  return (
    <div 
      className={`flex flex-col h-full animate-in fade-in duration-500 overflow-hidden relative ${isPrintMode ? 'bg-white text-black p-0' : 'bg-[#0a0a0c] text-zinc-300'}`}
      onClick={() => {
        setContextMenu(null);
      }}
    >
      
      {/* 1. COMPACT PROFESSIONAL HEADER */}
      <div className={`shrink-0 flex justify-between items-center px-8 py-4 border-b border-white/5 ${isPrintMode ? 'hidden' : 'bg-black/40 backdrop-blur-md'}`}>
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <h1 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-2">
              <Layers size={18} className="text-blue-500" /> VSM Studio
            </h1>
            <div className="flex items-center gap-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              <span>{context.productFamily}</span>
              <div className="w-1 h-1 bg-zinc-700 rounded-full"></div>
              <span>{context.line}</span>
            </div>
          </div>
          
          <div className="h-8 w-[1px] bg-white/10"></div>

          <div className="flex gap-1 bg-zinc-900 rounded-xl p-1 border border-white/5">
            <button 
              onClick={() => setViewMode('current')}
              className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${viewMode === 'current' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Current
            </button>
            <button 
              onClick={() => setViewMode('future')}
              className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${viewMode === 'future' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Future
            </button>
          </div>
        </div>

        <div className="flex items-center gap-10">
          <div className="flex gap-8 text-right">
            <div>
              <p className="text-[9px] font-black opacity-50 uppercase mb-0.5">Takt Time</p>
              <p className="text-sm font-black mono text-white">{taktTime.toFixed(1)}s</p>
            </div>
            <div>
              <p className="text-[9px] font-black opacity-50 uppercase mb-0.5">Lead Time</p>
              <p className="text-sm font-black mono text-amber-500">{stats.leadTimeMinutes.toFixed(1)}m</p>
            </div>
            <div>
              <p className="text-[9px] font-black opacity-50 uppercase mb-0.5">VA Ratio</p>
              <p className="text-sm font-black mono text-emerald-500">{stats.vaRatio.toFixed(1)}%</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => handleZoom(-0.1)} className="p-2 text-zinc-500 hover:text-white"><Minus size={16}/></button>
            <button onClick={() => handleZoom(0.1)} className="p-2 text-zinc-500 hover:text-white"><Plus size={16}/></button>
            <button onClick={() => window.print()} className="p-2 text-zinc-500 hover:text-white"><Printer size={16}/></button>
            <button onClick={() => setIsPrintMode(true)} className="p-2 text-zinc-500 hover:text-white"><FileDown size={16}/></button>
          </div>
        </div>
      </div>

      {/* 2. MAIN CANVAS WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        
        <div className={`flex-1 overflow-auto custom-scrollbar p-12 transition-all duration-300 ${isPanelOpen ? 'mr-[400px]' : 'mr-0'}`}>
          <div 
            className="inline-flex flex-col gap-16 min-w-full origin-top-left transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          >
            {/* VSM STEPS FLOW (1.7X LARGER) */}
            <div className="flex items-center gap-2 py-20 px-8 relative">
              {activeSteps.map((step, idx) => {
                const isBottleneck = step.cycleTime > taktTime;
                const isGlobalBottleneck = stats.bottleneck && step.id === stats.bottleneck.id;
                const capacity = step.cycleTime > 0 ? (context.availableTime * 60) / step.cycleTime : 0;
                const saturation = capacity > 0 ? (context.demand / capacity) * 100 : 0;

                return (
                  <React.Fragment key={step.id}>
                    {/* WIP SEGMENT */}
                    <div className="flex flex-col items-center gap-3 shrink-0">
                      <div className="relative w-24 h-20 flex items-center justify-center group">
                        <div className={`absolute inset-0 clip-triangle transition-all ${step.wip > 500 ? 'bg-amber-500/20 border-2 border-amber-500/40' : 'bg-zinc-800 border border-white/10'} group-hover:scale-110`}></div>
                        <InlineInput stepId={step.id} field="wip" value={step.wip} />
                      </div>
                      <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">WIP STOCK</span>
                    </div>

                    {/* PROCESS BLOCK */}
                    <div 
                      draggable={viewMode === 'future'}
                      onDragStart={() => onDragStart(idx)}
                      onDragOver={(e) => onDragOver(e, idx)}
                      onDrop={() => onDrop(idx)}
                      onContextMenu={(e) => handleContextMenu(e, step.id)}
                      onClick={() => {
                        setSelectedStepId(step.id);
                        setIsPanelOpen(true);
                      }}
                      className={`w-80 shrink-0 flex flex-col gap-6 p-8 rounded-[40px] border-2 transition-all relative cursor-pointer active:scale-95 group ${
                        selectedStepId === step.id ? 'bg-blue-600/10 border-blue-500 shadow-[0_0_50px_rgba(59,130,246,0.15)] scale-[1.02]' : 
                        isGlobalBottleneck ? 'bg-rose-500/10 border-rose-500 shadow-[0_0_50px_rgba(244,63,94,0.15)]' :
                        'bg-zinc-900/60 border-white/5 hover:border-white/20'
                      }`}
                    >
                      {isGlobalBottleneck && (
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-rose-600 text-white rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg">
                          <AlertTriangle size={10} /> Constraint
                        </div>
                      )}
                      
                      <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity">
                         <GripHorizontal size={14} className="text-zinc-600" />
                      </div>

                      <div className="flex justify-between items-start">
                        <h4 className="text-base font-black uppercase tracking-tighter truncate w-4/5">{step.name}</h4>
                        <div className="p-2 bg-black/20 rounded-2xl text-zinc-500">
                           <Factory size={18} />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Cycle Time</p>
                          <div className={`text-xl font-black ${isBottleneck ? 'text-rose-500' : 'text-emerald-500'}`}>
                            <InlineInput stepId={step.id} field="cycleTime" value={step.cycleTime} suffix="s" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Changeover</p>
                          <div className="text-xl font-black text-white">
                            <InlineInput stepId={step.id} field="changeover" value={step.changeover} suffix="m" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Availability</p>
                          <div className={`text-xl font-black ${step.uptime < 90 ? 'text-amber-500' : 'text-zinc-300'}`}>
                             <InlineInput stepId={step.id} field="uptime" value={step.uptime} suffix="%" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Saturation</p>
                          <p className={`text-xl font-black ${saturation > 95 ? 'text-rose-500' : 'text-zinc-500'}`}>{saturation.toFixed(0)}%</p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[10px] font-black uppercase text-zinc-600">
                        <span>HC: <span className="text-white">{step.operators}</span></span>
                        <span>Unit: {idx + 1}</span>
                      </div>
                    </div>

                    {idx < activeSteps.length - 1 && (
                      <div className="flex flex-col items-center gap-2 px-4 shrink-0 opacity-20">
                        <ArrowRight size={32} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
              
              {viewMode === 'future' && (
                <button 
                  onClick={() => {
                    const newStep: VSMStep = { id: 'v-'+Date.now(), name: 'New Process', cycleTime: 10, changeover: 0, uptime: 100, scrap: 0, wip: 0, operators: 1 };
                    setFutureSteps([...futureSteps, newStep]);
                  }}
                  className="w-80 h-full min-h-[300px] shrink-0 border-2 border-dashed border-white/10 rounded-[40px] flex flex-col items-center justify-center text-zinc-700 hover:text-blue-500 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group"
                >
                   <Plus size={40} className="mb-4 group-hover:scale-125 transition-transform" />
                   <span className="text-xs font-black uppercase tracking-widest">Append Station</span>
                </button>
              )}
            </div>

            {/* TIMELINE LADDER (COMPACT & CLEAN) */}
            <div className="px-12 pb-20">
               <div className="w-full h-32 flex items-end border-t-2 border-zinc-800">
                  {activeSteps.map((step) => {
                    const nvaMin = (step.wip / context.demand) * context.availableTime;
                    return (
                      <div key={step.id} className="flex-1 flex h-full">
                        <div className="flex-1 flex flex-col items-center justify-start pt-4">
                           <span className="text-[10px] font-black mono text-amber-500/60">{nvaMin.toFixed(1)}m</span>
                           <div className="w-px h-full mt-2 bg-zinc-800/40 border-r border-dashed border-white/5"></div>
                        </div>
                        <div className="flex-1 flex flex-col items-center justify-end">
                           <div className="w-full bg-emerald-500/10 border-x border-emerald-500/20 h-12 relative flex items-center justify-center group">
                              <span className="text-[10px] font-black mono text-emerald-500">{step.cycleTime}s</span>
                              <div className="absolute -top-4 w-full h-1 bg-emerald-500/0 group-hover:bg-emerald-500/40 transition-all"></div>
                           </div>
                        </div>
                      </div>
                    );
                  })}
               </div>
            </div>
          </div>
        </div>

        {/* 3. COLLAPSIBLE ENGINEERING DRAWER */}
        <div className={`fixed top-16 right-0 bottom-0 w-[400px] bg-[#0d0d0f] border-l border-white/10 shadow-[-20px_0_50px_rgba(0,0,0,0.5)] z-40 transition-transform duration-300 transform ${isPanelOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="h-full flex flex-col p-10 overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-xl font-black text-white uppercase tracking-tighter">Engineering</h3>
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Parameter Validation</p>
              </div>
              <button 
                onClick={() => setIsPanelOpen(false)}
                className="p-3 bg-white/5 rounded-2xl hover:bg-rose-600 hover:text-white transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {selectedStep ? (
              <div className="space-y-8 animate-in slide-in-from-right-4">
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Process Label</label>
                    <input 
                      type="text" 
                      readOnly={viewMode === 'current'}
                      value={selectedStep.name}
                      onChange={e => updateStep(selectedStep.id, { name: e.target.value })}
                      className={`w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm font-bold text-white outline-none focus:border-blue-500 ${viewMode === 'current' ? 'opacity-40 cursor-not-allowed' : ''}`} 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Cycle Time (s)</label>
                      <input 
                        type="number" 
                        readOnly={viewMode === 'current'}
                        value={selectedStep.cycleTime}
                        onChange={e => updateStep(selectedStep.id, { cycleTime: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-xl font-black text-blue-400 mono outline-none" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">WIP Units</label>
                      <input 
                        type="number" 
                        readOnly={viewMode === 'current'}
                        value={selectedStep.wip}
                        onChange={e => updateStep(selectedStep.id, { wip: parseInt(e.target.value) || 0 })}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-xl font-black text-amber-500 mono outline-none" 
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-6 border-t border-white/5">
                    <div className="flex justify-between items-center">
                       <span className="text-[11px] font-bold text-zinc-400 uppercase">Headcount</span>
                       <div className="flex items-center gap-4">
                         <button 
                           disabled={viewMode === 'current'}
                           onClick={() => updateStep(selectedStep.id, { operators: Math.max(0, selectedStep.operators - 1) })}
                           className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center"
                         >-</button>
                         <span className="text-sm font-black text-white w-4 text-center">{selectedStep.operators}</span>
                         <button 
                           disabled={viewMode === 'current'}
                           onClick={() => updateStep(selectedStep.id, { operators: selectedStep.operators + 1 })}
                           className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center"
                         >+</button>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-blue-600/5 border border-blue-500/20 rounded-[32px] space-y-4">
                  <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                    <Zap size={12} /> System Calculation
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">Hourly Capacity:</span>
                      <span className="font-black text-white">{Math.floor(3600 / selectedStep.cycleTime)} Units/H</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">Saturation Index:</span>
                      <span className={`font-black ${ (context.demand / ((context.availableTime * 60) / selectedStep.cycleTime)) > 0.95 ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {((context.demand / ((context.availableTime * 60) / selectedStep.cycleTime)) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {viewMode === 'future' && (
                  <button 
                    onClick={() => deleteStep(selectedStep.id)}
                    className="w-full py-4 border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 mt-auto"
                  >
                    <Trash2 size={14} /> Remove Process Step
                  </button>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center opacity-20">
                <Info size={40} className="mb-4" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em]">Select step to edit parameters</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. CUSTOM CONTEXT MENU */}
      {contextMenu && (
        <div 
          className="fixed z-[100] w-48 bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden py-2"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            onClick={() => {
              setSelectedStepId(contextMenu.stepId);
              setIsPanelOpen(true);
              setContextMenu(null);
            }}
            className="w-full px-4 py-2.5 text-left text-[11px] font-bold text-zinc-300 hover:bg-blue-600 hover:text-white transition-colors flex items-center gap-3"
          >
            <Edit3 size={14} /> Edit Parameters
          </button>
          <button 
            onClick={() => {
              duplicateStep(contextMenu.stepId);
              setContextMenu(null);
            }}
            className="w-full px-4 py-2.5 text-left text-[11px] font-bold text-zinc-300 hover:bg-blue-600 hover:text-white transition-colors flex items-center gap-3"
          >
            <Copy size={14} /> Duplicate Step
          </button>
          <div className="h-[1px] bg-white/5 my-2"></div>
          <button 
            onClick={() => {
              deleteStep(contextMenu.stepId);
              setContextMenu(null);
            }}
            className="w-full px-4 py-2.5 text-left text-[11px] font-bold text-rose-500 hover:bg-rose-600 hover:text-white transition-colors flex items-center gap-3"
          >
            <Trash2 size={14} /> Delete Process
          </button>
        </div>
      )}

      {/* 5. OVERLAYS (EXPORT/PRINT) */}
      {isPrintMode && (
        <div className="fixed inset-0 z-[200] bg-zinc-950 flex flex-col p-10 animate-in fade-in zoom-in-95">
           <div className="flex justify-between items-center mb-10 pb-6 border-b border-white/5">
              <h2 className="text-xl font-black text-white uppercase">Exporting Engineering Document...</h2>
              <button onClick={() => setIsPrintMode(false)} className="p-3 bg-white/5 rounded-full hover:bg-rose-600 transition-all"><X size={24}/></button>
           </div>
           <div className="flex-1 bg-white rounded-lg shadow-2xl overflow-auto p-12 text-black flex flex-col gap-10">
              {/* Simplified Print Content */}
              <div className="flex justify-between items-end border-b-4 border-black pb-6">
                 <div>
                   <h1 className="text-4xl font-black uppercase tracking-tighter">Value Stream Map Analysis</h1>
                   <p className="font-bold text-zinc-500 uppercase tracking-[0.2em]">{context.productFamily} • {context.line}</p>
                 </div>
                 <div className="text-right">
                    <p className="font-black text-sm uppercase">Rev: 1.04_MH_2024</p>
                    <p className="font-black text-zinc-400 text-xs">Date: {new Date().toLocaleDateString()}</p>
                 </div>
              </div>
              <div className="grid grid-cols-4 gap-4 border-b-2 border-zinc-200 pb-10">
                 <div className="bg-zinc-50 p-6 rounded-xl">
                   <p className="text-[10px] font-black text-zinc-400 uppercase mb-2">Lead Time</p>
                   <p className="text-2xl font-black">{stats.leadTimeMinutes.toFixed(1)}m</p>
                 </div>
                 <div className="bg-zinc-50 p-6 rounded-xl">
                   <p className="text-[10px] font-black text-zinc-400 uppercase mb-2">Takt Time</p>
                   <p className="text-2xl font-black">{taktTime.toFixed(1)}s</p>
                 </div>
                 <div className="bg-zinc-50 p-6 rounded-xl">
                   <p className="text-[10px] font-black text-zinc-400 uppercase mb-2">VA Ratio</p>
                   <p className="text-2xl font-black">{stats.vaRatio.toFixed(1)}%</p>
                 </div>
                 <div className="bg-black text-white p-6 rounded-xl">
                   <p className="text-[10px] font-black text-zinc-500 uppercase mb-2">Status</p>
                   <p className="text-2xl font-black uppercase tracking-widest">{viewMode}</p>
                 </div>
              </div>
              <p className="text-center py-20 text-zinc-400 font-bold uppercase tracking-[0.3em] border-2 border-dashed border-zinc-200 rounded-3xl">Visual Map Canvas Attached in Appendix</p>
              <div className="mt-auto flex justify-between pt-10 border-t border-zinc-200 text-[10px] font-black text-zinc-400 uppercase">
                 <span>LEONI Menzel Hayet Plant</span>
                 <span>Generated by OPEX Director System</span>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .clip-triangle {
          clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
        }
        .cursor-edit {
          cursor: text;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.2);
        }
        @media print {
          .print-active { background: white !important; color: black !important; }
          .hidden-print { display: none !important; }
        }
      `}</style>
    </div>
  );
};
