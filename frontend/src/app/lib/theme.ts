export type ThemeKey = 'claro' | 'oscuro';
export type AccentKey = 'naranja' | 'lima' | 'rojo' | 'violeta' | 'ambar' | 'cian' | 'rosa' | 'acero' | 'ninguno';

// [claro, oscuro]
export const ACCENTS: Record<Exclude<AccentKey, 'ninguno'>, { label: string; c: [string, string]; on: [string, string] }> = {
  naranja: { label: 'Naranja', c: ['#e8501c', '#ff6b2c'], on: ['#ffffff', '#0e0f10'] },
  lima: { label: 'Lima', c: ['#5f9e00', '#c6f432'], on: ['#ffffff', '#0e0f10'] },
  rojo: { label: 'Rojo', c: ['#e0213a', '#ff4057'], on: ['#ffffff', '#0e0f10'] },
  violeta: { label: 'Violeta', c: ['#7a3cf0', '#a57bff'], on: ['#ffffff', '#0e0f10'] },
  ambar: { label: 'Ámbar', c: ['#c77d00', '#ffb81c'], on: ['#ffffff', '#0e0f10'] },
  cian: { label: 'Cian', c: ['#0a8fa8', '#2ad4f0'], on: ['#ffffff', '#0e0f10'] },
  rosa: { label: 'Rosa', c: ['#d6246e', '#ff5fa2'], on: ['#ffffff', '#0e0f10'] },
  acero: { label: 'Acero', c: ['#5980a6', '#8fb3d6'], on: ['#ffffff', '#0e0f10'] },
};

export const ACCENT_KEYS = [...Object.keys(ACCENTS), 'ninguno'] as AccentKey[];

const THEMES: Record<ThemeKey, Record<string, string>> = {
  claro: { '--color-bg': '#f2f2f3', '--color-surface': '#e9e9ea', '--color-text': '#1d1f20', '--color-divider': 'color-mix(in srgb, #1d1f20 16%, transparent)' },
  oscuro: { '--color-bg': '#0e0f10', '--color-surface': '#151618', '--color-text': '#e7e8ea', '--color-divider': 'color-mix(in srgb, #e7e8ea 15%, transparent)' },
};

export function accentLabel(k: AccentKey) {
  return k === 'ninguno' ? 'Monocromo' : ACCENTS[k]?.label ?? 'Naranja';
}

export function swatch(k: AccentKey, theme: ThemeKey) {
  return k === 'ninguno' ? 'var(--color-text)' : ACCENTS[k].c[theme === 'oscuro' ? 1 : 0];
}

export function applyTheme(theme: ThemeKey, accent: AccentKey) {
  const r = document.documentElement.style;
  const t = THEMES[theme] ?? THEMES.oscuro;
  Object.entries(t).forEach(([k, v]) => r.setProperty(k, v));
  r.setProperty('color-scheme', theme === 'claro' ? 'light' : 'dark');
  const dark = theme !== 'claro';
  if (accent === 'ninguno' || !ACCENTS[accent as keyof typeof ACCENTS]) {
    if (accent === 'ninguno') {
      r.setProperty('--color-accent', t['--color-text']);
      r.setProperty('--on-accent', t['--color-bg']);
      return;
    }
    accent = 'naranja';
  }
  const a = ACCENTS[accent as keyof typeof ACCENTS];
  r.setProperty('--color-accent', a.c[dark ? 1 : 0]);
  r.setProperty('--on-accent', a.on[dark ? 1 : 0]);
}

const KEY = 'training-app.prefs';
export function loadLocalPrefs(): { theme: ThemeKey; accent: AccentKey } {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { theme: p.theme === 'claro' ? 'claro' : 'oscuro', accent: ACCENT_KEYS.includes(p.accent) ? p.accent : 'naranja' };
  } catch {
    return { theme: 'oscuro', accent: 'naranja' };
  }
}
export function saveLocalPrefs(theme: ThemeKey, accent: AccentKey) {
  try { localStorage.setItem(KEY, JSON.stringify({ theme, accent })); } catch { /* sin almacenamiento */ }
}
