import { Settings, User } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer } from 'recharts';
import { useApp } from '../context/AppContext';

export function Dashboard() {
  const { dailySteps, height, weight, toggleTheme, theme } = useApp();

  const activityData = [
    { day: 'M', past: 30, current: 0 },
    { day: 'T', past: 40, current: 0 },
    { day: 'W', past: 45, current: 70 },
    { day: 'Th', past: 50, current: 0 },
    { day: 'F', past: 60, current: 85 },
    { day: 'S', past: 70, current: 0 },
    { day: 'Su', past: 45, current: 100 },
    { day: 'M', past: 50, current: 0 },
    { day: 'T', past: 55, current: 0 },
    { day: 'W', past: 65, current: 0 },
    { day: 'Th', past: 75, current: 95 },
    { day: 'F', past: 80, current: 110 },
    { day: 'S', past: 90, current: 0 },
    { day: 'Su', past: 55, current: 0 },
  ];

  return (
    <div className="flex-1 bg-white dark:bg-black text-black dark:text-white">
      <div className="border-b border-[#e5e5e5] dark:border-[#1a1a1a] px-6 py-4 flex items-center justify-end gap-4">
        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-white/5 transition-colors"
        >
          <Settings className="w-5 h-5" />
        </button>
        <button className="p-2 hover:bg-white/5 transition-colors">
          <User className="w-5 h-5" />
        </button>
      </div>

      <div className="p-12">
        <div className="mb-8">
          <h1 className="text-5xl tracking-wider mb-2">DASHBOARD</h1>
          <div className="flex items-center gap-2 text-[10px] tracking-widest opacity-60">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            SYSTEM_READY // BIOMETRIC_SYNCED
          </div>
        </div>

        <div className="mb-12 bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="text-[10px] tracking-widest opacity-60">ACTIVITY_PROGRESS_LATEST_24H</div>
            <div className="text-[9px] tracking-widest opacity-40">
              INTENSITY: 84% <span className="ml-4">VOL: 32.4k</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={activityData} barGap={4}>
              <Bar dataKey="past" fill={theme === 'dark' ? '#2a2a2a' : '#d0d0d0'} radius={[2, 2, 0, 0]} />
              <Bar dataKey="current" fill={theme === 'dark' ? '#ffffff' : '#000000'} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[10px] tracking-widest opacity-60">DAILY_STEPS</div>
              <div className="text-[9px] tracking-widest opacity-40">↑ 12.4%</div>
            </div>
            <div className="text-5xl tracking-tight mb-4">
              {dailySteps.toLocaleString()}
            </div>
            <div className="h-2 bg-[#e5e5e5] dark:bg-[#1a1a1a]">
              <div className="h-full bg-black dark:bg-white" style={{ width: '68%' }}></div>
            </div>
          </div>

          <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[10px] tracking-widest opacity-60">HEIGHT</div>
              <div className="text-[9px] tracking-widest opacity-40">—</div>
            </div>
            <div className="text-5xl tracking-tight mb-2">
              {height}<span className="text-2xl ml-1">CM</span>
            </div>
            <div className="text-[9px] tracking-widest opacity-40 mt-4">
              STATIC_METRIC // LAST_VERIFIED_DEPL1
            </div>
          </div>

          <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[10px] tracking-widest opacity-60">WEIGHT</div>
              <div className="text-[9px] tracking-widest opacity-40">□</div>
            </div>
            <div className="text-5xl tracking-tight mb-2">
              {weight}<span className="text-2xl ml-1">KG</span>
            </div>
            <div className="text-[9px] tracking-widest opacity-40 mt-4">
              TREND: STABLE // -0.4KG_1M
            </div>
          </div>
        </div>

        <div className="mt-12 text-[9px] tracking-widest opacity-30 text-center">
          SECURE_LINK // ENCRYPTED_STREAM // UTC_{new Date().toISOString().split('T')[0].replace(/-/g, '')}
        </div>
      </div>
    </div>
  );
}
