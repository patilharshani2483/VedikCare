import { useEffect, useRef } from 'react';
import { howTo } from '../../content/site';
import { ButtonLink } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Picture } from '../ui/Picture';

/**
 * "Everyday rituals" — a horizontal film strip of the brand's own photography.
 * Desktop: the section pins and vertical scroll drives the strip sideways.
 * Tablet / mobile / reduced motion: a native swipeable row with scroll-snap.
 */
export function Lifestyle() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const intro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sec = section.current;
    const tr = track.current;
    if (!sec || !tr) return;
    const pinned = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
    let distance = 0;
    let raf = 0;

    const measure = () => {
      if (!pinned.matches) {
        sec.style.height = '';
        tr.style.transform = '';
        if (intro.current) intro.current.style.transform = '';
        return;
      }
      distance = Math.max(0, tr.scrollWidth - window.innerWidth);
      sec.style.height = `${distance + window.innerHeight}px`;
      update();
    };
    const update = () => {
      raf = 0;
      if (!pinned.matches) return;
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      tr.style.transform = `translate3d(${(-p * distance).toFixed(1)}px, 0, 0)`;
      if (intro.current) intro.current.style.transform = tr.style.transform;
      tr.style.setProperty('--p', p.toFixed(4));
      if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    pinned.addEventListener('change', measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      pinned.removeEventListener('change', measure);
    };
  }, []);

  const [after, morning, snack] = howTo.when;

  return (
    <section ref={section} className="reel" aria-labelledby="reel-title">
      <div className="reel__sticky">
        {/* Desktop: travels with the strip (same transform). Mobile: a heading above the swipe row. */}
        <div ref={intro} className="reel__intro">
          <p className="label label--rule">Everyday rituals</p>
          <h2 id="reel-title" className="display reel__title">Made for the moments <em>in between.</em></h2>
          <p className="reel__hint" aria-hidden="true"><span className="reel__hint-line" /> Scroll</p>
        </div>
        <div ref={track} className="reel__track">
          <div className="reel__spacer" aria-hidden="true" />

          <figure className="reel__panel reel__photo reel__photo--wide">
            <Picture base="/assets/brand/og-image" ext="jpg" small={720} width={1200} height={630} sizes="(max-width: 900px) 86vw, 52vw" alt="The VedikCare chocolate box of 28 serves beside a single-serve sachet, on a stone pedestal in soft morning light" />
            <figcaption><span className="label">Chocolate</span> Box of 28 sachets</figcaption>
          </figure>

          <div className="reel__panel reel__moment reel__moment--sage">
            <span className="blob reel__blob" aria-hidden="true" />
            <div className="reel__glass float">
              <Picture base="/assets/hero/glass-shake" width={416} height={915} alt="A glass of chocolate protein shake" />
            </div>
            <div className="reel__moment-text">
              <Icon name={after.icon} />
              <p className="reel__moment-title">{after.title}</p>
            </div>
          </div>

          <blockquote className="reel__panel reel__quote theme-dark">
            <p lang="hi-Latn">Ek sachet.<br /><em>Poora swaad.</em></p>
            <footer>One sachet. All the taste.</footer>
          </blockquote>

          <figure className="reel__panel reel__photo reel__photo--tall">
            <Picture base="/assets/product/coffee-box-and-sachet-1200" small={720} width={1200} height={800} sizes="(max-width: 900px) 86vw, 38vw" alt="VedikCare Protein Powder, coffee flavour: a box of 28 serves and a single-serve sachet" />
            <figcaption><span className="label">Coffee</span> Coming soon</figcaption>
          </figure>

          <div className="reel__panel reel__moments">
            {[morning, snack].map((w) => (
              <div key={w.title} className="reel__chip glass">
                <Icon name={w.icon} />
                <p className="reel__moment-title">{w.title}</p>
              </div>
            ))}
            <div className="reel__sachet float float--slow">
              <Picture base="/assets/product/sachet-front-420" width={420} height={615} alt="" />
            </div>
          </div>

          <figure className="reel__panel reel__photo reel__photo--tall">
            <Picture base="/assets/product/vanilla-box-and-sachet-1200" small={720} width={1200} height={800} sizes="(max-width: 900px) 86vw, 38vw" alt="VedikCare Protein Powder, vanilla flavour: a box of 28 serves and a single-serve sachet" />
            <figcaption><span className="label">Vanilla</span> Coming soon</figcaption>
          </figure>

          <div className="reel__panel reel__end">
            <p className="h2">Your shake, <em>anywhere.</em></p>
            <ButtonLink to="/shop" size="lg" arrow>Shop chocolate</ButtonLink>
          </div>
        </div>
        <span className="reel__progress" aria-hidden="true"><span ref={bar} /></span>
      </div>
    </section>
  );
}
