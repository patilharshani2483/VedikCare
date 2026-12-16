import { useEffect } from 'react';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Scroll parallax for any element with `data-parallax="<speed>"` (e.g. 0.12).
 * Moves the element with the independent `translate` property relative to its parent's
 * position in the viewport, so it never fights the element's own transforms.
 * One passive scroll listener + rAF; elements off screen are skipped.
 */
export function useParallax() {
  useEffect(() => {
    if (reduced()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const host = el.parentElement;
        if (!host) return;
        const r = host.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) return;
        const speed = parseFloat(el.dataset.parallax || '0.1');
        const offset = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      });
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    // New route content (lazy pages) appears after this effect: refresh once it lands.
    const t = window.setInterval(request, 800);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(t);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);
}

const MAGNETIC = '[data-magnetic], .btn--lg:not(.btn--block)';

/** Large CTAs lean gently toward a mouse pointer (never on touch, never with reduced motion). */
export function useMagnetic() {
  useEffect(() => {
    if (reduced() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let current: HTMLElement | null = null;
    const release = () => {
      if (current) current.style.translate = '';
      current = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = (e.target as Element | null)?.closest<HTMLElement>(MAGNETIC) ?? null;
      if (el !== current) release();
      if (!el) return;
      current = el;
      el.classList.add('is-magnetic');
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.translate = `${(dx * 0.16).toFixed(1)}px ${(dy * 0.28).toFixed(1)}px`;
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', release);
    window.addEventListener('blur', release);
    return () => {
      release();
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', release);
      window.removeEventListener('blur', release);
    };
  }, []);
}
