/**
 * EJEMPLO DE INTEGRACIÓN CON EL BACKEND
 * 
 * Este archivo muestra cómo modificar el AppContext.tsx para usar el backend
 * en lugar de datos locales.
 * 
 * Instrucciones:
 * 1. Reemplaza el contenido del archivo src/app/context/AppContext.tsx con este código
 * 2. Instala axios: npm install axios
 * 3. Asegúrate de que el backend está corriendo en http://localhost:5000
 */

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import axios from 'axios';

export type WorkoutType = 'STRENGTH' | 'CARDIO' | 'MOBILITY' | 'RECOVERY';

export interface TrainingSession {
  id: string;
  timestamp: string;
  targetGroup: string;
  duration: number;
  intensity: number;
  type: WorkoutType;
}

export interface ExerciseSet {
  date: string;
  weight: number;
  reps: number;
  rir: number;
}

export interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroup: string;
  type: string;
  difficulty: string;
  sets: ExerciseSet[];
}

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  dailySteps: number;
  height: number;
  weight: number;
  trainingSessions: TrainingSession[];
  exercises: Exercise[];
  addTrainingSession: (session: Omit<TrainingSession, 'id'>) => Promise<void>;
  addExercise: (exercise: Omit<Exercise, 'id' | 'sets'>) => Promise<void>;
  addExerciseSet: (exerciseId: string, set: ExerciseSet) => Promise<void>;
  loading: boolean;
  error: string | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const API_BASE_URL = 'http://localhost:5000/api';

// Crear instancia de axios con configuración base
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [trainingSessions, setTrainingSessions] = useState<TrainingSession[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [dailySteps, setDailySteps] = useState(12482);
  const [height, setHeight] = useState(188);
  const [weight, setWeight] = useState(84.2);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cargar datos al montar el componente
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Cargar sesiones de entrenamiento
      const sessionsResponse = await api.get('/trainingSessions');
      setTrainingSessions(sessionsResponse.data);

      // Cargar ejercicios
      const exercisesResponse = await api.get('/exercises');
      setExercises(exercisesResponse.data);

      // Cargar métricas del usuario
      const metricsResponse = await api.get('/user/metrics');
      const metrics = metricsResponse.data;
      setDailySteps(metrics.dailySteps);
      setHeight(metrics.height);
      setWeight(metrics.weight);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error loading data';
      setError(errorMessage);
      console.error('Error loading data from backend:', err);
      
      // Si hay error, podrías cargar datos locales de fallback aquí
    } finally {
      setLoading(false);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const addTrainingSession = async (session: Omit<TrainingSession, 'id'>) => {
    try {
      const response = await api.post('/trainingSessions', session);
      setTrainingSessions(prev => [response.data, ...prev]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error adding training session';
      setError(errorMessage);
      console.error('Error adding training session:', err);
      throw err;
    }
  };

  const addExercise = async (exercise: Omit<Exercise, 'id' | 'sets'>) => {
    try {
      const response = await api.post('/exercises', exercise);
      setExercises(prev => [...prev, { ...response.data, sets: [] }]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error adding exercise';
      setError(errorMessage);
      console.error('Error adding exercise:', err);
      throw err;
    }
  };

  const addExerciseSet = async (exerciseId: string, set: ExerciseSet) => {
    try {
      const response = await api.post(`/exercises/${exerciseId}/sets`, set);
      // El response contiene el ejercicio actualizado
      setExercises(prev => prev.map(ex =>
        ex.id === exerciseId ? response.data : ex
      ));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error adding exercise set';
      setError(errorMessage);
      console.error('Error adding exercise set:', err);
      throw err;
    }
  };

  // Mostrar loading mientras se cargan los datos
  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white dark:bg-black text-black dark:text-white">
        <div className="text-center">
          <div className="text-3xl mb-4">LOADING_SYSTEM...</div>
          <div className="text-sm opacity-60">Initializing GYM_PROGRESS backend connection</div>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        dailySteps,
        height,
        weight,
        trainingSessions,
        exercises,
        addTrainingSession,
        addExercise,
        addExerciseSet,
        loading,
        error
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
