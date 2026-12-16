import { useEffect, useRef } from 'react';
import { ButtonLink } from '../ui/Button';

const STICKER = 'EK SACHET • POORA SWAAD • EK SACHET • POORA SWAAD • ';

/**
 * Editorial split hero: serif headline on the left, an arched still-life on the right
 * built from the brand's own cut-outs (sachet, finished shake, ingredients). Subtle
 * pointer and scroll parallax; static under reduced motion.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => el.style.setProperty('--sy', String(Math.min(1, window.scrollY / 700))));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <section ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__ring hero__ring--1" />
        <span className="hero__ring hero__ring--2" />
        <span className="hero__beam" />
      </div>

      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="label label--rule hero__in" style={{ '--i': 0 } as React.CSSProperties}>Chocolate protein · Single serve</p>
          <h1 id="hero-title" className="display hero__title">
            <span className="hero__line"><span style={{ '--i': 1 } as React.CSSProperties}>One sachet.</span></span>
            <span className="hero__line"><span style={{ '--i': 2 } as React.CSSProperties}>One perfect</span></span>
            <span className="hero__line"><span style={{ '--i': 3 } as React.CSSProperties}><em>shake.</em></span></span>
          </h1>
          <p className="lead hero__in" style={{ '--i': 4 } as React.CSSProperties}>
            24 g protein. Zero added sugar. Crafted with Indian botanicals and a probiotic — pre-measured in one 36 g sachet.
          </p>
          <div className="hero__ctas hero__in" style={{ '--i': 5 } as React.CSSProperties}>
            <ButtonLink to="/shop" size="lg" arrow>Shop now</ButtonLink>
            <ButtonLink to="/about" size="lg" variant="outline">Explore our story</ButtonLink>
          </div>
          <dl className="hero__stats hero__in" style={{ '--i': 6 } as React.CSSProperties}>
            <div><dt>Protein per serve</dt><dd><span className="tabular">24</span><small>g</small></dd></div>
            <div><dt>Added sugar</dt><dd><span className="tabular">0</span><small>g</small></dd></div>
            <div><dt>Single-serve sachet</dt><dd><span className="tabular">36</span><small>g</small></dd></div>
          </dl>
        </div>

        <div className="hero__art" aria-hidden="true">
          <div className="hero__arch">
            <span className="hero__flutes" />
            <span className="hero__dapple" />
          </div>
          <div className="hero__pedestal"><span /></div>
          <div className="hero__glass">
            <picture>
              <source type="image/avif" srcSet="/assets/hero/glass-shake.avif" />
              <img src="/assets/hero/glass-shake.webp" alt="" width={416} height={915} fetchPriority="low" />
            </picture>
          </div>
          <div className="hero__sachet">
            <picture>
              <source type="image/avif" srcSet="/assets/product/sachet-front-420.avif 420w, /assets/product/sachet-front.avif 620w" sizes="(max-width: 900px) 52vw, 30vw" />
              <img
                src="/assets/product/sachet-front.webp"
                srcSet="/assets/product/sachet-front-420.webp 420w, /assets/product/sachet-front.webp 620w"
                sizes="(max-width: 900px) 52vw, 30vw"
                alt=""
                width={620}
                height={908}
                fetchPriority="high"
              />
            </picture>
          </div>
          <img className="hero__ing hero__ing--1" src="/assets/ingredients/moringa.webp" alt="" width={180} height={180} />
          <img className="hero__ing hero__ing--2" src="/assets/ingredients/monk.webp" alt="" width={180} height={180} />
          <img className="hero__ing hero__ing--3" src="/assets/ingredients/pumpkin.webp" alt="" width={180} height={180} />
          <svg className="hero__sticker" viewBox="0 0 200 200">
            <defs><path id="sticker-path" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" /></defs>
            <circle cx="100" cy="100" r="98" fill="#2B160F" />
            <text><textPath href="#sticker-path" startOffset="0">{STICKER}</textPath></text>
            <path transform="translate(76 72) scale(2)" d="M12 20V9M12 13c-3 0-5-2-5-5 3 0 5 2 5 5zM12 11c3 0 5-2 5-5-3 0-5 2-5 5z" fill="none" stroke="#C49A58" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      {/* Visually hidden description of the composition for screen readers */}
      <p className="sr-only">VedikCare chocolate protein sachet beside a glass of chocolate shake, with moringa, monk fruit and pumpkin seed.</p>
    </section>
  );
}
