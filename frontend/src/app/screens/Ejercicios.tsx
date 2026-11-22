import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { DifficultyBars, PageHead, PrimaryAction } from '../components/ui';
import { CATEGORIES, DIFFICULTY, markTxt } from '../lib/format';

export function Ejercicios() {
  const { exercises } = useApp();
  const nav = useNav();
  const list = exercises.filter(e => nav.cat === 'Todos' || e.category === nav.cat);
  const open = (id: string) => nav.open({ kind: 'ejercicio', id });

  return (
    <div className="page">
      <PageHead kicker={`Biblioteca · ${exercises.length} ejercicios`} title="Ejercicios"
        action={<PrimaryAction label="Nuevo ejercicio" onClick={() => nav.openModal('ejercicio')} />} />

      <div className="filters" role="tablist" aria-label="Filtrar por categoría">
        {['Todos', ...CATEGORIES].map(c => (
          <button key={c} role="tab" aria-selected={nav.cat === c} className={nav.cat === c ? 'on' : ''} onClick={() => nav.setCat(c)}>{c}</button>
        ))}
      </div>

      {nav.isMobile ? (
        <div className="list">
          {list.map(e => (
            <button key={e.id} className="m-row" onClick={() => open(e.id)}>
              <div className="line">
                <span className="title nowrap" style={{ fontWeight: 500 }}>{e.name}</span>
                <span className="end mono" style={{ fontSize: 14 }}>{markTxt(e.prKg, e.weighted)}</span>
              </div>
              <div className="line">
                <span className="muted" style={{ fontSize: 13 }}>{e.category} · {e.mechanic}</span>
                <span className="end"><DifficultyBars value={e.difficulty} /></span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="ex-grid">
          {list.map(e => (
            <button key={e.id} className="ex-card" onClick={() => open(e.id)}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="kicker">{e.category} · {e.mechanic}</span>
                <span className="name">{e.name}</span>
              </div>
              <div className="foot">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className="small-label">Mejor marca</span>
                  <span className="mono" style={{ fontSize: 20 }}>{markTxt(e.prKg, e.weighted)}</span>
                </div>
                <div title={DIFFICULTY[e.difficulty - 1]} style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                  <span className="small-label">{DIFFICULTY[e.difficulty - 1]}</span>
                  <DifficultyBars value={e.difficulty} />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
      {!list.length && <div className="empty">No hay ejercicios en esta categoría.</div>}
    </div>
  );
}
