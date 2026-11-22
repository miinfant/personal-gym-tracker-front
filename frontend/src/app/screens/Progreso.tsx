import { useEffect, useState } from 'react';
import { Calendar, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { Block, ICON, PageHead } from '../components/ui';
import { api, CalendarData } from '../lib/api';
import { ddmm, markTxt, signed } from '../lib/format';
import { addDays, buildWeeks, LEVELS, mondayOf } from '../components/heat';

export function Progreso() {
  const { summary, records, version } = useApp();
  const nav = useNav();
  const [cal, setCal] = useState<CalendarData | null>(null);

  useEffect(() => {
    const monday = mondayOf(summary.today);
    api.calendarRange(addDays(monday, -15 * 7), addDays(monday, 6)).then(setCal).catch(() => setCal(null));
  }, [summary.today, version]);

  const weeks = cal ? buildWeeks(cal) : [];
  const year = new Date(summary.today).getFullYear();
  const plural = (n: number) => (n === 1 ? 'semana' : 'semanas');

  return (
    <div className="page">
      <PageHead kicker="Constancia y marcas" title="Progreso" />

      <section className="block streak-block" style={{ paddingTop: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <h2 className="h2">Racha</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="kpi-label">Actual</span>
            <div className="kpi-value">
              <span className="kpi-num accent">{summary.streakWeeks}</span>
              <span className="kpi-unit">{plural(summary.streakWeeks)}</span>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="kpi-label">Mejor racha</span>
              <span className="mono" style={{ fontSize: 18 }}>{summary.bestStreakWeeks} sem</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="kpi-label">Sesiones en {year}</span>
              <span className="mono" style={{ fontSize: 18 }}>{summary.sessionsThisYear}</span>
            </div>
          </div>
          <button className="btn btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => nav.openModal('anio')}>
            <Calendar size={15} {...ICON} />Ver año completo
          </button>
        </div>

        <div className={`heat-wrap${nav.isMobile ? ' heat-fluid' : ''}`} style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, overflowX: 'auto' }}>
          <div className="heat">
            <div className="heat-days"><span>L</span><span /><span>X</span><span /><span>V</span><span /><span>D</span></div>
            <div className="heat-weeks">
              {weeks.map(w => (
                <div className="heat-week" key={w[0].date}>
                  {w.map(c => <div key={c.date} title={c.title} className={`cell${c.today ? ' today' : ''}`} style={{ background: c.bg }} />)}
                </div>
              ))}
            </div>
          </div>
          <div className="heat-legend">
            <span>Hace 16 semanas</span>
            <span style={{ marginLeft: 'auto' }}>Menos</span>
            {LEVELS.map(l => <i key={l} style={{ background: l }} />)}
            <span>Más</span>
          </div>
        </div>
      </section>

      <Block title="Récords personales" flush>
        {nav.isMobile ? (
          <div className="list">
            {records.map(r => (
              <button key={r.exerciseId} className="m-row" onClick={() => nav.open({ kind: 'ejercicio', id: r.exerciseId })}>
                <div className="line">
                  <span className="title nowrap">{r.name}</span>
                  <span className="end mono" style={{ fontSize: 15 }}>{markTxt(r.kg, r.weighted)}</span>
                </div>
                <div className="line">
                  <span className="mono muted" style={{ fontSize: 12 }}>{ddmm(r.date)}</span>
                  <span className="end mono accent" style={{ fontSize: 13 }}>{r.deltaKg != null ? signed(r.deltaKg, 'kg') : 'Nuevo'}</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="table-scroll">
            <div className="table narrow">
              <div className="thead cols-prs"><span>Ejercicio</span><span className="r">Marca</span><span className="r">Mejora</span><span className="r">Fecha</span><span /></div>
              {records.map(r => (
                <button key={r.exerciseId} className="trow cols-prs" onClick={() => nav.open({ kind: 'ejercicio', id: r.exerciseId })}>
                  <span style={{ fontSize: 15 }}>{r.name}</span>
                  <span className="mono r" style={{ fontSize: 15 }}>{markTxt(r.kg, r.weighted)}</span>
                  <span className="mono r accent" style={{ fontSize: 13 }}>{r.deltaKg != null ? signed(r.deltaKg, 'kg') : 'Nuevo'}</span>
                  <span className="mono r muted" style={{ fontSize: 12 }}>{ddmm(r.date)}</span>
                  <ChevronRight size={16} {...ICON} style={{ opacity: 0.5 }} />
                </button>
              ))}
            </div>
          </div>
        )}
        {!records.length && <div className="empty">Registra series con carga para ver tus récords.</div>}
      </Block>
    </div>
  );
}
