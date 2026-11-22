import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { BackLink, Block, Kpi, PageHead } from '../components/ui';
import { api, errorMessage, ExerciseDetail } from '../lib/api';
import { DIFFICULTY, dayMonth, kg, toDate } from '../lib/format';
import { useBack } from './useBack';

const WEEK = 7 * 864e5;

function ProgressChart({ ex, mobile }: { ex: ExerciseDetail; mobile: boolean }) {
  const pts = ex.progression;
  if (!pts.length) return <div className="empty">Aún no hay series con carga en las últimas 16 semanas.</div>;

  const from = toDate(ex.progressionFrom).getTime();
  const spanWeeks = Math.max(1, Math.round((toDate(ex.progressionTo).getTime() - from) / WEEK));
  const values = pts.map(p => p.kg);
  const pr = Math.max(...values);
  let step = pr >= 50 ? 10 : pr >= 20 ? 5 : 2;
  const lo0 = Math.min(...values) * 0.97, hi0 = Math.max(...values) * 1.03;
  let lo = Math.floor(lo0 / step) * step, hi = Math.ceil(hi0 / step) * step;
  while ((hi - lo) / step > 5) { step *= 2; lo = Math.floor(lo0 / step) * step; hi = Math.ceil(hi0 / step) * step; }
  if (hi <= lo) hi = lo + step;
  if ((hi - lo) / step < 2) lo = Math.max(0, lo - step);

  const Y = (v: number) => (1 - (v - lo) / (hi - lo)) * 100;
  const X = (iso: string) => (Math.round((toDate(iso).getTime() - from) / WEEK) / spanWeeks) * 100;
  const line = pts.map(p => `${X(p.weekStart).toFixed(2)},${Y(p.kg).toFixed(2)}`).join(' ');
  const firstX = X(pts[0].weekStart), lastP = pts[pts.length - 1], lastX = X(lastP.weekStart);
  const area = `${line} ${lastX.toFixed(2)},100 ${firstX.toFixed(2)},100`;
  const yTicks: number[] = [];
  for (let v = lo; v <= hi + 1e-6; v += step) yTicks.push(v);
  const tickWeeks = mobile ? [0, spanWeeks] : [0, Math.round(spanWeeks / 3), Math.round((2 * spanWeeks) / 3), spanWeeks];
  const big = mobile ? 8 : 9, small = mobile ? 6 : 7;

  return (
    <div className="linechart">
      <div className="yaxis">
        {yTicks.map(v => <span key={v} style={{ position: 'absolute', right: 0, top: `${Y(v)}%`, transform: 'translateY(-50%)' }}>{kg(v)}</span>)}
      </div>
      <div className="plot">
        {yTicks.map(v => <div key={v} className="grid-line" style={{ top: `${Y(v)}%` }} />)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
          <polygon points={area} fill="var(--color-accent)" fillOpacity={0.08} />
          <polyline points={line} fill="none" stroke="var(--color-accent)" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        {pts.map(p => {
          const s = p.isRecord ? big : small;
          return (
            <div key={p.weekStart} className="pt" title={`${dayMonth(p.weekStart)} · ${kg(p.kg)} kg${p.isRecord ? ' · récord' : ''}`}
              style={{
                left: `${X(p.weekStart)}%`, top: `${Y(p.kg)}%`, width: s, height: s,
                background: p.isRecord ? 'var(--color-accent)' : 'var(--color-bg)',
                border: `1px solid ${p.isRecord ? 'var(--color-accent)' : 'var(--color-text)'}`,
              }} />
          );
        })}
        <div className="mono" style={{ position: 'absolute', left: `${lastX}%`, top: `${Y(lastP.kg)}%`, transform: `translate(${lastX > 85 ? '-100%' : '-50%'}, -170%)`, fontSize: 13, whiteSpace: 'nowrap' }}>
          {kg(lastP.kg)} kg
        </div>
      </div>
      <div />
      <div className="xaxis">
        {tickWeeks.map((w, k) => {
          const iso = new Date(from + w * WEEK).toISOString().slice(0, 10);
          const tx = k === 0 ? '0' : k === tickWeeks.length - 1 ? '-100%' : '-50%';
          return <span key={k} style={{ position: 'absolute', left: `${(w / spanWeeks) * 100}%`, transform: `translateX(${tx})`, whiteSpace: 'nowrap' }}>{dayMonth(iso)}</span>;
        })}
      </div>
    </div>
  );
}

export function EjercicioDetalle({ id }: { id: string }) {
  const { exercises, version } = useApp();
  const nav = useNav();
  const { label, back } = useBack();
  const [ex, setEx] = useState<ExerciseDetail | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const base = exercises.find(e => e.id === id);

  useEffect(() => {
    let alive = true;
    api.exercise(id).then(d => alive && setEx(d)).catch(e => alive && setErr(errorMessage(e)));
    return () => { alive = false; };
  }, [id, version]);

  const e = ex ?? base;
  if (!e) {
    return (
      <div className="page">
        <BackLink label={label} onClick={back} />
        <div className="empty">{err ?? 'Este ejercicio ya no existe.'}</div>
      </div>
    );
  }
  const plus = e.weighted ? '+' : '';

  return (
    <div className="page">
      <BackLink label={label} onClick={back} />
      <PageHead detail kicker={`${e.category} · ${e.mechanic} · ${e.goal} · ${DIFFICULTY[e.difficulty - 1]}`} title={e.name} />

      <div className="grid-kpis three" style={{ gridTemplateColumns: nav.isMobile ? undefined : 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <Kpi label="Mejor marca" value={e.prKg != null ? plus + kg(e.prKg) : '—'} unit="kg" accent />
        <Kpi label="1RM estimado" value={ex?.e1rmKg != null ? plus + kg(ex.e1rmKg) : '—'} unit="kg" />
        <Kpi label="Veces registrado" value={e.timesLogged} unit={e.timesLogged === 1 ? 'sesión' : 'sesiones'} />
      </div>

      <div className="cols-2 wide">
        <Block title="Progresión" sub="Mejor serie por semana · kg" aside={
          <div className="legend">
            <span><i className="sq" style={{ background: 'var(--color-accent)' }} />Nuevo récord</span>
            <span><i className="sq" style={{ border: '1px solid var(--color-text)' }} />Sesión</span>
          </div>
        }>
          <div style={{ paddingTop: 12 }}>
            {ex ? <ProgressChart ex={ex} mobile={nav.isMobile} /> : <div className="empty">Cargando…</div>}
          </div>
        </Block>

        <Block title="Historial">
          <div>
            <div className="thead" style={{ gridTemplateColumns: '90px minmax(0, 1fr) auto', borderTop: 0, padding: '8px 0' }}>
              <span>Fecha</span><span>Series</span><span>1RM est.</span>
            </div>
            {ex?.history.map(h => (
              <button key={h.sessionId + h.date} className="row mono" onClick={() => nav.open({ kind: 'sesion', id: h.sessionId })}
                style={{ gridTemplateColumns: '90px minmax(0, 1fr) auto', padding: '12px 0', fontSize: 13 }}>
                <span className="muted">{dayMonth(h.date)}</span>
                <span>{h.sets.map(s => `${kg(s.kg)} × ${s.reps}`).join(' · ')}</span>
                <span>{plus}{kg(h.e1rmKg)} kg</span>
              </button>
            ))}
            {ex && !ex.history.length && <div className="empty">Todavía no has registrado este ejercicio.</div>}
          </div>
        </Block>
      </div>
    </div>
  );
}
