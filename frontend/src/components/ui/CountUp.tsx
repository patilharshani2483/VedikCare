import { useEffect, useRef } from 'react';

const format = (n: number, decimals: number) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/**
 * Counts up to a verified number when it scrolls into view.
 * The server-rendered HTML always contains the real value (crawlers, no-JS and reduced
 * motion see it unchanged); only the visible text node is animated, after hydration.
 * `immediate` animates straight away (for numbers inside an entrance animation).
 */
export function CountUp({ value, decimals = 0, duration = 1500, immediate = false, className }: {
  value: number;
  decimals?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const node = el?.firstChild;
    if (!el || !node || value === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const visible = r.top < window.innerHeight && r.bottom > 0;
    if (visible && !immediate) return; // already on screen: never flash it back to zero

    let raf = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        node.nodeValue = format(value * eased, decimals);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    node.nodeValue = format(0, decimals);
    if (immediate) {
      run();
      return () => { cancelAnimationFrame(raf); node.nodeValue = format(value, decimals); };
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      run();
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); node.nodeValue = format(value, decimals); };
  }, [value, decimals, duration, immediate]);

  return <span ref={ref} className={`tabular ${className ?? ''}`}>{format(value, decimals)}</span>;
}
