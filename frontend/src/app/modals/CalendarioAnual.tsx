import { CSSProperties, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { Modal } from '../components/ui';
import { api, CalendarData, errorMessage } from '../lib/api';
import { MONTHS, toDate } from '../lib/format';
import { buildWeeks, HeatCell, LEVELS } from '../components/heat';

function Cell({ c, style }: { c: HeatCell; style?: CSSProperties }) {
  return (
    <div title={c.title}
      className={`cell${c.today ? ' today' : ''}${c.inRange && c.future ? ' future' : ''}`}
      style={{ background: c.bg, visibility: c.inRange ? 'visible' : 'hidden', ...style }} />
  );
}

export function CalendarioAnual() {
  const { summary, version } = useApp();
  const nav = useNav();
  const year = toDate(summary.today).getFullYear();
  const [cal, setCal] = useState<CalendarData | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { api.calendarYear(year).then(setCal).catch(e => setErr(errorMessage(e))); }, [year, version]);

  const weeks = cal ? buildWeeks(cal) : [];
  const st = cal?.stats;
  const curMonth = toDate(summary.today).getMonth();
  const mMax = Math.max(1, ...(st?.byMonth ?? [0]));
  const monthOf = (w: HeatCell[]) => {
    const first = w.find(c => c.inRange && toDate(c.date).getDate() === 1);
    return first ? MONTHS[toDate(first.date).getMonth()] : '';
  };
  const plural = (n: number, a: string, b: string) => (n === 1 ? a : b);

  return (
    <Modal title={`Constancia ${year}`} onClose={nav.closeModal} className="year-modal"
      sub={<span className="mono" style={{ fontSize: 12, color: 'var(--t55)' }}>1 ene — 31 dic</span>}>
      {!cal ? (
        <div className="modal-body"><span className="muted">{err ?? 'Cargando…'}</span></div>
      ) : (
        <>
          <div className="year-stats">
            <div><span className="kpi-label">Sesiones</span><div><span className="num">{st!.sessions}</span><span className="unit">en {year}</span></div></div>
            <div><span className="kpi-label">Semanas con objetivo</span><div><span className="num">{st!.goalWeeks}</span><span className="unit">de {st!.weeksElapsed}</span></div></div>
            <div><span className="kpi-label">Racha actual</span><div><span className="num accent">{st!.streakWeeks}</span><span className="unit">{plural(st!.streakWeeks, 'semana', 'semanas')}</span></div></div>
            <div><span className="kpi-label">Mes más activo</span><div><span className="num">{st!.bestMonth ? MONTHS[st!.bestMonth - 1] : '—'}</span><span className="unit">{st!.bestMonthSessions} sesiones</span></div></div>
          </div>

          <div className="year-body">
            {/* Escritorio: heatmap horizontal de 53 semanas */}
            <div className="heat year-heat" style={{ width: 'max-content' }}>
              <div className="heat-days"><span /><span>L</span><span /><span>X</span><span /><span>V</span><span /><span>D</span></div>
              <div className="heat-weeks">
                {weeks.map(w => (
                  <div className="heat-week" key={w[0].date}>
                    <span className="month-tag">{monthOf(w)}</span>
                    {w.map(c => <Cell key={c.date} c={c} />)}
                  </div>
                ))}
              </div>
            </div>

            {/* Móvil: heatmap vertical, una fila por semana */}
            <div className="vheat">
              <div className="vheat-row vheat-head"><span />{['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => <span key={d}>{d}</span>)}<span /></div>
              {weeks.map(w => {
                const m = monthOf(w);
                const n = w.reduce((a, c) => a + (c.inRange && !c.future ? c.day?.sessions ?? 0 : 0), 0);
                return (
                  <div className={`vheat-row${m ? ' month-start' : ''}`} key={w[0].date}>
                    <span className="m">{m}</span>
                    {w.map(c => <Cell key={c.date} c={c} />)}
                    <span className="n">{w.some(c => c.inRange && !c.future) ? n : ''}</span>
                  </div>
                );
              })}
            </div>

            <div className="heat-legend">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <i style={{ border: '1px dashed color-mix(in srgb, var(--color-text) 25%, transparent)' }} />Próximos días
              </span>
              <span style={{ marginLeft: 'auto' }}>Menos</span>
              {LEVELS.map(l => <i key={l} style={{ background: l }} />)}
              <span>Más</span>
            </div>

            <div className="months">
              {MONTHS.map((l, i) => {
                const future = year === toDate(summary.today).getFullYear() && i > curMonth;
                const v = st!.byMonth[i];
                return (
                  <div key={l}>
                    <span style={{ fontSize: 12, color: 'var(--t60)' }}>{l}</span>
                    <span className="mono" style={{ fontSize: 16, color: future ? 'var(--t50)' : 'var(--color-text)' }}>{future ? '—' : v}</span>
                    <div className="track"><div style={{ width: `${future ? 0 : Math.round((v / mMax) * 100)}%`, background: st!.bestMonth === i + 1 ? 'var(--color-accent)' : 'color-mix(in srgb, var(--color-text) 35%, transparent)' }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
