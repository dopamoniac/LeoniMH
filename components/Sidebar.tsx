
import React from 'react';
import { 
  LayoutDashboard, 
  BarChart3, 
  AlertTriangle, 
  Lightbulb, 
  GitBranch, 
  Briefcase, 
  FileText, 
  Share2, 
  Settings,
  Factory
} from 'lucide-react';
import { Lang, useTranslate } from '../utils/translations';

interface SidebarProps {
  activeView: string;
  onSetView: (view: string) => void;
  lang: Lang;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onSetView, lang }) => {
  const t = useTranslate(lang);

  const menuItems = [
    { id: 'war-room', label: t('war-room'), icon: LayoutDashboard },
    { id: 'kpi-studio', label: t('kpi-studio'), icon: BarChart3 },
    { id: 'abnormality', label: t('abnormality'), icon: AlertTriangle },
    { id: 'ci-hub', label: t('ci-hub'), icon: Lightbulb },
    { id: 'vsm-studio', label: t('vsm-studio'), icon: GitBranch },
    { id: 'projects', label: t('projects'), icon: Briefcase },
    { id: 'reports', label: t('reports'), icon: FileText },
    { id: 'files', label: t('files'), icon: Share2 },
    { id: 'admin', label: t('admin'), icon: Settings },
  ];

  return (
    <aside className={`w-64 glass flex flex-col h-full z-20 ${lang === 'ar' ? 'border-l' : 'border-r'} border-white/5`}>
      <div className="p-6 border-b border-white/5 flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-lg">
          <Factory size={20} className="text-white" />
        </div>
        <div>
          <h1 className="font-bold text-sm leading-tight text-white">LEONI MH</h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Menzel Hayet</p>
        </div>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            id={`sidebar-${item.id}`}
            onClick={() => onSetView(item.id)}
            className={`w-full flex items-center gap-3 px-6 py-3 text-sm transition-all ${
              activeView === item.id 
                ? 'bg-blue-600/10 text-blue-400 border-r-2 border-blue-500' 
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-white">AM</div>
          <div>
            <p className="text-xs font-medium text-white">{t('director')}</p>
            <p className="text-[10px] text-zinc-500">Menzel Hayet TN</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
