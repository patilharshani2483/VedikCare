import type { ReactNode } from 'react';

/** Eyebrow + serif heading (+ optional italic accent line) + intro. */
export function SectionHead({ eyebrow, title, accent, intro, id, as: H = 'h2', align = 'left', size = 'h2', className = '', children }: {
  eyebrow?: string;
  title: ReactNode;
  accent?: ReactNode;
  intro?: ReactNode;
  id?: string;
  as?: 'h1' | 'h2' | 'h3';
  align?: 'left' | 'center';
  size?: 'display' | 'h1' | 'h2' | 'h3';
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header className={`shead shead--${align} ${className}`}>
      {eyebrow && <p className="label label--rule" data-reveal>{eyebrow}</p>}
      <H id={id} className={size} data-reveal style={{ '--d': '.08s' } as React.CSSProperties}>
        {title}
        {accent && <> <em>{accent}</em></>}
      </H>
      {intro && <p className="lead" data-reveal style={{ '--d': '.16s' } as React.CSSProperties}>{intro}</p>}
      {children}
    </header>
  );
}
