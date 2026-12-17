import { useEffect, useRef } from 'react';

/**
 * A slowly turning 3D cloud of champagne-gold motes, drawn on one 2D canvas (no WebGL, no
 * library). Points live on a sphere shell, are projected with perspective, and lean toward
 * the pointer. Pauses off screen and in background tabs; not drawn at all under reduced motion.
 */
export function GoldField({ count = 110, className = '' }: { count?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const small = window.matchMedia('(max-width: 700px)').matches;
    const n = small ? Math.round(count * 0.55) : count;
    // Deterministic pseudo-random so every visit looks the same.
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const pts = Array.from({ length: n }, () => {
      const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, r = 0.55 + rnd() * 0.45;
      const s = Math.sqrt(1 - u * u);
      return { x: s * Math.cos(t) * r, y: u * r * 0.8, z: s * Math.sin(t) * r, tw: rnd() * Math.PI * 2, big: rnd() > 0.88 };
    });

    let w = 0, h = 0, dpr = 1;
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    let ay = 0, ax = 0.35, tx = 0, ty = 0, mx = 0, my = 0, raf = 0, last = performance.now(), visible = true;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      ay += dt * 0.12;
      const cy = Math.cos(ay + mx * 0.9), sy = Math.sin(ay + mx * 0.9);
      const cx = Math.cos(ax + my * 0.6), sx = Math.sin(ax + my * 0.6);
      const R = Math.min(w, h * 1.4) * 0.62, F = 2.6;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        // rotate around Y, then X
        const x1 = p.x * cy - p.z * sy, z1 = p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx, z2 = p.y * sx + z1 * cx;
        const k = F / (F + z2);
        const X = w * 0.5 + x1 * R * k, Y = h * 0.52 + y2 * R * k;
        const depth = (1 - z2) / 2; // 0 back … 1 front
        const tw = 0.65 + 0.35 * Math.sin(now / 700 + p.tw);
        const rad = (p.big ? 2.6 : 1.3) * k * (0.6 + depth);
        const a = (0.18 + depth * 0.62) * tw;
        if (p.big) {
          const g = ctx.createRadialGradient(X, Y, 0, X, Y, rad * 5);
          g.addColorStop(0, `rgba(240, 214, 160, ${a * 0.55})`);
          g.addColorStop(1, 'rgba(196, 154, 88, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(X, Y, rad * 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = `rgba(${depth > 0.5 ? '226, 200, 149' : '196, 154, 88'}, ${a})`;
        ctx.beginPath(); ctx.arc(X, Y, rad, 0, Math.PI * 2); ctx.fill();
      }
      raf = visible && !document.hidden ? requestAnimationFrame(draw) : 0;
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); });
    io.observe(canvas);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX / window.innerWidth - 0.5; ty = e.clientY / window.innerHeight - 0.5;
    };
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', start);
    };
  }, [count]);

  return <canvas ref={ref} className={`goldfield ${className}`} aria-hidden="true" />;
}
