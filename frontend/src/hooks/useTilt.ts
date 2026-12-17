/**
 * Pointer-driven 3D tilt for a group of cards, using one handler on their container.
 * Sets --rx/--ry (rotation) and --lx/--ly (light position) on the hovered card.
 * Does nothing for touch input or under reduced motion.
 */
const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;

export const tiltMove = (selector: string, strength = 8) => (e: React.PointerEvent) => {
  if (!fine()) return;
  const root = e.currentTarget as HTMLElement;
  const card = (e.target as HTMLElement).closest<HTMLElement>(selector);
  root.querySelectorAll<HTMLElement>(selector).forEach((c) => { if (c !== card) reset(c); });
  if (!card) return;
  const r = card.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  card.style.setProperty('--ry', `${((x - 0.5) * strength).toFixed(2)}deg`);
  card.style.setProperty('--rx', `${((0.5 - y) * strength * 0.8).toFixed(2)}deg`);
  card.style.setProperty('--lx', `${(x * 100).toFixed(1)}%`);
  card.style.setProperty('--ly', `${(y * 100).toFixed(1)}%`);
};

const reset = (c: HTMLElement) => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); };
export const tiltReset = (selector: string) => (e: React.PointerEvent) =>
  (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(selector).forEach(reset);
