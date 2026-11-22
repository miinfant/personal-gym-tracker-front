import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  api, errorMessage, Exercise, NewExercise, NewSession, PersonalRecord, Profile, Session, Summary, WeekVolume,
} from '../lib/api';
import { AccentKey, applyTheme, loadLocalPrefs, saveLocalPrefs, ThemeKey } from '../lib/theme';

interface Data {
  profile: Profile;
  summary: Summary;
  weekly: WeekVolume[];
  sessions: Session[];
  exercises: Exercise[];
  records: PersonalRecord[];
}

interface AppContextType extends Data {
  theme: ThemeKey;
  accent: AccentKey;
  /** Se incrementa en cada recarga; las vistas que piden datos propios lo usan para refrescarse */
  version: number;
  setTheme: (t: ThemeKey) => void;
  setAccent: (a: AccentKey) => void;
  updateProfile: (p: Partial<Profile>) => Promise<void>;
  createSession: (s: NewSession) => Promise<Session>;
  deleteSession: (id: string) => Promise<void>;
  createExercise: (e: NewExercise) => Promise<Exercise>;
  addBodyWeight: (kg: number, date?: string) => Promise<void>;
  toast: string | null;
  flash: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

async function fetchAll(): Promise<Data> {
  const [profile, summary, weekly, sessions, exercises, records] = await Promise.all([
    api.profile(), api.summary(), api.weeklyVolume(12), api.sessions(), api.exercises(), api.records(),
  ]);
  return { profile, summary, weekly, sessions, exercises, records };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const local = loadLocalPrefs();
  const [theme, setThemeState] = useState<ThemeKey>(local.theme);
  const [accent, setAccentState] = useState<AccentKey>(local.accent);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number>();

  useEffect(() => { applyTheme(theme, accent); saveLocalPrefs(theme, accent); }, [theme, accent]);

  const load = useCallback(async (first = false) => {
    try {
      const d = await fetchAll();
      setData(d);
      setError(null);
      setVersion(v => v + 1);
      if (first) {
        // La preferencia guardada en el servidor manda (sincroniza entre dispositivos)
        setThemeState(d.profile.theme);
        setAccentState(d.profile.accent);
      }
    } catch (e) {
      if (first) setError(errorMessage(e));
      else throw e;
    }
  }, []);

  useEffect(() => { load(true); }, [load]);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const savePref = (p: Partial<Profile>) => {
    api.updateProfile(p).then(profile => setData(d => (d ? { ...d, profile } : d))).catch(() => flash('No se pudo guardar la preferencia'));
  };

  if (error && !data) {
    return (
      <div className="state">
        <div className="box">
          <div className="logo"><div className="logo-mark" /><span className="logo-text">Training App</span></div>
          <h2 className="h2">{error}</h2>
          <span className="muted" style={{ fontSize: 14 }}>Comprueba que el backend está en marcha en <span className="mono">{(import.meta as any).env?.VITE_API_URL ?? 'http://localhost:8200/api'}</span>.</span>
          <button className="btn btn-primary" onClick={() => { setError(null); load(true); }}>Reintentar</button>
        </div>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="state">
        <div className="logo"><div className="logo-mark" /><span className="logo-text">Training App</span></div>
      </div>
    );
  }

  const value: AppContextType = {
    ...data,
    theme,
    accent,
    version,
    setTheme: t => { setThemeState(t); savePref({ theme: t }); },
    setAccent: a => { setAccentState(a); savePref({ accent: a }); },
    updateProfile: async p => {
      const profile = await api.updateProfile(p);
      setData(d => (d ? { ...d, profile } : d));
      if ('weeklyGoal' in p) await load();
    },
    createSession: async s => { const created = await api.createSession(s); await load(); return created; },
    deleteSession: async id => { await api.deleteSession(id); await load(); },
    createExercise: async e => { const created = await api.createExercise(e); await load(); return created; },
    addBodyWeight: async (kgValue, date) => { await api.addBodyWeight(kgValue, date); await load(); },
    toast,
    flash,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
