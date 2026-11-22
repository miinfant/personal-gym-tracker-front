import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNav } from '../nav';
import { Field, FieldGroup, Modal, Segmented } from '../components/ui';
import { ACCENT_KEYS, accentLabel, swatch } from '../lib/theme';
import { errorMessage } from '../lib/api';

export function Ajustes() {
  const { theme, accent, setTheme, setAccent, profile, updateProfile, flash } = useApp();
  const nav = useNav();
  const [name, setName] = useState(profile.name);
  const [height, setHeight] = useState(String(profile.heightCm ?? ''));

  const save = (p: Parameters<typeof updateProfile>[0]) => updateProfile(p).catch(e => flash(errorMessage(e)));
  const saveName = () => { if (name.trim() !== profile.name) save({ name: name.trim() }); };
  const saveHeight = () => {
    const h = parseInt(height, 10);
    if (h && h !== profile.heightCm) save({ heightCm: h });
  };
  const close = () => { saveName(); saveHeight(); nav.closeModal(); };

  return (
    <Modal title="Ajustes" onClose={close} className="settings-modal" footer={
      <div className="modal-foot end"><button className="btn btn-primary" onClick={close}>Hecho</button></div>
    }>
      <div className="modal-body" style={{ gap: 24 }}>
        <FieldGroup label="Color de acento" aside={accentLabel(accent)}>
          <div className="acc-grid">
            {ACCENT_KEYS.map(k => (
              <button key={k} type="button" className={`acc-opt${k === accent ? ' on' : ''}`} onClick={() => setAccent(k)} aria-pressed={k === accent}>
                <div className="sw" style={{ background: swatch(k, theme) }} />
                <span>{accentLabel(k)}</span>
              </button>
            ))}
          </div>
        </FieldGroup>

        <FieldGroup label="Tema">
          <Segmented label="Tema" value={theme} onChange={setTheme} options={[{ value: 'claro', label: 'Claro' }, { value: 'oscuro', label: 'Oscuro' }]} />
        </FieldGroup>

        <div className="preview">
          <span style={{ fontSize: 14 }}>Vista previa</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 3 }}>
            {[1, 1, 1, 0].map((on, i) => <div key={i} style={{ width: 10, height: 10, background: on ? 'var(--color-accent)' : 'var(--t14)' }} />)}
          </div>
          <span className="mono accent" style={{ fontSize: 13 }}>+5 kg</span>
          <div className="mini">Guardar</div>
        </div>

        <div className="form-2">
          <Field label="Nombre">
            <input className="input" value={name} onChange={e => setName(e.target.value)} onBlur={saveName} placeholder="Tu nombre" />
          </Field>
          <Field label="Altura (cm)">
            <input className="input mono" type="number" min={100} max={250} value={height} onChange={e => setHeight(e.target.value)} onBlur={saveHeight} />
          </Field>
        </div>

        <FieldGroup label="Objetivo semanal" aside={`${profile.weeklyGoal} sesiones`}>
          <Segmented mono label="Objetivo semanal" value={profile.weeklyGoal} onChange={v => save({ weeklyGoal: v })}
            options={[1, 2, 3, 4, 5, 6, 7].map(v => ({ value: v, label: String(v) }))} />
        </FieldGroup>

        <div className="field-label" style={{ justifyContent: 'space-between' }}>
          <span>Unidades</span><span className="mono muted" style={{ fontSize: 13 }}>kg · cm</span>
        </div>
      </div>
    </Modal>
  );
}
