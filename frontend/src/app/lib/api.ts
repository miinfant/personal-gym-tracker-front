import axios from 'axios';
import type { AccentKey, ThemeKey } from './theme';

export const API_URL: string = (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:8200/api';

const http = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

export function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const msg = (err.response?.data as any)?.error;
    if (msg) return msg;
    if (!err.response) return 'No se pudo conectar con el servidor';
  }
  return err instanceof Error ? err.message : 'Error inesperado';
}

export type Group = 'Pecho' | 'Espalda' | 'Piernas' | 'Hombros' | 'Brazos' | 'Cardio';
export type SessionType = 'Fuerza' | 'Cardio' | 'Movilidad';

export interface WorkSet { kg: number; reps: number }
export interface SessionExercise {
  exerciseId: string | null;
  name: string;
  sets?: WorkSet[];
  cardio?: { distanceKm: number; durationSec: number };
}
export interface Session {
  id: string;
  date: string; // AAAA-MM-DDTHH:MM
  name: string;
  group: Group;
  durationMin: number;
  intensity: number;
  type: SessionType;
  exercises: SessionExercise[];
  volumeKg: number;
  setCount: number;
  exerciseCount: number;
}
export type NewSession = Pick<Session, 'date' | 'name' | 'group' | 'durationMin' | 'intensity' | 'type'> & {
  exercises: { exerciseId: string | null; name?: string; sets?: WorkSet[]; cardio?: SessionExercise['cardio'] }[];
};

export interface Exercise {
  id: string;
  name: string;
  category: string;
  mechanic: 'Compuesto' | 'Aislamiento';
  goal: 'Fuerza' | 'Hipertrofia' | 'Resistencia';
  difficulty: 1 | 2 | 3;
  weighted: boolean;
  prKg: number | null;
  timesLogged: number;
  lastDate: string | null;
}
export type NewExercise = Pick<Exercise, 'name' | 'category' | 'mechanic' | 'goal' | 'difficulty'> & { weighted?: boolean };

export interface ExerciseDetail extends Exercise {
  e1rmKg: number | null;
  progression: { weekStart: string; kg: number; isRecord: boolean }[];
  history: { date: string; sessionId: string; sets: WorkSet[]; e1rmKg: number }[];
  progressionFrom: string;
  progressionTo: string;
}

export interface PersonalRecord {
  exerciseId: string;
  name: string;
  weighted: boolean;
  kg: number;
  previousKg: number | null;
  deltaKg: number | null;
  date: string;
}

export interface Summary {
  today: string;
  weeklyGoal: number;
  streakWeeks: number;
  bestStreakWeeks: number;
  sessionsThisWeek: number;
  weekVolumeKg: number;
  lastWeekVolumeKg: number;
  weekVolumeChangePct: number | null;
  volume30dKg: number;
  avgIntensity30d: number | null;
  minutesThisWeek: number;
  volumeVsAvgPct: number | null;
  sessionsThisYear: number;
  bodyWeight: { currentKg: number | null; changeKg30d: number | null; date: string | null };
  heightCm: number | null;
}

export interface WeekVolume { weekStart: string; volumeKg: number; sessions: number }

export interface CalendarDay { date: string; sessions: number; level: number; names: string[] }
export interface CalendarData {
  from: string;
  to: string;
  today: string;
  days: CalendarDay[];
  stats: {
    sessions: number;
    goalWeeks: number;
    weeksElapsed: number;
    weeklyGoal: number;
    streakWeeks: number;
    bestStreakWeeks: number;
    byMonth: number[];
    bestMonth: number | null;
    bestMonthSessions: number;
  };
}

export interface Profile {
  name: string;
  memberSince: string | null;
  heightCm: number;
  weeklyGoal: number;
  units: 'kg';
  theme: ThemeKey;
  accent: AccentKey;
}

const get = <T,>(url: string, params?: object) => http.get<T>(url, { params }).then(r => r.data);

export const api = {
  profile: () => get<Profile>('/profile'),
  updateProfile: (p: Partial<Profile>) => http.put<Profile>('/profile', p).then(r => r.data),
  summary: () => get<Summary>('/stats/summary'),
  weeklyVolume: (weeks = 12) => get<WeekVolume[]>('/stats/weekly-volume', { weeks }),
  calendarRange: (from: string, to: string) => get<CalendarData>('/stats/calendar', { from, to }),
  calendarYear: (year: number) => get<CalendarData>('/stats/calendar', { year }),
  sessions: () => get<Session[]>('/sessions'),
  createSession: (s: NewSession) => http.post<Session>('/sessions', s).then(r => r.data),
  deleteSession: (id: string) => http.delete(`/sessions/${id}`).then(r => r.data),
  exercises: () => get<Exercise[]>('/exercises'),
  exercise: (id: string) => get<ExerciseDetail>(`/exercises/${id}`),
  createExercise: (e: NewExercise) => http.post<Exercise>('/exercises', e).then(r => r.data),
  records: () => get<PersonalRecord[]>('/records'),
  addBodyWeight: (kgValue: number, date?: string) => http.post('/body-weight', { kg: kgValue, date }).then(r => r.data),
};
