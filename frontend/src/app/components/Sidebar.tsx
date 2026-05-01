import { LayoutGrid, Dumbbell, Database, LogOut } from 'lucide-react';

interface SidebarProps {
  activeScreen: 'home' | 'training' | 'exercises';
  onScreenChange: (screen: 'home' | 'training' | 'exercises') => void;
}

export function Sidebar({ activeScreen, onScreenChange }: SidebarProps) {
  return (
    <div className="w-[220px] bg-white dark:bg-black text-black dark:text-white border-r border-[#e5e5e5] dark:border-[#1a1a1a] flex flex-col">
      <div className="p-6 border-b border-[#e5e5e5] dark:border-[#1a1a1a]">
        <div className="text-[10px] tracking-widest mb-1 opacity-60">OPERATOR_01</div>
        <div className="text-[9px] tracking-widest opacity-40">ELITE_STATUS</div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        <button
          onClick={() => onScreenChange('home')}
          className={`w-full flex items-center gap-3 px-4 py-3 text-[11px] tracking-widest transition-colors ${
            activeScreen === 'home'
              ? 'bg-black dark:bg-white text-white dark:text-black'
              : 'text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          HOME
        </button>

        <button
          onClick={() => onScreenChange('training')}
          className={`w-full flex items-center gap-3 px-4 py-3 text-[11px] tracking-widest transition-colors ${
            activeScreen === 'training'
              ? 'bg-black dark:bg-white text-white dark:text-black'
              : 'text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <Dumbbell className="w-4 h-4" />
          TRAINING
        </button>

        <button
          onClick={() => onScreenChange('exercises')}
          className={`w-full flex items-center gap-3 px-4 py-3 text-[11px] tracking-widest transition-colors ${
            activeScreen === 'exercises'
              ? 'bg-black dark:bg-white text-white dark:text-black'
              : 'text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <Database className="w-4 h-4" />
          EXERCISES
        </button>
      </nav>

      <div className="p-4 border-t border-[#e5e5e5] dark:border-[#1a1a1a]">
        <button className="w-full flex items-center gap-3 px-4 py-3 text-[11px] tracking-widest text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
          <LogOut className="w-4 h-4" />
          LOGOUT
        </button>
      </div>
    </div>
  );
}
