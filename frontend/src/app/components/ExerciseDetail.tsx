import { X } from 'lucide-react';
import { useApp, Exercise } from '../context/AppContext';
import { BarChart, Bar, ResponsiveContainer, XAxis } from 'recharts';
import { useState } from 'react';

interface ExerciseDetailProps {
  exerciseId: string | null;
  onClose: () => void;
}

export function ExerciseDetail({ exerciseId, onClose }: ExerciseDetailProps) {
  const { exercises, theme } = useApp();
  const [showAllSets, setShowAllSets] = useState(false);

  if (!exerciseId) return null;

  const exercise = exercises.find(ex => ex.id === exerciseId);
  if (!exercise) return null;

  const currentWeight = exercise.sets.length > 0
    ? Math.max(...exercise.sets.map(s => s.weight))
    : 160;

  const totalVolume = exercise.sets.reduce((acc, set) => acc + (set.weight * set.reps), 0);

  const progressData = [
    { month: 'O', value: 140 },
    { month: 'N', value: 145 },
    { month: 'D', value: 148 },
    { month: 'J', value: 150 },
    { month: 'F', value: 152 },
    { month: 'M', value: 155 },
    { month: 'A', value: 157 },
    { month: 'M', value: 158 },
    { month: 'J', value: 160 },
    { month: 'J', value: 160, highlight: true },
    { month: 'A', value: 0 },
    { month: 'S', value: 0 }
  ];

  const displayedSets = showAllSets ? exercise.sets : exercise.sets.slice(0, 3);

  return (
    <>
      {exerciseId && (
        <div
          className="fixed inset-0 bg-black/50 dark:bg-black/70 z-40 transition-opacity duration-300"
          onClick={onClose}
        />
      )}
      <div
        className={`fixed top-0 right-0 h-full w-[600px] bg-white dark:bg-black text-black dark:text-white border-l border-[#e5e5e5] dark:border-[#1a1a1a] transform transition-transform duration-300 z-50 ${
          exerciseId ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
      <div className="h-full flex flex-col">
        <div className="border-b border-[#e5e5e5] dark:border-[#1a1a1a] p-6 flex items-center justify-between">
          <div className="text-[10px] tracking-widest opacity-60">METRICS // DATABASE</div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          <h2 className="text-2xl tracking-wider mb-6">{exercise.name}</h2>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-4">
              <div className="text-[9px] tracking-widest opacity-60 mb-2">CURRENT_PR</div>
              <div className="text-3xl tracking-tight">{currentWeight}KG</div>
            </div>
            <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-4">
              <div className="text-[9px] tracking-widest opacity-60 mb-2">TOTAL_VOL</div>
              <div className="text-3xl tracking-tight">{totalVolume.toLocaleString()}KG</div>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[10px] tracking-widest opacity-60">HISTORICAL_PROGRESS</div>
              <div className="text-[9px] tracking-widest opacity-40">OCT_2023 — JAN_2024</div>
            </div>
            <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-6">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={progressData}>
                  <XAxis
                    dataKey="month"
                    tick={{ fill: theme === 'dark' ? '#666' : '#999', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Bar
                    dataKey="value"
                    fill={theme === 'dark' ? '#2a2a2a' : '#d0d0d0'}
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey={(entry) => entry.highlight ? entry.value : 0}
                    fill={theme === 'dark' ? '#ffffff' : '#000000'}
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[10px] tracking-widest opacity-60">PAST_SETS</div>
              {exercise.sets.length > 3 && (
                <button
                  onClick={() => setShowAllSets(!showAllSets)}
                  className="text-[9px] tracking-widest opacity-60 hover:opacity-100"
                >
                  {showAllSets ? 'HIDE' : 'VIEW_ALL_HISTORY'}
                </button>
              )}
            </div>

            {displayedSets.length > 0 ? (
              <div className="space-y-2">
                {displayedSets.map((set, idx) => (
                  <div
                    key={idx}
                    className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-4 flex items-center justify-between text-[10px] tracking-widest"
                  >
                    <div className="opacity-60">{set.date}</div>
                    <div className="flex items-center gap-8">
                      <div>
                        <span className="opacity-60 mr-2">PESO</span>
                        {set.weight} KG
                      </div>
                      <div>
                        <span className="opacity-60 mr-2">REPS</span>
                        {set.reps}
                      </div>
                      <div>
                        <span className="opacity-60 mr-2">RIR</span>
                        {set.rir}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-8 text-center text-[10px] tracking-widest opacity-60">
                NO_DATA_AVAILABLE // START_LOGGING_SETS
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="border border-black/20 dark:border-white/20 px-6 py-4 text-[10px] tracking-widest hover:border-black/60 dark:hover:border-white/60 transition-colors">
              EDIT EXERCISE
            </button>
            <button className="bg-black dark:bg-white text-white dark:text-black px-6 py-4 text-[10px] tracking-widest hover:opacity-90 transition-opacity">
              LOG NEW SET
            </button>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
