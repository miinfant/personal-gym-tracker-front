import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { Field, FieldGroup, Modal, Segmented } from '../components/ui';
import { errorMessage, Exercise } from '../lib/api';
import { CATEGORIES, DIFFICULTY } from '../lib/format';

export function NuevoEjercicio() {
  const { createExercise, flash } = useApp();
  const nav = useNav();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('Pecho');
  const [mechanic, setMechanic] = useState<Exercise['mechanic']>('Compuesto');
  const [goal, setGoal] = useState<Exercise['goal']>('Fuerza');
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(2);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim()) { setError('El nombre es obligatorio'); return; }
    setSaving(true);
    try {
      await createExercise({ name: name.trim(), category, mechanic, goal, difficulty });
      nav.closeModal();
      nav.setCat('Todos');
      nav.goTab('ejercicios');
      flash('Ejercicio añadido a la biblioteca');
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <Modal title="Nuevo ejercicio" onClose={nav.closeModal} footer={
      <div className="modal-foot">
        <button className="btn" onClick={nav.closeModal}>Cancelar</button>
        <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Añadir ejercicio'}</button>
      </div>
    }>
      <div className="modal-body">
        <Field label="Nombre">
          <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="p. ej. Press banca"
            onKeyDown={e => { if (e.key === 'Enter') save(); }} />
        </Field>
        <Field label="Categoría">
          <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
            {[...CATEGORIES, 'Cardio'].map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <FieldGroup label="Mecánica">
          <Segmented label="Mecánica" value={mechanic} onChange={setMechanic}
            options={(['Compuesto', 'Aislamiento'] as const).map(v => ({ value: v, label: v }))} />
        </FieldGroup>
        <FieldGroup label="Objetivo">
          <Segmented label="Objetivo" value={goal} onChange={setGoal}
            options={(['Fuerza', 'Hipertrofia', 'Resistencia'] as const).map(v => ({ value: v, label: v }))} />
        </FieldGroup>
        <FieldGroup label="Dificultad">
          <Segmented label="Dificultad" value={difficulty} onChange={setDifficulty}
            options={DIFFICULTY.map((l, i) => ({ value: (i + 1) as 1 | 2 | 3, label: l }))} />
        </FieldGroup>
        {error && <div className="form-error" role="alert">{error}</div>}
      </div>
    </Modal>
  );
}
