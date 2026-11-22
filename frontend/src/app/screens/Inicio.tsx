import { Plus, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { Block, ICON, Kpi, PageHead } from '../components/ui';
import { dayMonth, greeting, kg, vol, markTxt, num1, pct, shortDate, signed } from '../lib/format';

export function Inicio() {
  const { summary, weekly, sessions, records, profile } = useApp();
  const nav = useNav();
  const first = profile.name.trim().split(/\s+/)[0];
  const goal = summary.weeklyGoal;
  const max = Math.max(1, ...weekly.map(w => w.volumeKg));
  const bw = summary.bodyWeight;

  const streakNote = summary.streakWeeks > 0
    ? 'Cumpliendo tu objetivo semanal'
    : `Completa ${goal} sesiones esta semana para empezarla`;
  const volNote = summary.weekVolumeChangePct == null
    ? 'Sin datos de la semana pasada'
    : `${pct(summary.weekVolumeChangePct)} respecto a la semana pasada`;
  const bwNote = [
    bw.changeKg30d != null ? `${signed(bw.changeKg30d, 'kg')} en el último mes` : 'Toca para registrar tu peso',
    summary.heightCm ? `${summary.heightCm} cm` : null,
  ].filter(Boolean).join(' · ');

  return (
    <div className="page">
      <PageHead
        kicker={first ? `${greeting()}, ${first}` : greeting()}
        title="Resumen"
        action={
          <>
            <button className="btn btn-primary desk" onClick={() => nav.openModal('sesion')}><Plus size={16} {...ICON} />Registrar sesión</button>
            {nav.isMobile && (
              <button className="icon-btn" style={{ width: 40, height: 40 }} onClick={() => nav.openModal('ajustes')} aria-label="Ajustes">
                <Settings size={18} {...ICON} />
              </button>
            )}
          </>
        }
      />

      <div className="grid-kpis">
        <Kpi label="Racha" value={summary.streakWeeks} unit={summary.streakWeeks === 1 ? 'semana' : 'semanas'} accent note={streakNote} />
        <Kpi label="Esta semana" value={summary.sessionsThisWeek} unit={`/ ${goal} sesiones`}>
          <div className="segments">
            {Array.from({ length: goal }, (_, i) => <i key={i} className={i < summary.sessionsThisWeek ? 'on' : ''} />)}
          </div>
        </Kpi>
        <Kpi label="Volumen semanal" value={vol(summary.weekVolumeKg)} unit="kg" note={volNote} />
        <Kpi label="Peso corporal" value={bw.currentKg != null ? kg(bw.currentKg) : '—'} unit="kg" note={bwNote}
          onClick={() => nav.openModal('peso')} title="Registrar peso" />
      </div>

      <Block title="Volumen por semana" sub="Últimas 12 semanas · miles de kg">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 16 }}>
          <div className="bars">
            {weekly.map((w, i) => {
              const cur = i === weekly.length - 1;
              return (
                <div className="bar-col" key={w.weekStart} title={`Semana del ${dayMonth(w.weekStart)} · ${kg(w.volumeKg)} kg · ${w.sessions} sesiones`}>
                  <span className={`bar-v${cur ? ' cur' : ''}`}>{num1(w.volumeKg / 1000)}</span>
                  <div className={`bar${cur ? ' cur' : ''}`} style={{ height: `${Math.round((w.volumeKg / max) * 82)}%` }} />
                </div>
              );
            })}
          </div>
          <div className="bar-labels">{weekly.map(w => <span key={w.weekStart}>{dayMonth(w.weekStart)}</span>)}</div>
        </div>
      </Block>

      <div className="cols-2">
        <Block title="Últimas sesiones" aside={<button className="link" onClick={() => nav.goTab('entrenos')}>Ver todas</button>}>
          <div className="list">
            {sessions.slice(0, 4).map(s => (
              <button key={s.id} className="row row-recent" onClick={() => nav.open({ kind: 'sesion', id: s.id })}>
                <span className="mono muted" style={{ fontSize: 12 }}>{shortDate(s.date)}</span>
                <span className="nowrap" style={{ fontSize: 15 }}>{s.name}</span>
                <span className="mono" style={{ fontSize: 13 }}>{s.volumeKg ? `${vol(s.volumeKg)} kg` : '—'}</span>
              </button>
            ))}
            {!sessions.length && <div className="empty">Aún no has registrado ninguna sesión.</div>}
          </div>
        </Block>
        <Block title="Récords recientes" aside={<button className="link" onClick={() => nav.goTab('progreso')}>Ver todos</button>}>
          <div className="list">
            {records.slice(0, 3).map(r => (
              <button key={r.exerciseId} className="row row-pr" onClick={() => nav.open({ kind: 'ejercicio', id: r.exerciseId })}>
                <span className="nowrap" style={{ fontSize: 15 }}>{r.name}</span>
                <span className="mono accent" style={{ fontSize: 12 }}>{r.deltaKg != null ? signed(r.deltaKg, 'kg') : 'Nuevo'}</span>
                <span className="mono" style={{ fontSize: 13, minWidth: 72, textAlign: 'right' }}>{markTxt(r.kg, r.weighted)}</span>
              </button>
            ))}
            {!records.length && <div className="empty">Registra series con carga para ver tus récords.</div>}
          </div>
        </Block>
      </div>
    </div>
  );
}
