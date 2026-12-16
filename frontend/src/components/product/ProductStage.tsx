import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Product } from '../../content/site';
import { Icon } from '../ui/Icon';
import './stage.css';

/** Ingredient decorations that ride on the platform surface (real ingredient photography). */
const DECOS = [
  { src: '/assets/ingredients/moringa.webp', name: 'Moringa', deg: 28 },
  { src: '/assets/ingredients/monk.webp', name: 'Monk fruit', deg: 118 },
  { src: '/assets/ingredients/pumpkin.webp', name: 'Pumpkin seed', deg: 208 },
  { src: '/assets/ingredients/fenugreek.webp', name: 'Fenugreek', deg: 298 },
];

const TOP_LAYERS = 14; // upper tier thickness (layers)
const BASE_LAYERS = 9; // lower tier
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

interface Props {
  product: Product;
  /** Seconds per full revolution of the platform. */
  period?: number;
  /** Load the product image eagerly (above the fold). */
  eager?: boolean;
  className?: string;
}

/**
 * A rotating display pedestal built in CSS 3D.
 *
 * - The platform (top surface, engraving and ingredient decorations) turns continuously.
 * - Drag / swipe spins it with inertia; hovering with a mouse eases it to a stop;
 *   arrow keys rotate it; a pause control satisfies WCAG 2.2.2.
 * - If `product.views` holds multi-angle renders, the product turns with the platform
 *   (true 360°). Without them the product stays front-facing — a flat photo is never
 *   spun to fake a rotation.
 * - Animation runs only while the stage is on screen; reduced-motion users get a still
 *   stage they can still turn by hand.
 */
export function ProductStage({ product, period = 18, eager = false, className = '' }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const plinthRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLImageElement>(null);
  const [paused, setPaused] = useState(false);
  const [touched, setTouched] = useState(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const stage = stageRef.current;
    const plinth = plinthRef.current;
    if (!stage || !plinth) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const baseSpeed = 360 / period; // deg per second
    let angle = 0;
    let speed = reduce.matches ? 0 : baseSpeed;
    let hover = false;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0; // deg/s from drag
    let nudge = 0; // pending keyboard rotation
    let raf = 0;
    let visible = false;
    let prev = performance.now();
    let viewIndex = -1;
    const views = product.views ?? [];
    views.forEach((src) => { const i = new Image(); i.src = src; });

    // Only the two rotating layers read --a: setting it on them (not on the whole plinth)
    // keeps the per-frame style recalculation to the smallest possible subtree.
    const spinners = plinth.querySelectorAll<HTMLElement>('.plinth__top, .plinth__spin');
    const apply = () => {
      const a = `${angle.toFixed(2)}deg`;
      spinners.forEach((el) => el.style.setProperty('--a', a));
      if (views.length && viewRef.current) {
        const n = views.length;
        const idx = ((Math.round((((angle % 360) + 360) % 360) / (360 / n)) % n) + n) % n;
        if (idx !== viewIndex) {
          viewIndex = idx;
          viewRef.current.src = views[idx];
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!dragging) {
        const target = pausedRef.current || hover || reduce.matches ? 0 : baseSpeed;
        speed += (target - speed) * Math.min(1, dt * 2.2);
        velocity *= Math.pow(0.04, dt); // inertia decay
        if (Math.abs(velocity) < 0.5) velocity = 0;
        const step = nudge * Math.min(1, dt * 8);
        nudge -= step;
        angle += (speed + velocity) * dt + step;
      }
      apply();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (!raf && visible) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden;
      if (visible) start();
    }, { rootMargin: '120px' });
    io.observe(stage);
    const onVis = () => { visible = !document.hidden; if (visible) start(); };
    document.addEventListener('visibilitychange', onVis);

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      lastX = e.clientX;
      lastT = performance.now();
      velocity = 0;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-dragging');
      setTouched(true);
      start();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && !dragging) {
        const r = stage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        stage.style.setProperty('--ry', `${(nx * 14).toFixed(2)}deg`);
        stage.style.setProperty('--rx', `${(-ny * 5).toFixed(2)}deg`);
      }
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const deg = dx * 0.45;
      angle += deg;
      const dtm = Math.max(8, now - lastT);
      velocity = (deg / dtm) * 1000 * 0.6 + velocity * 0.4;
      lastX = e.clientX;
      lastT = now;
      apply();
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      try { stage.releasePointerCapture(e.pointerId); } catch { /* already released */ }
      velocity = Math.max(-720, Math.min(720, velocity));
    };
    const onEnter = (e: PointerEvent) => { if (e.pointerType === 'mouse') hover = true; };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        hover = false;
        stage.style.setProperty('--ry', '0deg');
        stage.style.setProperty('--rx', '0deg');
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') nudge -= 30;
      else if (e.key === 'ArrowRight') nudge += 30;
      else return;
      e.preventDefault();
      setTouched(true);
      start();
    };

    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('pointerenter', onEnter);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('keydown', onKey);
    apply();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('pointerenter', onEnter);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('keydown', onKey);
    };
  }, [period, product.views]);

  const hasViews = !!product.views?.length;
  const isCutout = !!product.cutout || hasViews;

  return (
    <div className={`stage ${className}`} style={{ '--accent': product.accent } as CSSProperties}>
      <div
        ref={stageRef}
        className="stage__frame"
        tabIndex={0}
        role="group"
        aria-roledescription="3D product display"
        aria-label={`${product.stageAlt}, on a rotating display platform. Drag, or use the left and right arrow keys, to turn the platform.`}
      >
        <div className="stage__wall" aria-hidden="true">
          <div className="stage__arch" />
          <div className="stage__light" />
          <div className="stage__leaves" />
        </div>
        <div className="stage__floor" aria-hidden="true" />

        <div className="stage__scene">
          <div ref={plinthRef} className="plinth">
            {/* Lower tier — wider, rests on the floor */}
            {Array.from({ length: BASE_LAYERS }, (_, i) => (
              <div key={`b${i}`} className={`plinth__layer plinth__layer--base${i === 0 ? ' plinth__layer--lip' : ''}`} style={{ '--z': TOP_LAYERS + 2 + i } as CSSProperties} />
            ))}
            {/* Upper tier — gold rim then ivory body */}
            {Array.from({ length: TOP_LAYERS }, (_, i) => (
              <div key={`t${i}`} className={`plinth__layer${i < 3 ? ' plinth__layer--gold' : ''}`} style={{ '--z': i } as CSSProperties} />
            ))}

            {/* Rotating surface */}
            <div className="plinth__top" aria-hidden="true">
              <svg viewBox="0 0 400 400" className="plinth__engrave">
                <defs>
                  <radialGradient id="pg" cx="38%" cy="32%" r="80%">
                    <stop offset="0" stopColor="#fffefb" />
                    <stop offset=".6" stopColor="#f7efe2" />
                    <stop offset="1" stopColor="#e9dcc8" />
                  </radialGradient>
                </defs>
                <circle cx="200" cy="200" r="200" fill="url(#pg)" />
                <circle cx="200" cy="200" r="191" fill="none" stroke="#c49a58" strokeWidth="2.4" />
                <circle cx="200" cy="200" r="184" fill="none" stroke="#c49a58" strokeWidth=".8" opacity=".7" />
                {TICKS.map((d) => (
                  <line key={d} x1="200" y1="20" x2="200" y2={d % 30 === 0 ? 34 : 27} stroke="#c49a58" strokeWidth={d % 30 === 0 ? 1.6 : 0.8} opacity=".75" transform={`rotate(${d} 200 200)`} />
                ))}
                <circle cx="200" cy="200" r="122" fill="none" stroke="#c49a58" strokeWidth=".9" strokeDasharray="2 6" opacity=".8" />
                {Array.from({ length: 8 }, (_, i) => (
                  <path key={i} d="M200 92 C214 112 214 132 200 148 C186 132 186 112 200 92Z" fill="none" stroke="#c49a58" strokeWidth="1" opacity=".55" transform={`rotate(${i * 45} 200 200)`} />
                ))}
                <circle cx="200" cy="200" r="58" fill="none" stroke="#c49a58" strokeWidth="1.2" opacity=".6" />
              </svg>
            </div>
            <div className="plinth__gloss" aria-hidden="true" />

            <div className="plinth__spin" aria-hidden="true">
              {DECOS.map((d) => (
                <div key={d.name} className="deco" style={{ '--t': `${d.deg}deg` } as CSSProperties}>
                  <div className="deco__stand">
                    <img src={d.src} alt="" width={180} height={180} loading="lazy" decoding="async" draggable={false} />
                  </div>
                </div>
              ))}
            </div>

            <div className="plinth__shadow" aria-hidden="true" />

            <div className={`plinth__product${isCutout ? '' : ' plinth__product--framed'}`}>
              <div className="product-float">
                {hasViews ? (
                  <img ref={viewRef} src={product.views![0]} alt={product.stageAlt} draggable={false} />
                ) : product.cutout ? (
                  <picture>
                    <source type="image/avif" srcSet={`${product.cutout}-420.avif 420w, ${product.cutout}.avif 620w`} sizes="(max-width: 700px) 46vw, 300px" />
                    <img
                      src={`${product.cutout}.webp`}
                      srcSet={`${product.cutout}-420.webp 420w, ${product.cutout}.webp 620w`}
                      sizes="(max-width: 700px) 46vw, 300px"
                      alt={product.stageAlt}
                      width={620}
                      height={908}
                      draggable={false}
                      loading={eager ? 'eager' : 'lazy'}
                      fetchPriority={eager ? 'high' : undefined}
                    />
                  </picture>
                ) : product.photo ? (
                  <div className="arch-frame">
                    <picture>
                      <source type="image/avif" srcSet={`${product.photo.base.replace(/-\d+$/, '')}-720.avif`} />
                      <img src={`${product.photo.base.replace(/-\d+$/, '')}-720.webp`} alt={product.stageAlt} width={720} height={480} draggable={false} loading="lazy" />
                    </picture>
                    {!product.inStock && <span className="arch-frame__tag">Coming soon</span>}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className={`stage__hint${touched ? ' is-hidden' : ''}`} aria-hidden="true">
          <Icon name="drag" /> Drag to turn
        </div>
      </div>

      <button
        type="button"
        className="stage__pause"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? 'Resume platform rotation' : 'Pause platform rotation'}
      >
        <Icon name={paused ? 'play' : 'pause'} />
      </button>
    </div>
  );
}
