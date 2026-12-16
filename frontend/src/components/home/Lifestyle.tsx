import { howTo } from '../../content/site';
import { Icon } from '../ui/Icon';
import { Picture } from '../ui/Picture';
import { SectionHead } from '../ui/SectionHead';

/** Asymmetrical editorial grid built only from the brand's own photography. */
export function Lifestyle() {
  return (
    <section className="section life" aria-labelledby="life-title">
      <div className="container">
        <div className="life__head">
          <SectionHead id="life-title" eyebrow="Everyday rituals" title="Made for the moments" accent="in between." />
          <p className="lead" data-reveal>At home, at work or on the road — slip a sachet in your bag and your shake is never more than 200 ml away.</p>
        </div>

        <div className="life__grid">
          <figure className="life__a" data-reveal="image">
            <Picture base="/assets/brand/og-image" ext="jpg" small={720} width={1200} height={630} sizes="(max-width: 900px) 100vw, 58vw" alt="The VedikCare chocolate box of 28 serves beside a single-serve sachet, on a stone pedestal in soft morning light" />
            <figcaption><span className="label">Chocolate</span> The box of 28 — a month of single serves.</figcaption>
          </figure>

          <div className="life__b" data-reveal>
            <p className="label">When to use</p>
            <ul>
              {howTo.when.map((w) => (
                <li key={w.title}>
                  <Icon name={w.icon} />
                  <div>
                    <p className="life__when">{w.title}</p>
                    <p className="muted">{w.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <figure className="life__c" data-reveal style={{ '--d': '.1s' } as React.CSSProperties}>
            <div className="life__glass">
              <Picture base="/assets/hero/glass-shake" width={416} height={915} alt="A glass of chocolate protein shake made with milk" />
            </div>
            <figcaption>Serving suggestion</figcaption>
          </figure>

          <blockquote className="life__d theme-dark" data-reveal>
            <p lang="hi-Latn">“Ek sachet.<br /><em>Poora swaad.”</em></p>
            <footer>One sachet. All the taste.</footer>
          </blockquote>

          <figure className="life__e" data-reveal="image">
            <Picture base="/assets/product/coffee-box-and-sachet-1200" small={720} width={1200} height={800} sizes="(max-width: 900px) 100vw, 40vw" alt="VedikCare Protein Powder, coffee flavour: a box of 28 serves and a single-serve sachet" />
            <figcaption><span className="label">Coffee · coming soon</span> The same 24 g protein per sachet.</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
