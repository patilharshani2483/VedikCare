import { useEffect, useRef } from 'react';
import { PRICE } from '../../content/site';
import { useQuickAdd } from '../../hooks/useQuickAdd';
import { formatINR } from '../../lib/money';
import { ButtonLink } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { CountUp } from '../ui/CountUp';
import { GoldField } from './GoldField';

/** Orbit beads: angle around the ring. */
const BEADS = [0, 130, 235];
const Orbit = ({ side }: { side: 'back' | 'front' }) => (
  <span className={`hero__orbit hero__orbit--${side}`}>
    <span className="hero__orbit-plane">
      <span className="hero__orbit-spin">{BEADS.map((a) => <i key={a} style={{ '--a': `${a}deg` } as React.CSSProperties} />)}</span>
    </span>
  </span>
);

const STICKER = 'EK SACHET • POORA SWAAD • EK SACHET • POORA SWAAD • ';

/** Gold motes: fixed positions so server and client markup match. [x%, y%, size px, duration s, delay s] */
const DUST = [
  [6, 64, 5, 11, 0], [14, 28, 3, 9, -2], [24, 80, 4, 12, -5], [33, 40, 3, 10, -1], [42, 86, 5, 13, -7],
  [58, 30, 3, 9, -3], [67, 78, 4, 11, -6], [76, 22, 5, 12, -4], [86, 60, 3, 10, -8], [94, 36, 4, 14, -9],
  [50, 14, 3, 12, -2.5], [20, 52, 4, 10, -6.5], [9, 12, 3, 13, -4], [72, 50, 3, 9, -1.5], [38, 18, 4, 11, -8.5],
  [90, 84, 5, 12, -3.5], [3, 40, 3, 10, -5.5], [62, 92, 4, 13, -2],
];

/** Botanical leaf silhouettes drifting at the edges: [class, rotation deg]. Decorative only. */
const LEAVES = [['l1', -24], ['l2', 38], ['l3', 160], ['l4', -140]] as const;
const LEAF = 'M50 4C22 26 10 58 26 92c4 8 10 4 12-2C50 62 60 34 50 4z';

/** The real ingredients floating around the product. Depth drives pointer parallax. */
const INGREDIENTS = [
  { img: 'moringa', name: 'Moringa', cls: 'a', depth: 26 },
  { img: 'monk', name: 'Monk fruit', cls: 'b', depth: -22 },
  { img: 'pumpkin', name: 'Pumpkin seed', cls: 'c', depth: 16 },
  { img: 'pea', name: 'Pea protein', cls: 'd', depth: -14 },
  { img: 'fenugreek', name: 'Fenugreek', cls: 'e', depth: 20 },
];

/**
 * Cinematic opening: a centred, choreographed composition. The background reveals, the
 * heading rises line by line, the product scales onto a gold-rimmed pedestal inside
 * concentric rings, and the brand's real ingredients float at different depths (pointer
 * parallax on desktop; each names itself on hover). Static under reduced motion.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { addQty, added } = useQuickAdd();

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const tick = () => {
      // ease toward the pointer for a weighty, luxurious drift
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      el.style.setProperty('--px', cx.toFixed(4));
      el.style.setProperty('--py', cy.toFixed(4));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      kick();
    };
    const onLeave = () => { tx = 0; ty = 0; kick(); };
    let sraf = 0;
    const onScroll = () => {
      cancelAnimationFrame(sraf);
      sraf = requestAnimationFrame(() => el.style.setProperty('--sy', String(Math.min(1, window.scrollY / 800))));
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(sraf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__glow" />
        <span className="hero__blob hero__blob--1" />
        <span className="hero__blob hero__blob--2" />
        <span className="hero__blob hero__blob--3" />
        <span className="hero__spot" />
        <span className="hero__ring hero__ring--1" />
        <span className="hero__ring hero__ring--2" />
        <span className="hero__ring hero__ring--3" />
        <span className="hero__beam" />
        <GoldField />
        {LEAVES.map(([c, r]) => (
          <svg key={c} className={`hero__leaf hero__leaf--${c}`} viewBox="0 0 100 100" style={{ '--r': `${r}deg` } as React.CSSProperties}>
            <path d={LEAF} />
            <path d="M50 8C44 40 38 66 30 90" fill="none" />
          </svg>
        ))}
        <div className="dust">
          {DUST.map(([x, y, s, t, d], i) => (
            <i key={i} style={{ left: `${x}%`, top: `${y}%`, '--s': `${s}px`, '--t': `${t}s`, '--dl': `${d}s`, '--x': `${i % 2 ? 14 : -12}px` } as React.CSSProperties} />
          ))}
        </div>
      </div>

      <div className="container hero__grid">
        <p className="label hero__eyebrow hero__in" style={{ '--i': 0 } as React.CSSProperties}>
          <span className="hero__eyebrow-line" />Chocolate protein · Single serve<span className="hero__eyebrow-line" />
        </p>

        <h1 id="hero-title" className="hero__title">
          <span className="hero__line"><span style={{ '--i': 1 } as React.CSSProperties}>One sachet.</span></span>{' '}
          <span className="hero__line"><span style={{ '--i': 2 } as React.CSSProperties}><em>One perfect shake.</em></span></span>
        </h1>

        <div className="hero__side hero__side--l hero__in" style={{ '--i': 7 } as React.CSSProperties}>
          <p className="hero__lead">Indian botanicals, a probiotic and 24 g protein — sealed in one sachet.</p>
          <p className="hero__price"><span className="tabular">{formatINR(PRICE.unitPaise)}</span> <s className="tabular">{formatINR(PRICE.mrpPaise, true)}</s> <span className="badge badge--gold">{PRICE.discountPercent}% off</span> <small>Box of 28 sachets</small></p>
          <div className="hero__ctas">
            <button type="button" className={`btn btn--terra btn--lg hero__add${added ? ' is-added' : ''}`} onClick={() => addQty(1)}>
              <Icon name={added ? 'check' : 'cart'} /><span>{added ? 'Added to bag' : 'Add to cart'}</span>
            </button>
            <ButtonLink to="/#shop-now" size="lg" variant="outline" arrow>All flavours</ButtonLink>
          </div>
        </div>

        <div className="hero__art" aria-hidden="true">
          <span className="hero__arch"><span /></span>
          <span className="hero__halo" />
          <Orbit side="back" />
          <Orbit side="front" />
          <div className="hero__pedestal">
            <span className="hero__pbody" />
            <span className="hero__ptop">
              <img className="hero__reflect" src="/assets/product/sachet-front-420.webp" alt="" width={420} height={615} loading="lazy" />
            </span>
          </div>
          <div className="hero__glass">
            <picture className="float float--slow">
              <source type="image/avif" srcSet="/assets/hero/glass-shake.avif" />
              <img src="/assets/hero/glass-shake.webp" alt="" width={416} height={915} fetchPriority="low" />
            </picture>
          </div>
          <div className="hero__sachet">
            <picture className="float">
              <source type="image/avif" srcSet="/assets/product/sachet-front-420.avif 420w, /assets/product/sachet-front.avif 620w" sizes="(max-width: 1000px) 40vw, 18vw" />
              <img
                src="/assets/product/sachet-front.webp"
                srcSet="/assets/product/sachet-front-420.webp 420w, /assets/product/sachet-front.webp 620w"
                sizes="(max-width: 1000px) 40vw, 18vw"
                alt=""
                width={620}
                height={908}
                fetchPriority="high"
              />
            </picture>
          </div>
          {INGREDIENTS.map((g, n) => (
            <span key={g.img} className={`hero__ing hero__ing--${g.cls}`} data-name={g.name} style={{ '--depth': g.depth, '--n': n } as React.CSSProperties}>
              <span className="hero__orb"><img src={`/assets/ingredients/${g.img}.webp`} alt="" width={180} height={180} /></span>
            </span>
          ))}
          <svg className="hero__sticker" viewBox="0 0 200 200">
            <defs><path id="sticker-path" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" /></defs>
            <circle cx="100" cy="100" r="98" fill="#2b160f" />
            <circle cx="100" cy="100" r="92" fill="none" stroke="#C49A58" strokeOpacity=".55" />
            <text><textPath href="#sticker-path" startOffset="0">{STICKER}</textPath></text>
            <path transform="translate(76 72) scale(2)" d="M12 20V9M12 13c-3 0-5-2-5-5 3 0 5 2 5 5zM12 11c3 0 5-2 5-5-3 0-5 2-5 5z" fill="none" stroke="#C49A58" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <dl className="hero__side hero__side--r hero__stats hero__in" style={{ '--i': 8 } as React.CSSProperties}>
          <div><dt>Protein per serve</dt><dd><CountUp value={24} immediate duration={1800} /><small>g</small></dd></div>
          <div><dt>Added sugar</dt><dd><span className="tabular">0</span><small>g</small></dd></div>
          <div><dt>Single-serve sachet</dt><dd><CountUp value={36} immediate duration={1800} /><small>g</small></dd></div>
        </dl>
      </div>

      <a href="#collection" className="scroll-cue hero__cue" aria-label="Scroll to the collection">
        <span>Discover</span>
        <span className="scroll-cue__line" aria-hidden="true" />
      </a>
      <p className="sr-only">VedikCare chocolate protein sachet on a champagne-rimmed pedestal beside a glass of chocolate shake, in a champagne-lit arch, surrounded by moringa, monk fruit, pumpkin seed, pea and fenugreek.</p>
    </section>
  );
}
