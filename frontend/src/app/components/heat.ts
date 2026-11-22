import { CalendarData, CalendarDay } from '../lib/api';
import { isoDay, tipDate, toDate } from '../lib/format';

export const LEVELS = [
  'var(--t8)',
  'color-mix(in srgb, var(--color-accent) 35%, transparent)',
  'color-mix(in srgb, var(--color-accent) 60%, transparent)',
  'color-mix(in srgb, var(--color-accent) 80%, transparent)',
  'var(--color-accent)',
];

export interface HeatCell {
  date: string;
  inRange: boolean;
  future: boolean;
  today: boolean;
  day?: CalendarDay;
  bg: string;
  title: string;
}

/** Monday on or before the given ISO day */
export function mondayOf(iso: string) {
  const d = toDate(iso);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoDay(d);
}

export function addDays(iso: string, n: number) {
  const d = toDate(iso);
  d.setDate(d.getDate() + n);
  return isoDay(d);
}

/** Agrupa los días del calendario en semanas (lunes → domingo). */
export function buildWeeks(cal: CalendarData): HeatCell[][] {
  const byDate = new Map(cal.days.map(d => [d.date, d]));
  const weeks: HeatCell[][] = [];
  let cur = mondayOf(cal.from);
  while (cur <= cal.to) {
    const week: HeatCell[] = [];
    for (let i = 0; i < 7; i++) {
      const date = addDays(cur, i);
      const inRange = date >= cal.from && date <= cal.to;
      const future = date > cal.today;
      const day = byDate.get(date);
      const trained = !!day && day.sessions > 0;
      week.push({
        date, inRange, future, today: date === cal.today, day,
        bg: !inRange || future ? 'transparent' : LEVELS[trained ? day!.level : 0],
        title: inRange ? `${tipDate(date)}${trained ? ` · entrenado${day!.names.length ? ' — ' + day!.names.join(', ') : ''}` : future ? '' : ' · descanso'}` : '',
      });
    }
    weeks.push(week);
    cur = addDays(cur, 7);
  }
  return weeks;
}
