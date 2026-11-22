import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { BackLink, Block, ICON, Kpi, PageHead } from '../components/ui';
import { INTENSITY, kg, longDate, mmss, vol } from '../lib/format';
import { errorMessage, SessionExercise } from '../lib/api';
import { useBack } from './useBack';

function cardioCells(c: NonNullable<SessionExercise['cardio']>) {
  const pace = c.distanceKm > 0 ? Math.round(c.durationSec / c.distanceKm) : 0;
  return [
    { i: 'Distancia', t: `${c.distanceKm.toFixed(1).replace('.', ',')} km` },
    { i: 'Tiempo', t: mmss(c.durationSec) },
    { i: 'Ritmo', t: pace ? `${mmss(pace)} /km` : '—' },
  ];
}

export function SesionDetalle({ id }: { id: string }) {
  const { sessions, deleteSession, flash } = useApp();
  const nav = useNav();
  const { label, back } = useBack();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const s = sessions.find(x => x.id === id);

  if (!s) {
    return (
      <div className="page">
        <BackLink label={label} onClick={back} />
        <div className="empty">Esta sesión ya no existe.</div>
      </div>
    );
  }

  const remove = async () => {
    if (!confirm) { setConfirm(true); return; }
    setBusy(true);
    try {
      await deleteSession(s.id);
      nav.back();
      flash('Sesión eliminada');
    } catch (e) {
      flash(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <BackLink label={label} onClick={back} />
      <PageHead detail kicker={`${longDate(s.date)} · ${s.type}`} title={s.name} />

      <div className="grid-kpis" style={{ gridTemplateColumns: nav.isMobile ? undefined : 'repeat(auto-fit, minmax(160px, 1fr))' }}>
        <Kpi label="Duración" value={s.durationMin} unit="min" />
        <Kpi label="Volumen" value={s.volumeKg ? vol(s.volumeKg) : '—'} unit={s.volumeKg ? 'kg' : undefined} />
        <Kpi label="Series" value={s.setCount} unit={`en ${s.exerciseCount} ${s.exerciseCount === 1 ? 'ejercicio' : 'ejercicios'}`} />
        <Kpi label="Intensidad" value={s.intensity} unit={`/ 5 · ${INTENSITY[s.intensity - 1]}`} />
      </div>

      <Block title="Ejercicios" flush>
        {s.exercises.map((ex, k) => {
          if (ex.cardio) {
            const cells = cardioCells(ex.cardio);
            return (
              <div className="ex-row" key={k}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 16, fontWeight: 500 }}>{ex.name}</span>
                  <span className="meta">{cells.length} registros</span>
                </div>
                <div className="set-cells">
                  {cells.map(c => <div className="set-cell" key={c.i}><span>{c.i}</span><span>{c.t}</span></div>)}
                </div>
              </div>
            );
          }
          const sets = ex.sets ?? [];
          const best = sets.reduce((bi, st, i) => (st.kg > sets[bi].kg ? i : bi), 0);
          return (
            <div className="ex-row" key={k}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontSize: 16, fontWeight: 500 }}>{ex.name}</span>
                <span className="meta">{sets.length} {sets.length === 1 ? 'serie' : 'series'} · kg × reps</span>
              </div>
              <div className="set-cells">
                {sets.map((st, i) => (
                  <div className={`set-cell${i === best ? ' best' : ''}`} key={i}>
                    <span>Serie {i + 1}</span><span>{kg(st.kg)} × {st.reps}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {!s.exercises.length && <div className="empty">Esta sesión no tiene ejercicios registrados.</div>}
      </Block>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button className="btn btn-sm" onClick={remove} disabled={busy}
          style={confirm ? { borderColor: 'var(--color-accent)', color: 'var(--color-accent)' } : undefined}>
          <Trash2 size={15} {...ICON} />{confirm ? 'Confirmar: eliminar sesión' : 'Eliminar sesión'}
        </button>
        {confirm && <button className="btn btn-sm" onClick={() => setConfirm(false)}>Cancelar</button>}
      </div>
    </div>
  );
}
