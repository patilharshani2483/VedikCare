import { useEffect, useRef, useState } from 'react';
import { howTo } from '../../content/site';
import { SectionHead } from '../ui/SectionHead';

interface FrameMeta {
  count: number;
  files: string[];
  frameSize: { w: number; h: number };
  liquidSurfaceY_fractionOfFrame: number[];
  pourStreamX_fractionOfFrame: number;
}

const STEP_AT = [0, 0.42, 0.74]; // scroll progress where each step begins
const STREAM_END = 28; // last frame with powder still pouring (per the frame metadata)

/**
 * Scroll-scrubbed preparation sequence built from the brand's 46 real frames of powder
 * meeting milk. The frames have the stream above the surface removed; per their notes,
 * the stream is drawn in code from the sachet opening down to the measured liquid surface.
 */
export function HowToUse() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const [frame, setFrame] = useState(0);
  const [meta, setMeta] = useState<FrameMeta | null>(null);
  const [still, setStill] = useState(false);
  const images = useRef<HTMLImageElement[]>([]);

  // Load frame metadata + frames only when the section approaches.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStill(reduce);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      fetch('/assets/howto/frames.json')
        .then((r) => r.json())
        .then((m: FrameMeta) => {
          const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
          const sparse = conn?.saveData || window.innerWidth < 600;
          images.current = m.files.map((src, i) => {
            const img = new Image();
            img.decoding = 'async';
            if (reduce && i !== m.count - 1) return img;
            if (sparse && i % 2 === 1 && i !== m.count - 1) return img; // every other frame on small/saving devices
            img.src = src;
            img.onload = () => i === 0 && setFrame((f) => f);
            return img;
          });
          setMeta(m);
        })
        .catch(() => setStill(true));
    }, { rootMargin: '150% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Scroll → progress.
  useEffect(() => {
    if (still) return;
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        setProgress(p);
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, [still]);

  // Progress → frame (the pour occupies the first 80% of the scroll).
  useEffect(() => {
    if (!meta) return;
    setFrame(still ? meta.count - 1 : Math.min(meta.count - 1, Math.round((progress / 0.82) * (meta.count - 1))));
  }, [progress, meta, still]);

  // Draw the nearest loaded frame.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !meta) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let i = frame;
    while (i > 0 && !(images.current[i]?.complete && images.current[i].naturalWidth)) i--;
    const img = images.current[i];
    const draw = () => {
      if (!img?.naturalWidth) return;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
    };
    if (img?.complete) draw();
    else img?.addEventListener('load', draw, { once: true });
  }, [frame, meta]);

  const step = still ? 2 : STEP_AT.filter((s) => progress >= s).length - 1;
  const pouring = !still && meta && frame >= 1 && frame <= STREAM_END;
  const surface = meta?.liquidSurfaceY_fractionOfFrame[frame] ?? 0.32;
  const sachetIn = still ? 0 : Math.min(1, progress / 0.06) * (frame <= STREAM_END + 3 ? 1 : 0);

  return (
    <section ref={sectionRef} className={`howto theme-stage${still ? ' is-still' : ''}`} id="how-to-use" aria-labelledby="howto-title">
      <div className="howto__sticky">
        <div className="container howto__grid">
          <div className="howto__copy">
            <SectionHead id="howto-title" eyebrow="How to use" title="Make your shake." />
            <ol className="howto__steps">
              {howTo.steps.map((s, i) => (
                <li key={s.num} className={i === step ? 'is-active' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
                  <span className="howto__num tabular">{s.num}</span>
                  <div>
                    <p className="howto__title">{s.title}</p>
                    <p className="howto__text">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="howto__bar" aria-hidden="true"><span style={{ transform: `scaleX(${still ? 1 : progress})` }} /></div>
          </div>

          <div className="howto__visual" aria-hidden="true">
            <div className="howto__sachet" style={{ opacity: sachetIn, transform: `translate(-50%, ${(1 - sachetIn) * -30}px) rotate(${-148 + sachetIn * 8}deg)` }}>
              <img src="/assets/product/sachet-torn-body.webp" alt="" width={620} height={908} loading="lazy" />
            </div>
            <div className="howto__glasswrap">
              <span
                className={`howto__stream${pouring ? ' is-on' : ''}`}
                style={{ left: `${(meta?.pourStreamX_fractionOfFrame ?? 0.6) * 100}%`, height: `calc(${surface * 100}% + var(--sachet-gap))` }}
              />
              <canvas ref={canvasRef} width={416} height={915} className="howto__canvas" />
              {!meta && <img className="howto__poster" src="/assets/hero/glass-milk.webp" alt="" width={416} height={915} loading="lazy" />}
            </div>
            <p className="howto__suggest">Serving suggestion</p>
          </div>

          <div className="howto__side">
            <dl className="howto__pills">
              <div><dt>Protein</dt><dd className="tabular">24g</dd></div>
              <div><dt>Added sugar</dt><dd className="tabular">0g</dd></div>
              <div><dt>Kcal / serve</dt><dd className="tabular">138</dd></div>
            </dl>
            <p className="howto__who">{howTo.who} 200 ml water or milk per sachet.</p>
          </div>
        </div>
        {!still && <p className="howto__hint" style={{ opacity: progress > 0.04 ? 0 : 1 }}>Scroll to make your shake ↓</p>}
      </div>
    </section>
  );
}
