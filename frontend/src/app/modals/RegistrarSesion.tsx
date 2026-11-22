import { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { Field, FieldGroup, ICON, Modal, Segmented } from '../components/ui';
import { errorMessage, Group, NewSession, SessionType, WorkSet } from '../lib/api';
import { GROUPS, INTENSITY, isoLocalMinute, kg } from '../lib/format';

interface Draft {
  exerciseId: string;
  name: string;
  sets: WorkSet[];
  cardio?: { distanceKm: string; minutes: string };
}

const parseNum = (v: string) => parseFloat(v.replace(',', '.'));

export function RegistrarSesion() {
  const { exercises, createSession, flash } = useApp();
  const nav = useNav();
  const [name, setName] = useState('');
  const [date, setDate] = useState(() => isoLocalMinute(new Date()));
  const [dur, setDur] = useState('60');
  const [group, setGroup] = useState<Group>('Pecho');
  const [intensity, setIntensity] = useState(3);
  const [type, setType] = useState<SessionType>('Fuerza');
  const [items, setItems] = useState<Draft[]>([]);
  const [pick, setPick] = useState('');
  const [setInputs, setSetInputs] = useState<Record<number, { kg: string; reps: string }>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Ejercicios del grupo elegido primero, después el resto
  const options = useMemo(() => {
    const inGroup = exercises.filter(e => e.category === group);
    const rest = exercises.filter(e => e.category !== group);
    return [...inGroup, ...rest];
  }, [exercises, group]);

  const changeGroup = (g: Group) => {
    setGroup(g);
    if (g === 'Cardio') setType('Cardio');
    else if (type === 'Cardio') setType('Fuerza');
    setPick('');
  };

  const addExercise = () => {
    const ex = exercises.find(e => e.id === (pick || options[0]?.id));
    if (!ex) return;
    const cardio = ex.category === 'Cardio';
    setItems(list => [...list, { exerciseId: ex.id, name: ex.name, sets: [], cardio: cardio ? { distanceKm: '', minutes: '' } : undefined }]);
    setPick('');
  };

  const addSet = (idx: number) => {
    const inp = setInputs[idx] ?? { kg: '', reps: '' };
    const k = parseNum(inp.kg || '0'), r = parseInt(inp.reps, 10);
    if (!(k >= 0) || !(r >= 1)) { setError('Indica kg (0 o más) y repeticiones (1 o más) para la serie'); return; }
    setError(null);
    setItems(list => list.map((it, i) => (i === idx ? { ...it, sets: [...it.sets, { kg: k, reps: r }] } : it)));
    // Se conservan los valores para registrar rápidamente series iguales
  };

  const save = async () => {
    setError(null);
    const duration = parseInt(dur, 10);
    if (!(duration > 0)) { setError('La duración es obligatoria y debe ser mayor que 0'); return; }
    if (!date) { setError('Indica la fecha y la hora'); return; }
    const payload: NewSession = {
      name: name.trim(), date, durationMin: duration, group, intensity, type, exercises: [],
    };
    for (const it of items) {
      if (it.cardio) {
        const km = parseNum(it.cardio.distanceKm), min = parseNum(it.cardio.minutes);
        if (!(km > 0) || !(min > 0)) { setError(`«${it.name}»: indica distancia y tiempo`); return; }
        payload.exercises.push({ exerciseId: it.exerciseId, cardio: { distanceKm: km, durationSec: Math.round(min * 60) } });
      } else {
        if (!it.sets.length) { setError(`«${it.name}»: añade al menos una serie o quita el ejercicio`); return; }
        payload.exercises.push({ exerciseId: it.exerciseId, sets: it.sets });
      }
    }
    setSaving(true);
    try {
      await createSession(payload);
      nav.closeModal();
      nav.setQ('');
      nav.goTab('entrenos');
      flash('Sesión guardada');
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  const footer = (
    <div className="modal-foot">
      <button className="btn" onClick={nav.closeModal}>Cancelar</button>
      <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar sesión'}</button>
    </div>
  );

  return (
    <Modal title="Registrar sesión" onClose={nav.closeModal} footer={footer}>
      <div className="modal-body">
        <Field label="Nombre de la sesión">
          <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="p. ej. Empuje — pecho y tríceps" />
        </Field>
        <div className="form-2">
          <Field label="Fecha y hora">
            <input className="input mono" type="datetime-local" value={date} onChange={e => setDate(e.target.value)} />
          </Field>
          <Field label="Duración (min)">
            <input className="input mono" type="number" min={1} inputMode="numeric" value={dur} onChange={e => setDur(e.target.value)} />
          </Field>
        </div>
        <FieldGroup label="Grupo principal">
          <select className="input group-select" aria-label="Grupo principal" value={group} onChange={e => changeGroup(e.target.value as Group)}>
            {GROUPS.map(g => <option key={g}>{g}</option>)}
          </select>
          <div className="group-grid" role="radiogroup" aria-label="Grupo principal">
            {GROUPS.map(g => (
              <button key={g} type="button" role="radio" aria-checked={g === group} className={g === group ? 'on' : ''}
                onClick={() => changeGroup(g)}>{g}</button>
            ))}
          </div>
        </FieldGroup>
        <FieldGroup label="Intensidad" aside={INTENSITY[intensity - 1]}>
          <Segmented mono label="Intensidad" value={intensity} onChange={setIntensity}
            options={[1, 2, 3, 4, 5].map(v => ({ value: v, label: String(v) }))} />
        </FieldGroup>
        <FieldGroup label="Tipo">
          <Segmented label="Tipo" value={type} onChange={setType}
            options={(['Fuerza', 'Cardio', 'Movilidad'] as SessionType[]).map(v => ({ value: v, label: v }))} />
        </FieldGroup>

        <FieldGroup label="Ejercicios" aside={items.length ? `${items.length}` : 'Opcional'}>
          <div className="builder">
            {items.map((it, idx) => (
              <div className="builder-item" key={idx}>
                <div className="top">
                  <b>{it.name}</b>
                  <button type="button" className="x-btn" aria-label={`Quitar ${it.name}`} onClick={() => { setItems(l => l.filter((_, i) => i !== idx)); setSetInputs({}); }}><X size={15} {...ICON} /></button>
                </div>
                {it.cardio ? (
                  <div className="form-2">
                    <input className="input mono" inputMode="decimal" placeholder="Distancia (km)" value={it.cardio.distanceKm}
                      onChange={e => setItems(l => l.map((x, i) => (i === idx ? { ...x, cardio: { ...x.cardio!, distanceKm: e.target.value } } : x)))} />
                    <input className="input mono" inputMode="decimal" placeholder="Tiempo (min)" value={it.cardio.minutes}
                      onChange={e => setItems(l => l.map((x, i) => (i === idx ? { ...x, cardio: { ...x.cardio!, minutes: e.target.value } } : x)))} />
                  </div>
                ) : (
                  <>
                    {it.sets.length > 0 && (
                      <div className="chips">
                        {it.sets.map((s, si) => (
                          <span className="chip" key={si}>{kg(s.kg)} × {s.reps}
                            <button type="button" aria-label="Quitar serie" onClick={() => setItems(l => l.map((x, i) => (i === idx ? { ...x, sets: x.sets.filter((_, j) => j !== si) } : x)))}><X size={12} {...ICON} /></button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="set-input">
                      <input className="input mono" inputMode="decimal" placeholder="kg" aria-label="Kilos" value={setInputs[idx]?.kg ?? ''}
                        onChange={e => setSetInputs(s => ({ ...s, [idx]: { kg: e.target.value, reps: s[idx]?.reps ?? '' } }))} />
                      <input className="input mono" inputMode="numeric" placeholder="reps" aria-label="Repeticiones" value={setInputs[idx]?.reps ?? ''}
                        onChange={e => setSetInputs(s => ({ ...s, [idx]: { kg: s[idx]?.kg ?? '', reps: e.target.value } }))}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSet(idx); } }} />
                      <button type="button" className="btn" onClick={() => addSet(idx)}><Plus size={14} {...ICON} />Serie</button>
                    </div>
                  </>
                )}
              </div>
            ))}
            <div className="set-input" style={{ gridTemplateColumns: '1fr auto', paddingTop: 12 }}>
              <select className="input" value={pick || options[0]?.id || ''} onChange={e => setPick(e.target.value)} aria-label="Ejercicio de la biblioteca">
                {options.map(e => <option key={e.id} value={e.id}>{e.name} · {e.category}</option>)}
              </select>
              <button type="button" className="btn" onClick={addExercise} disabled={!options.length}><Plus size={14} {...ICON} />Añadir</button>
            </div>
          </div>
        </FieldGroup>

        {error && <div className="form-error" role="alert">{error}</div>}
      </div>
    </Modal>
  );
}
