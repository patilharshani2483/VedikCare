import { useEffect, useRef } from 'react';

/**
 * A soft champagne ring that trails the mouse pointer (the real cursor stays visible) and
 * swells over links and buttons. Mouse + fine pointer only; nothing under reduced motion.
 */
export function CursorAura() {
  const ring = useRef<HTMLSpanElement>(null);
  const dot = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const r = ring.current, d = dot.current;
    if (!r || !d) return;
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    const tick = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      d.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      document.documentElement.classList.add('has-aura');
      const hot = (e.target as Element | null)?.closest?.('a, button, [role="button"], input, select, textarea, label');
      r.classList.toggle('is-hot', !!hot);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => document.documentElement.classList.remove('has-aura');
    const onDown = () => r.classList.add('is-down');
    const onUp = () => r.classList.remove('is-down');
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-aura');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <>
      <span ref={ring} className="aura" aria-hidden="true" />
      <span ref={dot} className="aura-dot" aria-hidden="true" />
    </>
  );
}
