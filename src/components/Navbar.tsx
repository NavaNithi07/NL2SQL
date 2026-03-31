import { Database, LineChart, Code2, BookOpen, UserCircle2 } from 'lucide-react';
import type { TabType } from '../App';

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (t: TabType) => void;
}

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  return (
    <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shrink-0 z-10 sticky top-0 shadow-sm">
      {/* Left: Logo */}
      <div className="flex items-center gap-3 w-64">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white font-bold text-xl shadow-md cursor-pointer hover:shadow-lg transition-all">
          V
        </div>
        <span className="text-xl font-bold text-slate-800 tracking-tight">Vibna</span>
      </div>

      {/* Center Tabs */}
      <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shadow-inner border border-slate-200">
        <button
          onClick={() => setActiveTab('data-sources')}
          className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'data-sources'
              ? 'bg-white text-blue-600 shadow-sm ring-1 ring-slate-200/50'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
          }`}
        >
          <Database size={18} />
          Data Sources
        </button>
        <button
          onClick={() => setActiveTab('queries')}
          className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'queries'
              ? 'bg-white text-blue-600 shadow-sm ring-1 ring-slate-200/50'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
          }`}
        >
          <Code2 size={18} />
          Queries
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'analytics'
              ? 'bg-white text-blue-600 shadow-sm ring-1 ring-slate-200/50'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
          }`}
        >
          <LineChart size={18} />
          Analytics
        </button>
      </nav>

    </header>
  );
}
