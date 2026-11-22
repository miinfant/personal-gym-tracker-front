import { ChevronRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { Block, ICON, IntensityBars, Kpi, PageHead, PrimaryAction } from '../components/ui';
import { hoursMin, num1, shortDate, vol } from '../lib/format';

function volumeNotice(p: number | null) {
  if (p == null) return null;
  if (p >= 10) return `Tu volumen es un ${p} % superior a tu media de los últimos 30 días. Prioriza el descanso y la recuperación.`;
  if (p <= -10) return `Tu volumen es un ${Math.abs(p)} % inferior a tu media de los últimos 30 días. Buen momento para recuperar el ritmo.`;
  return 'Tu volumen está en línea con tu media de los últimos 30 días.';
}

export function Entrenos() {
  const { sessions, summary } = useApp();
  const nav = useNav();
  const q = nav.q.trim().toLowerCase();
  const filtered = sessions.filter(s => !q || `${s.name} ${s.group}`.toLowerCase().includes(q));
  const notice = volumeNotice(summary.volumeVsAvgPct);
  const openS = (id: string) => nav.open({ kind: 'sesion', id });
  const volTxt = (v: number) => (v ? `${vol(v)} kg` : '—');

  return (
    <div className="page">
      <PageHead kicker="Registro" title="Entrenamientos" action={<PrimaryAction label="Registrar sesión" onClick={() => nav.openModal('sesion')} />} />

      <div className="grid-kpis three" style={{ gridTemplateColumns: nav.isMobile ? undefined : 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <Kpi label="Volumen · últimos 30 días" value={vol(summary.volume30dKg)} unit="kg" />
        <Kpi label="Intensidad media" value={summary.avgIntensity30d != null ? num1(summary.avgIntensity30d) : '—'} unit="/ 5" />
        <Kpi label="Tiempo esta semana" value={hoursMin(summary.minutesThisWeek)} unit="h" />
      </div>

      {notice && <div className="notice"><span>{notice}</span></div>}

      <Block title="Historial" flush aside={
        <div className="search">
          <Search size={15} {...ICON} style={{ opacity: 0.6 }} />
          <input value={nav.q} onChange={e => nav.setQ(e.target.value)} placeholder="Buscar sesión o grupo" aria-label="Buscar sesión o grupo" />
        </div>
      }>
        {nav.isMobile ? (
          <div className="list">
            {filtered.map(s => (
              <button key={s.id} className="m-row" onClick={() => openS(s.id)}>
                <div className="line">
                  <span className="mono muted" style={{ fontSize: 12 }}>{shortDate(s.date)} · {s.group}</span>
                  <span className="end"><IntensityBars value={s.intensity} /></span>
                </div>
                <div className="line">
                  <span className="title nowrap">{s.name}</span>
                  <span className="end mono" style={{ fontSize: 13 }}>{volTxt(s.volumeKg)}</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="table-scroll">
            <div className="table">
              <div className="thead cols-sessions">
                <span>Fecha</span><span>Sesión</span><span>Grupo</span><span>Duración</span><span className="r">Volumen</span><span>Intensidad</span><span />
              </div>
              {filtered.map(s => (
                <button key={s.id} className="trow cols-sessions" onClick={() => openS(s.id)}>
                  <span className="mono" style={{ fontSize: 12, color: 'var(--t65)' }}>{shortDate(s.date)}</span>
                  <span style={{ fontSize: 15 }}>{s.name}</span>
                  <span style={{ fontSize: 14, color: 'var(--t70)' }}>{s.group}</span>
                  <span className="mono" style={{ fontSize: 13 }}>{s.durationMin} min</span>
                  <span className="mono r" style={{ fontSize: 13 }}>{volTxt(s.volumeKg)}</span>
                  <IntensityBars value={s.intensity} />
                  <ChevronRight size={16} {...ICON} style={{ opacity: 0.5 }} />
                </button>
              ))}
            </div>
          </div>
        )}
        {!filtered.length && <div className="empty">{q ? 'Ninguna sesión coincide con la búsqueda.' : 'Aún no has registrado ninguna sesión.'}</div>}
        <div className="table-foot">{filtered.length} de {sessions.length} sesiones</div>
      </Block>
    </div>
  );
}
