// Formato en español: números con separador de miles "." y decimales ",".
const nf = new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 1 } as Intl.NumberFormatOptions);
const MINUS = '−';

export const kg = (n: number) => nf.format(n);
/** Volumen: kg sin decimales */
export const vol = (n: number) => nf.format(Math.round(n));
export const num1 = (n: number) => n.toFixed(1).replace('.', ',');

export function signed(n: number, unit = '') {
  const s = n > 0 ? '+' : n < 0 ? MINUS : '';
  return `${s}${nf.format(Math.abs(n))}${unit ? ' ' + unit : ''}`;
}
export function pct(n: number) {
  return `${n > 0 ? '+' : n < 0 ? MINUS : ''}${Math.abs(n)} %`;
}

/** Fecha local a partir de 'AAAA-MM-DD' o 'AAAA-MM-DDTHH:MM' */
export function toDate(iso: string) {
  return new Date(iso.length <= 10 ? iso + 'T12:00' : iso);
}
export function isoDay(d: Date) {
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function isoLocalMinute(d: Date) {
  const p = (x: number) => String(x).padStart(2, '0');
  return `${isoDay(d)}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const clean = (s: string) => s.replace(/\./g, '').replace(/,/g, '');

/** "Sáb 21 nov" */
export function shortDate(iso: string) {
  return cap(clean(toDate(iso).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })));
}
/** "Sábado, 21 de noviembre" */
export function longDate(iso: string) {
  return cap(toDate(iso).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
}
/** "Dom 22 nov 2026" */
export function topbarDate(d: Date) {
  return cap(clean(d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })));
}
/** "17 ago" */
export function dayMonth(iso: string) {
  return clean(toDate(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }));
}
/** "21/11" */
export function ddmm(iso: string) {
  const d = toDate(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}
/** "sáb, 21 nov" para tooltips */
export function tipDate(iso: string) {
  return toDate(iso).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
}
/** 264 → "4:24" */
export function hoursMin(min: number) {
  return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
}
/** 2650 s → "44:10" */
export function mmss(sec: number) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h >= 6 && h < 13) return 'Buenos días';
  if (h >= 13 && h < 21) return 'Buenas tardes';
  return 'Buenas noches';
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '—';
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase();
}

export const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const INTENSITY = ['Muy suave', 'Suave', 'Media', 'Alta', 'Máxima'];
export const DIFFICULTY = ['Básico', 'Intermedio', 'Avanzado'];
export const GROUPS = ['Pecho', 'Espalda', 'Piernas', 'Hombros', 'Brazos', 'Cardio'] as const;
export const CATEGORIES = ['Pecho', 'Espalda', 'Piernas', 'Hombros', 'Brazos'] as const;

/** Marca de un récord: "140 kg" o "+20 kg" en ejercicios lastrados */
export function markTxt(v: number | null | undefined, weighted?: boolean) {
  if (v == null) return '—';
  return `${weighted ? '+' : ''}${kg(v)} kg`;
}
