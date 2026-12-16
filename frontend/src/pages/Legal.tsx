import { Link } from 'react-router';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import legal from '../content/legal.json';
import { policies } from '../content/site';
import { Seo, breadcrumbLd } from '../lib/seo';
import './pages.css';

type Block = string | { list: string[] };
interface Doc { path: string; title: string; description: string; updated: string; intro: string[]; sections: { id: string; heading: string; body: Block[] }[] }
export type LegalKey = 'privacy' | 'shipping' | 'refund' | 'terms';

const others: { key: LegalKey; label: string }[] = [
  { key: 'shipping', label: 'Shipping policy' },
  { key: 'refund', label: 'Refund & cancellation' },
  { key: 'privacy', label: 'Privacy notice' },
  { key: 'terms', label: 'Terms of service' },
];

/** Policy documents — text carried over verbatim from the existing site. */
export default function Legal({ doc }: { doc: LegalKey }) {
  const d = (legal as Record<LegalKey, Doc>)[doc];
  return (
    <>
      <Seo title={`${d.title} · VedikCare`} description={d.description} path={d.path} type="article" jsonLd={[breadcrumbLd([{ name: 'Home', path: '/' }, { name: d.title, path: d.path }])]} />
      <div className="legal container">
        <div className="legal__crumbs"><Breadcrumbs items={[{ label: d.title }]} /></div>
        <div className="legal__grid">
          <aside className="legal__toc" aria-label="On this page">
            <p className="label">On this page</p>
            <ol>{d.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.heading.replace(/^\d+\.\s*/, '')}</a></li>)}</ol>
            <p className="label legal__other">Policies</p>
            <ul>{others.map((o) => <li key={o.key}><Link to={policies[o.key]} aria-current={o.key === doc ? 'page' : undefined}>{o.label}</Link></li>)}</ul>
          </aside>
          <article className="legal__doc">
            <h1 className="h1">{d.title}</h1>
            <p className="legal__updated">Last updated: {d.updated}</p>
            {d.intro.map((p, i) => <p key={i} className="legal__intro">{p}</p>)}
            {d.sections.map((s) => (
              <section key={s.id} id={s.id} className="legal__sec">
                <h2 className="h3">{s.heading}</h2>
                {s.body.map((b, i) => (typeof b === 'string' ? <p key={i}>{b}</p> : <ul key={i}>{b.list.map((li, n) => <li key={n}>{li}</li>)}</ul>))}
              </section>
            ))}
          </article>
        </div>
      </div>
    </>
  );
}
