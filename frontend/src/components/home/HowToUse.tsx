import { useCallback, useEffect, useRef, useState } from 'react';
import { howTo } from '../../content/site';

interface FrameMeta {
  count: number;
  files: string[];
  liquidSurfaceY_fractionOfFrame: number[];
  pourStreamX_fractionOfFrame: number;
}

const DURATION = 8000; // ms for one pass (the frames are every 5th frame of a 24 fps clip)
const HOLD = 1400; // ms resting on the finished shake
const FADE = 700; // ms cross-fade from the last frame back to the first, so the loop has no visible jump
const STREAM_END = 28; // last frame with powder still pouring (per the frame metadata)
const CHAPTERS = [0, 0.3, 0.7]; // where Pour / Shake / Enjoy begin (fraction of the film)

/**
 * "Make your shake" film. The brand's 46 real frames of powder meeting milk play as a silent,
 * seamless loop on a canvas (cross-fading between frames, and from the last frame back to the
 * first). No visible controls: it plays while on screen and pauses off screen. Reduced motion
 * shows the finished shake as a still. Keyboard users get a pause button that appears on focus.
 */
export function HowToUse() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const images = useRef<HTMLImageElement[]>([]);
  const t = useRef(0); // 0..1 position in the film
  const [meta, setMeta] = useState<FrameMeta | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const userPaused = useRef(false);
  const visible = useRef(false);

  // Load metadata + frames as the section approaches.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      fetch('/assets/howto/frames.json')
        .then((r) => r.json())
        .then((m: FrameMeta) => {
          let loaded = 0;
          images.current = m.files.map((src) => {
            const img = new Image();
            img.decoding = 'async';
            const done = () => { loaded += 1; if (loaded === m.count) setReady(true); };
            img.onload = done;
            img.onerror = done;
            img.src = src;
            return img;
          });
          setMeta(m);
        })
        .catch(() => { /* poster stays */ });
    }, { rootMargin: '120% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const draw = useCallback((p: number, toStart = 0) => {
    const c = canvasRef.current;
    const m = meta;
    if (!c || !m) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const f = p * (m.count - 1);
    const a = Math.floor(f);
    const b = Math.min(m.count - 1, a + 1);
    const A = images.current[a];
    const B = images.current[b];
    if (!A?.naturalWidth) return;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.globalAlpha = 1;
    ctx.drawImage(A, 0, 0, c.width, c.height);
    if (B?.naturalWidth && b !== a) {
      ctx.globalAlpha = f - a;
      ctx.drawImage(B, 0, 0, c.width, c.height);
      ctx.globalAlpha = 1;
    }
    const first = images.current[0];
    if (toStart > 0 && first?.naturalWidth) {
      ctx.globalAlpha = toStart;
      ctx.drawImage(first, 0, 0, c.width, c.height);
      ctx.globalAlpha = 1;
    }
  }, [meta]);

  // Draw whenever frames become ready.
  useEffect(() => { if (ready) draw(t.current); }, [ready, draw]);

  // Autoplay while on screen (not under reduced motion); pause when off screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !ready) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { t.current = 1; setPos(1); draw(1); }
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.intersectionRatio > 0.35;
      if (!visible.current) setPlaying(false);
      else if (!reduce && !userPaused.current) setPlaying(true);
    }, { threshold: [0, 0.35, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, [ready, draw]);

  // Playback loop: play → hold on the finished shake → cross-fade back to frame 0 → repeat.
  useEffect(() => {
    if (!playing || !ready) return;
    let raf = 0;
    let last = performance.now();
    let rest = 0;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (t.current < 1) {
        t.current = Math.min(1, t.current + dt / DURATION);
        draw(t.current);
      } else {
        rest += dt;
        if (rest > HOLD) {
          const k = Math.min(1, (rest - HOLD) / FADE);
          draw(1, k);
          if (k >= 1) { rest = 0; t.current = 0; }
        }
      }
      setPos(t.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, ready, draw]);

  const toggle = () => {
    if (!ready) return;
    userPaused.current = playing;
    setPlaying(!playing);
  };

  const frame = meta ? Math.round(pos * (meta.count - 1)) : 0;
  const step = CHAPTERS.filter((c) => pos >= c).length - 1;
  const pouring = ready && frame >= 1 && frame <= STREAM_END;
  const surface = meta?.liquidSurfaceY_fractionOfFrame[frame] ?? 0.32;
  const sachetIn = ready && frame <= STREAM_END + 3 ? Math.min(1, pos / 0.05) : 0;

  return (
    <section ref={sectionRef} className="film theme-dark" id="how-to-use" aria-labelledby="howto-title">
      <div className="container film__layout">

        <div className="film__frame" data-reveal="wipe">
        <div className="film__screen">
          <div className="film__set" aria-hidden="true">
            <span className="film__light" />
            <div className="film__stage">
              <div className="film__sachet" style={{ opacity: sachetIn, transform: `translate(-50%, ${(1 - sachetIn) * -30}px) rotate(${-148 + sachetIn * 8}deg)` }}>
                <img src="/assets/product/sachet-torn-body.webp" alt="" width={620} height={908} loading="lazy" />
              </div>
              <div className="film__glass">
                <span
                  className={`film__stream${pouring ? ' is-on' : ''}`}
                  style={{ left: `${(meta?.pourStreamX_fractionOfFrame ?? 0.6) * 100}%`, height: `calc(${surface * 100}% + var(--gap))` }}
                />
                <canvas ref={canvasRef} width={416} height={915} className="film__canvas" />
                {!ready && <img className="film__poster" src="/assets/howto/frames/how_00.webp" alt="" width={416} height={915} loading="lazy" />}
              </div>
            </div>
            <span className="film__vignette" />
          </div>


          <span className="film__live" aria-hidden="true"><i /> Live demo</span>
          <button type="button" className="film__pause" onClick={toggle} disabled={!ready}>
            {playing ? 'Pause the film' : 'Play the film'}
          </button>
        </div>
        </div>

        <div className="film__copy">
        <div className="film__head" data-reveal>
          <p className="label label--rule">How to use</p>
          <h2 id="howto-title" className="h2">Make your <em>shake.</em></h2>
        </div>
        <ol className="film__steps">
          {howTo.steps.map((s, i) => (
            <li key={s.num} className={i === step ? 'is-active' : ''} aria-current={i === step ? 'step' : undefined}>
              <span className="film__num tabular">{s.num}</span>
              <div>
                <p className="film__title">{s.title}</p>
                <p className="film__text">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <dl className="film__chips">
              <div><dt>Protein</dt><dd className="tabular">24g</dd></div>
              <div><dt>Added sugar</dt><dd className="tabular">0g</dd></div>
              <div><dt>Kcal / serve</dt><dd className="tabular">138</dd></div>
            </dl>
        <p className="film__who">{howTo.who} 200 ml water or milk per sachet. <span>Serving suggestion.</span></p>
        </div>
      </div>
    </section>
  );
}
