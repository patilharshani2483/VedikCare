import { useEffect, useRef, useState } from 'react';
import { PRICE } from '../content/site';
import { selectLine, useCart } from '../lib/cart';
import { useUi } from '../lib/ui';

/**
 * Adds boxes to the real cart (same store and persistence as the rest of the site), shows a
 * short "Added" state on the button, then opens the cart drawer. Respects the per-order cap.
 */
export function useQuickAdd({ openDrawer = true }: { openDrawer?: boolean } = {}) {
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => selectLine(s)?.qty ?? 0);
  const openCart = useUi((s) => s.openCart);
  const [added, setAdded] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const room = Math.max(0, PRICE.maxQty - inCart);
  const addQty = (qty: number) => {
    const n = Math.min(qty, room);
    if (n < 1) { openCart(); return; }
    add(n);
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1800);
    if (openDrawer) window.setTimeout(openCart, 450);
  };
  return { addQty, added, inCart, room };
}
