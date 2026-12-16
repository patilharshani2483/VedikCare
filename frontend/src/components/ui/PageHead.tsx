import type { ReactNode } from 'react';
import { Breadcrumbs } from './Breadcrumbs';

export function PageHead({ crumb, eyebrow, title, accent, intro, children, aside, tone = 'cream' }: {
  crumb: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  tone?: 'cream' | 'ivory';
}) {
  return (
    <section className={`page-head ${tone === 'cream' ? 'theme-cream' : ''}`} aria-labelledby="page-title">
      <div className={`container page-head__grid${aside ? ' has-aside' : ''}`}>
        <div>
          <div className="page-head__crumbs"><Breadcrumbs items={[{ label: crumb }]} /></div>
          <p className="label label--rule hero__in" style={{ '--i': 0 } as React.CSSProperties}>{eyebrow}</p>
          <h1 id="page-title" className="h1 page-head__title">
            <span className="hero__line"><span style={{ '--i': 1 } as React.CSSProperties}>{title}</span></span>
            {accent && <span className="hero__line"><span style={{ '--i': 2 } as React.CSSProperties}><em>{accent}</em></span></span>}
          </h1>
          {intro && <p className="lead hero__in" style={{ '--i': 3 } as React.CSSProperties}>{intro}</p>}
          {children}
        </div>
        {aside && <div className="page-head__aside hero__in" style={{ '--i': 3 } as React.CSSProperties}>{aside}</div>}
      </div>
    </section>
  );
}
