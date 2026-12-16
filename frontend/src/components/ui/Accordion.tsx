import { useId, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import './ui.css';

interface Item { id?: string; title: ReactNode; content: ReactNode; meta?: ReactNode }

/**
 * Accessible disclosure accordion (button + region). Height animates via CSS grid rows,
 * so it stays smooth without measuring the DOM. Arrow keys move between headers.
 */
export function Accordion({ items, defaultOpen = -1, single = false, className = '', headingLevel = 3 }: {
  items: Item[];
  defaultOpen?: number;
  single?: boolean;
  className?: string;
  headingLevel?: 2 | 3 | 4;
}) {
  const base = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen >= 0 ? [defaultOpen] : []));
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const H = `h${headingLevel}` as 'h3';

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(single ? [] : prev);
      if (prev.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const max = items.length - 1;
    const go = (n: number) => { e.preventDefault(); refs.current[n]?.focus(); };
    if (e.key === 'ArrowDown') go(i === max ? 0 : i + 1);
    else if (e.key === 'ArrowUp') go(i === 0 ? max : i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(max);
  };

  return (
    <div className={`acc ${className}`}>
      {items.map((it, i) => {
        const isOpen = open.has(i);
        const bid = `${base}-b${i}`;
        const pid = `${base}-p${i}`;
        return (
          <div className={`acc__item${isOpen ? ' is-open' : ''}`} key={i} id={it.id}>
            <H className="acc__heading">
              <button
                ref={(el) => { refs.current[i] = el; }}
                id={bid}
                type="button"
                className="acc__trigger"
                aria-expanded={isOpen}
                aria-controls={pid}
                onClick={() => toggle(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                {it.meta && <span className="acc__meta">{it.meta}</span>}
                <span className="acc__title">{it.title}</span>
                <span className="acc__icon" aria-hidden="true"><Icon name="plus" /></span>
              </button>
            </H>
            <div id={pid} role="region" aria-labelledby={bid} className="acc__panel" inert={!isOpen}>
              <div className="acc__inner"><div className="acc__content">{it.content}</div></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
