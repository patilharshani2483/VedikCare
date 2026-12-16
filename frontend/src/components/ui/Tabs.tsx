import { useId, useRef, type ReactNode } from 'react';
import './ui.css';

/** WAI-ARIA tabs with roving focus and an animated indicator. Controlled. */
export function Tabs<T extends string>({ tabs, value, onChange, label, className = '', children }: {
  tabs: { id: T; label: ReactNode; disabled?: boolean }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  const base = useId();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = tabs.filter((t) => !t.disabled);

  const onKey = (e: React.KeyboardEvent) => {
    const i = enabled.findIndex((t) => t.id === value);
    let n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % enabled.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = enabled.length - 1;
    if (n < 0) return;
    e.preventDefault();
    onChange(enabled[n].id);
    refs.current[enabled[n].id]?.focus();
  };

  return (
    <div className={`tabs ${className}`}>
      <div className="tabs__list" role="tablist" aria-label={label} onKeyDown={onKey}>
        {tabs.map((t) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[t.id] = el; }}
            id={`${base}-t-${t.id}`}
            role="tab"
            type="button"
            className="tabs__tab"
            aria-selected={t.id === value}
            aria-controls={`${base}-p`}
            tabIndex={t.id === value ? 0 : -1}
            disabled={t.disabled}
            onClick={() => onChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {children !== undefined && (
        <div id={`${base}-p`} role="tabpanel" aria-labelledby={`${base}-t-${value}`} className="tabs__panel" key={value} tabIndex={0}>
          {children}
        </div>
      )}
    </div>
  );
}
