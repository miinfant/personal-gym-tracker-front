import { Plus, Settings, User, ChevronLeft, ChevronRight, Download, Menu } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer } from 'recharts';
import { useApp } from '../context/AppContext';
import { useState } from 'react';

export function TrainingLog() {
  const { trainingSessions, theme } = useApp();
  const [showAll, setShowAll] = useState(false);

  const intensityData = [
    { value: 72 },
    { value: 80 },
    { value: 76 },
    { value: 85 },
    { value: 90 },
    { value: 95 },
    { value: 88 },
    { value: 82 }
  ];

  const displayedSessions = showAll ? trainingSessions : trainingSessions.slice(0, 4);

  const getIntensityBars = (intensity: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <div
        key={i}
        className={`h-3 w-3 ${i < intensity ? 'bg-black dark:bg-white' : 'bg-black/20 dark:bg-white/20'}`}
      />
    ));
  };

  return (
    <div className="flex-1 bg-white dark:bg-black text-black dark:text-white">
      <div className="border-b border-[#e5e5e5] dark:border-[#1a1a1a] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <input
            type="text"
            placeholder="SEARCH_DATABASE"
            className="bg-transparent border border-[#d0d0d0] dark:border-[#2a2a2a] px-4 py-2 text-[10px] tracking-widest w-64 focus:outline-none focus:border-black/40 dark:focus:border-white/40"
          />
        </div>
        <div className="flex items-center gap-4">
          <Settings className="w-5 h-5 opacity-60 hover:opacity-100 cursor-pointer" />
          <User className="w-5 h-5 opacity-60 hover:opacity-100 cursor-pointer" />
        </div>
      </div>

      <div className="p-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="text-[10px] tracking-widest opacity-60 mb-2">■ SESSION_INTELLIGENCE</div>
            <h1 className="text-3xl tracking-wider">TRAINING_LOG</h1>
          </div>
          <button className="bg-black dark:bg-white text-white dark:text-black px-6 py-3 text-[11px] tracking-widest hover:opacity-90 transition-opacity flex items-center gap-2">
            <Plus className="w-4 h-4" />
            REGISTER NEW SESSION
          </button>
        </div>

        <div className="grid grid-cols-3 gap-6 mb-12">
          <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-6">
            <div className="text-[10px] tracking-widest opacity-60 mb-4">TOTAL_VOLUME</div>
            <div className="text-4xl tracking-tight">
              42,850<span className="text-lg ml-1 opacity-60">KG</span>
            </div>
          </div>

          <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-6">
            <div className="text-[10px] tracking-widest opacity-60 mb-4">AVG_INTENSITY</div>
            <div className="text-4xl tracking-tight mb-4">
              84<span className="text-lg ml-1 opacity-60">% BPM_MAX</span>
            </div>
            <ResponsiveContainer width="100%" height={60}>
              <BarChart data={intensityData}>
                <Bar dataKey="value" fill={theme === 'dark' ? '#ffffff' : '#000000'} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-6">
            <div className="text-[10px] tracking-widest opacity-60 mb-4">OPERATOR_UPTIME</div>
            <div className="text-4xl tracking-tight">
              12.4<span className="text-lg ml-1 opacity-60">HRS_WK</span>
            </div>
          </div>
        </div>

        <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a]">
          <div className="border-b border-[#1a1a1a] p-6 flex items-center justify-between">
            <div className="text-[10px] tracking-widest opacity-60">CHRONOLOGICAL_DATA_STREAM</div>
            <div className="flex items-center gap-4">
              <Menu className="w-4 h-4 opacity-60" />
              <Download className="w-4 h-4 opacity-60" />
            </div>
          </div>

          <div className="border-b border-[#e5e5e5] dark:border-[#1a1a1a] px-6 py-4 grid grid-cols-6 gap-4 text-[9px] tracking-widest opacity-60">
            <div>SESSION_ID</div>
            <div>TIMESTAMP</div>
            <div>TARGET_GROUP</div>
            <div>DURATION</div>
            <div>INTENSITY</div>
            <div>ACTION</div>
          </div>

          {displayedSessions.map((session) => (
            <div
              key={session.id}
              className="border-b border-[#1a1a1a] px-6 py-6 grid grid-cols-6 gap-4 text-[10px] tracking-widest hover:bg-white/5 transition-colors"
            >
              <div>#{session.id}</div>
              <div className="opacity-60">{new Date(session.timestamp).toLocaleDateString('en-GB').replace(/\//g, '_')}</div>
              <div>{session.targetGroup}</div>
              <div>{session.duration} MIN</div>
              <div className="flex gap-1">
                {getIntensityBars(session.intensity)}
              </div>
              <div className="opacity-60">→</div>
            </div>
          ))}

          <div className="p-6 flex items-center justify-between text-[9px] tracking-widest opacity-60">
            <div>SHOWING {displayedSessions.length} OF {trainingSessions.length} SESSIONS</div>
            <div className="flex items-center gap-4">
              <button onClick={() => setShowAll(!showAll)} className="hover:text-white">
                {showAll ? 'SHOW LESS' : 'LOAD MORE'}
              </button>
              <div className="flex gap-2">
                <button className="hover:text-white">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-white">PREV</span>
                <span className="mx-2">NEXT</span>
                <button className="hover:text-white">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-[#f5f5f5] dark:bg-[#0a0a0a] border-l-2 border-black dark:border-white p-6">
          <div className="text-[10px] tracking-widest mb-2">SYSTEM NOTICE</div>
          <div className="text-[11px] leading-relaxed opacity-80">
            Your current training volume is 12% higher than your previous 30-day average.
            Ensure adequate recovery protocols are initialized to prevent mechanical failure.
          </div>
        </div>
      </div>
    </div>
  );
}
