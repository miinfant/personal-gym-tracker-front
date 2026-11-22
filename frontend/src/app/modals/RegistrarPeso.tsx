import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { Field, Modal } from '../components/ui';
import { errorMessage } from '../lib/api';
import { isoDay } from '../lib/format';

export function RegistrarPeso() {
  const { summary, addBodyWeight, flash } = useApp();
  const nav = useNav();
  const [value, setValue] = useState(summary.bodyWeight.currentKg != null ? String(summary.bodyWeight.currentKg).replace('.', ',') : '');
  const [date, setDate] = useState(isoDay(new Date()));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const n = parseFloat(value.replace(',', '.'));
    if (!(n > 0)) { setError('Indica tu peso en kg'); return; }
    setSaving(true);
    try {
      await addBodyWeight(n, date);
      nav.closeModal();
      flash('Peso registrado');
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <Modal title="Registrar peso" onClose={nav.closeModal} footer={
      <div className="modal-foot">
        <button className="btn" onClick={nav.closeModal}>Cancelar</button>
        <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</button>
      </div>
    }>
      <div className="modal-body">
        <div className="form-2">
          <Field label="Peso (kg)">
            <input className="input mono" inputMode="decimal" value={value} onChange={e => setValue(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') save(); }} />
          </Field>
          <Field label="Fecha">
            <input className="input mono" type="date" value={date} max={isoDay(new Date())} onChange={e => setDate(e.target.value)} />
          </Field>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
      </div>
    </Modal>
  );
}
