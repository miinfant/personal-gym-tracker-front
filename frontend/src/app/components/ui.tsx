import { ReactNode, useEffect, useRef } from 'react';
import { ChevronLeft, Plus, X } from 'lucide-react';

export const ICON = { strokeWidth: 1.5 } as const;

export function Kpi({ label, value, unit, note, accent, md, children, onClick, title }: {
  label: string; value: ReactNode; unit?: string; note?: ReactNode; accent?: boolean; md?: boolean;
  children?: ReactNode; onClick?: () => void; title?: string;
}) {
  const body = (
    <>
      <span className="kpi-label">{label}</span>
      <div className="kpi-value">
        <span className={`kpi-num${accent ? ' accent' : ''}`}>{value}</span>
        {unit && <span className="kpi-unit">{unit}</span>}
      </div>
      {note && <span className="kpi-note">{note}</span>}
      {children}
    </>
  );
  const cls = `kpi${md ? ' md' : ''}`;
  return onClick
    ? <button type="button" className={cls} onClick={onClick} title={title}>{body}</button>
    : <div className={cls}>{body}</div>;
}

export function Block({ title, aside, sub, children, flush, className = '' }: {
  title: string; aside?: ReactNode; sub?: ReactNode; children: ReactNode; flush?: boolean; className?: string;
}) {
  return (
    <section className={`block${flush ? ' flush' : ''} ${className}`}>
      <div className="block-head">
        <h2 className="h2">{title}</h2>
        {sub && <span className="kicker">{sub}</span>}
        {aside && <div className="aside">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

export function PageHead({ kicker, title, action, detail }: { kicker: ReactNode; title: string; action?: ReactNode; detail?: boolean }) {
  return (
    <div className="page-head">
      <div className="titles">
        <span className="kicker">{kicker}</span>
        <h1 className={`h1${detail ? ' detail' : ''}`}>{title}</h1>
      </div>
      {action && <div className="actions">{action}</div>}
    </div>
  );
}

/** Botón primario en escritorio + botón cuadrado "+" en móvil */
export function PrimaryAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <>
      <button className="btn btn-primary desk" onClick={onClick}><Plus size={16} {...ICON} />{label}</button>
      <button className="btn-plus" onClick={onClick} aria-label={label}><Plus size={22} {...ICON} /></button>
    </>
  );
}

export function BackLink({ label, onClick }: { label: string; onClick: () => void }) {
  return <button className="back" onClick={onClick}><ChevronLeft size={16} {...ICON} />{label}</button>;
}

export function IntensityBars({ value }: { value: number }) {
  return (
    <div className={`int-bars${value >= 5 ? ' max' : ''}`} title={`Intensidad ${value} / 5`}>
      {[1, 2, 3, 4, 5].map(i => <i key={i} className={i <= value ? 'on' : ''} />)}
    </div>
  );
}

export function DifficultyBars({ value }: { value: number }) {
  return <div className="diff-bars">{[1, 2, 3].map(i => <i key={i} className={i <= value ? 'on' : ''} />)}</div>;
}

export function Segmented<T extends string | number>({ options, value, onChange, mono, label }: {
  options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; mono?: boolean; label?: string;
}) {
  return (
    <div className={`seg${mono ? ' mono' : ''}`} role="radiogroup" aria-label={label}>
      {options.map(o => (
        <button key={String(o.value)} type="button" role="radio" aria-checked={o.value === value}
          className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

/** Modal centrado en escritorio / bottom sheet en móvil. Esc, clic fuera y trampa de foco. */
export function Modal({ title, sub, onClose, children, footer, className = '' }: {
  title: string; sub?: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusables = () => Array.from(el?.querySelectorAll<HTMLElement>('button, input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? [])
      .filter(x => !x.hasAttribute('disabled') && x.offsetParent !== null);
    (focusables().find(x => x.tagName === 'INPUT') ?? focusables()[0])?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      if (e.key === 'Tab') {
        const f = focusables();
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; prev?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-handle" />
        <div className="modal-head">
          <span className="modal-title">{title}</span>
          {sub}
          <button className="modal-close" onClick={onClose} aria-label="Cerrar"><X size={18} {...ICON} /></button>
        </div>
        {children}
        {footer}
      </div>
    </div>
  );
}

export function Field({ label, aside, children }: { label: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}{aside != null && <span className="aside">{aside}</span>}</span>
      {children}
    </label>
  );
}

/** Igual que Field pero sin <label> (para grupos de botones) */
export function FieldGroup({ label, aside, children }: { label: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="field">
      <span className="field-label">{label}{aside != null && <span className="aside">{aside}</span>}</span>
      {children}
    </div>
  );
}
