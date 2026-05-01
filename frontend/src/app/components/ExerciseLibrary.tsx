import { Plus, Search, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useState } from 'react';

interface ExerciseLibraryProps {
  onExerciseSelect: (exerciseId: string) => void;
}

export function ExerciseLibrary({ onExerciseSelect }: ExerciseLibraryProps) {
  const { exercises } = useApp();
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL_MODS');
  const [showAll, setShowAll] = useState(false);

  const filters = ['ALL_MODS', 'CHEST', 'BACK', 'LEGS', 'SHOULDERS', 'ARMS'];

  const filteredExercises = selectedFilter === 'ALL_MODS'
    ? exercises
    : exercises.filter(ex => ex.category === selectedFilter);

  const displayedExercises = showAll ? filteredExercises : filteredExercises.slice(0, 12);

  return (
    <div className="flex-1 bg-white dark:bg-black text-black dark:text-white overflow-y-auto">
      <div className="border-b border-[#e5e5e5] dark:border-[#1a1a1a] px-6 py-4 flex items-center justify-between sticky top-0 bg-white dark:bg-black z-10">
        <div className="text-[11px] tracking-widest opacity-60">OPERATOR_01</div>
        <div className="text-[9px] tracking-widest opacity-40">ELITE_STATUS</div>
      </div>

      <div className="p-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="text-[10px] tracking-widest opacity-60 mb-2">■ TRAINING_REPOSITORY_2.0</div>
            <h1 className="text-3xl tracking-wider">EXERCISE_LIB</h1>
          </div>
          <button className="bg-black dark:bg-white text-white dark:text-black px-6 py-3 text-[11px] tracking-widest hover:opacity-90 transition-opacity flex items-center gap-2">
            <Plus className="w-4 h-4" />
            ADD NEW EXERCISE
          </button>
        </div>

        <div className="flex gap-3 mb-8">
          {filters.map(filter => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-4 py-2 text-[10px] tracking-widest border transition-colors ${
                selectedFilter === filter
                  ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                  : 'bg-transparent text-black dark:text-white border-black/20 dark:border-white/20 hover:border-black/40 dark:hover:border-white/40'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-6 mb-8">
          {displayedExercises.map((exercise) => (
            <button
              key={exercise.id}
              onClick={() => onExerciseSelect(exercise.id)}
              className="bg-[#f5f5f5] dark:bg-[#0a0a0a] border border-[#e5e5e5] dark:border-[#1a1a1a] p-6 text-left hover:border-black/40 dark:hover:border-white/40 transition-colors group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="text-[9px] tracking-widest opacity-60">
                  {exercise.category} → {exercise.muscleGroup}
                </div>
                <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              <h3 className="text-base tracking-wider mb-4">{exercise.name}</h3>

              <div className="flex items-center justify-between text-[9px] tracking-widest">
                <div>
                  <div className="opacity-60 mb-1">TYPE</div>
                  <div>{exercise.type}</div>
                </div>
                <div className="text-right">
                  <div className="opacity-60 mb-1">DIFFICULTY</div>
                  <div>{exercise.difficulty}</div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {!showAll && filteredExercises.length > 12 && (
          <div className="text-center">
            <button
              onClick={() => setShowAll(true)}
              className="border border-black/20 dark:border-white/20 px-8 py-3 text-[10px] tracking-widest hover:border-black/60 dark:hover:border-white/60 transition-colors"
            >
              LOAD_OLDER_EXERCISES
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
