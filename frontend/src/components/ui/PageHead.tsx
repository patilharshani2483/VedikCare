import type { ReactNode } from 'react';
import { Breadcrumbs } from './Breadcrumbs';

const LEAF = 'M50 4C22 26 10 58 26 92c4 8 10 4 12-2C50 62 60 34 50 4z';

/** Botanical composition for text-only page heads: morphing light, an arch window, rings and leaves. */
function HeadDeco() {
  return (
    <div className="page-head__deco" aria-hidden="true">
      <span className="page-head__blob" />
      <span className="page-head__arch"><span /></span>
      <span className="page-head__ring" />
      {['a', 'b', 'c'].map((k) => (
        <svg key={k} className={`page-head__leaf page-head__leaf--${k}`} viewBox="0 0 100 100"><path d={LEAF} /><path d="M50 8C44 40 38 66 30 90" fill="none" /></svg>
      ))}
    </div>
  );
}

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
      {!aside && <HeadDeco />}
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
