import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { TrainingLog } from './components/TrainingLog';
import { ExerciseLibrary } from './components/ExerciseLibrary';
import { ExerciseDetail } from './components/ExerciseDetail';

function AppContent() {
  const { theme } = useApp();
  const [activeScreen, setActiveScreen] = useState<'home' | 'training' | 'exercises'>('home');
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="h-screen w-screen flex bg-white dark:bg-black text-black dark:text-white overflow-hidden">
        <Sidebar activeScreen={activeScreen} onScreenChange={setActiveScreen} />

        {activeScreen === 'home' && <Dashboard />}
        {activeScreen === 'training' && <TrainingLog />}
        {activeScreen === 'exercises' && (
          <ExerciseLibrary onExerciseSelect={setSelectedExercise} />
        )}

        <ExerciseDetail
          exerciseId={selectedExercise}
          onClose={() => setSelectedExercise(null)}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}