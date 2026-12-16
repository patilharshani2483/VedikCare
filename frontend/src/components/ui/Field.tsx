import { useId, type ComponentProps, type ReactNode } from 'react';
import './ui.css';

interface Base { label: ReactNode; error?: string; hint?: ReactNode; className?: string; optional?: boolean }

function Shell({ id, label, error, hint, className = '', optional, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={`field${error ? ' has-error' : ''} ${className}`}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <span className="field__opt"> (optional)</span>}
      </label>
      {children}
      {error ? (
        <p className="field__error" id={`${id}-err`} role="alert">{error}</p>
      ) : hint ? (
        <p className="field__hint" id={`${id}-hint`}>{hint}</p>
      ) : null}
    </div>
  );
}

const describe = (id: string, error?: string, hint?: ReactNode) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined);

export function TextField({ label, error, hint, className, optional, ...input }: Base & ComponentProps<'input'>) {
  const auto = useId();
  const id = input.id ?? auto;
  return (
    <Shell id={id} label={label} error={error} hint={hint} className={className} optional={optional}>
      <input {...input} id={id} className="field__input" aria-invalid={!!error || undefined} aria-describedby={describe(id, error, hint)} />
    </Shell>
  );
}

export function SelectField({ label, error, hint, className, optional, children, ...select }: Base & ComponentProps<'select'>) {
  const auto = useId();
  const id = select.id ?? auto;
  return (
    <Shell id={id} label={label} error={error} hint={hint} className={className} optional={optional}>
      <select {...select} id={id} className="field__input field__select" aria-invalid={!!error || undefined} aria-describedby={describe(id, error, hint)}>
        {children}
      </select>
    </Shell>
  );
}

export function TextArea({ label, error, hint, className, optional, ...ta }: Base & ComponentProps<'textarea'>) {
  const auto = useId();
  const id = ta.id ?? auto;
  return (
    <Shell id={id} label={label} error={error} hint={hint} className={className} optional={optional}>
      <textarea {...ta} id={id} className="field__input field__textarea" aria-invalid={!!error || undefined} aria-describedby={describe(id, error, hint)} />
    </Shell>
  );
}
