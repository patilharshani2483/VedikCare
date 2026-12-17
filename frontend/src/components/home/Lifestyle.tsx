import { tiltMove, tiltReset } from '../../hooks/useTilt';
import { howTo } from '../../content/site';
import { ButtonLink } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Picture } from '../ui/Picture';

/**
 * "Everyday rituals": an editorial mosaic of the brand's own photography. Every frame keeps
 * its photo's native aspect ratio (nothing cropped or stretched), with an asymmetric arch
 * silhouette, an inset champagne hairline, a hover zoom and a staggered reveal.
 */
export function Lifestyle() {
  const [after, morning, snack] = howTo.when;
  const d = (n: number) => ({ '--d': `${n * 0.08}s` }) as React.CSSProperties;

  return (
    <section className="section rit" aria-labelledby="rit-title">
      <span className="rit__blob rit__blob--a" aria-hidden="true" data-parallax="0.08" />
      <span className="rit__blob rit__blob--b" aria-hidden="true" data-parallax="-0.06" />
      <div className="container">
        <header className="rit__head">
          <div data-reveal>
            <p className="label label--rule">Everyday rituals</p>
            <h2 id="rit-title" className="display rit__title">Made for the moments <em>in between.</em></h2>
          </div>
          <ul className="rit__moments" data-stagger>
            {[after, morning, snack].map((w) => (
              <li key={w.title}><Icon name={w.icon} /> {w.title}</li>
            ))}
          </ul>
        </header>

        <div className="rit__grid" onPointerMove={tiltMove('.rit__tile')} onPointerLeave={tiltReset('.rit__tile')}>
          <figure className="rit__tile rit__tile--hero" data-reveal="wipe" style={d(0)}>
            <span className="rit__light" aria-hidden="true" />
            <div className="rit__media">
              <Picture base="/assets/brand/og-image" ext="jpg" small={720} width={1200} height={630} sizes="(max-width: 900px) 92vw, 56vw" alt="The VedikCare chocolate box of 28 serves beside a single-serve sachet, on a stone pedestal in soft morning light" />
            </div>
            <figcaption><span className="label">Chocolate</span> Box of 28 sachets</figcaption>
          </figure>

          <div className="rit__tile rit__tile--glass" data-reveal style={d(1)}>
            <span className="rit__light" aria-hidden="true" />
            <span className="rit__ring" aria-hidden="true" />
            <div className="rit__glass float">
              <Picture base="/assets/hero/glass-shake" width={416} height={915} alt="A glass of chocolate protein shake" />
            </div>
            <p className="rit__glass-cap"><Icon name={after.icon} /> {after.title}</p>
          </div>

          <blockquote className="rit__tile rit__quote" data-reveal style={d(2)}>
            <span className="rit__light" aria-hidden="true" />
            <p lang="hi-Latn">Ek sachet.<br /><em>Poora swaad.</em></p>
            <footer>One sachet. All the taste.</footer>
          </blockquote>

          <figure className="rit__tile rit__tile--coffee" data-reveal="wipe" style={d(3)}>
            <span className="rit__light" aria-hidden="true" />
            <div className="rit__media">
              <Picture base="/assets/product/coffee-box-and-sachet-1200" small={720} width={1200} height={800} sizes="(max-width: 900px) 92vw, 34vw" alt="VedikCare Protein Powder, coffee flavour: a box of 28 serves and a single-serve sachet" />
            </div>
            <figcaption><span className="label">Coffee</span> Coming soon</figcaption>
          </figure>

          <figure className="rit__tile rit__tile--vanilla" data-reveal="wipe" style={d(4)}>
            <span className="rit__light" aria-hidden="true" />
            <div className="rit__media">
              <Picture base="/assets/product/vanilla-box-and-sachet-1200" small={720} width={1200} height={800} sizes="(max-width: 900px) 92vw, 40vw" alt="VedikCare Protein Powder, vanilla flavour: a box of 28 serves and a single-serve sachet" />
            </div>
            <figcaption><span className="label">Vanilla</span> Coming soon</figcaption>
          </figure>

          <div className="rit__tile rit__end theme-dark" data-reveal style={d(5)}>
            <span className="rit__light" aria-hidden="true" />
            <div className="rit__end-copy">
              <p className="h2">Your shake, <em>anywhere.</em></p>
              <p className="rit__end-sub">28 single-serve sachets in every box. Tear, pour, shake.</p>
              <ButtonLink to="/shop" variant="gold" size="lg" arrow>Shop chocolate</ButtonLink>
            </div>
            <div className="rit__sachet float float--slow" aria-hidden="true">
              <Picture base="/assets/product/sachet-front-420" width={420} height={615} alt="" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
