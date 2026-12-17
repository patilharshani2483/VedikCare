import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { PRICE, SKU, product } from '../content/site';

export interface CartItem {
  sku: string;
  name: string;
  unitPricePaise: number;
  mrpPaise: number;
  qty: number;
}

interface CartState {
  items: CartItem[];
  add: (qty: number) => void;
  setQty: (sku: string, qty: number) => void;
  setCartQty: (qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
}

const clampQty = (n: number) => Math.max(1, Math.min(PRICE.maxQty, Math.round(n)));

const line = (qty: number): CartItem => ({
  sku: SKU,
  name: product.fullName,
  unitPricePaise: PRICE.unitPaise,
  mrpPaise: PRICE.mrpPaise,
  qty: clampQty(qty),
});

/**
 * Same storage key, version and item shape as the existing site, so a cart a shopper
 * already has is carried over when the new frontend goes live.
 */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (qty) =>
        set((s) =>
          s.items.some((i) => i.sku === SKU)
            ? { items: s.items.map((i) => (i.sku === SKU ? { ...line(i.qty + qty) } : i)) }
            : { items: [...s.items, line(qty)] },
        ),
      setQty: (sku, qty) => set((s) => ({ items: s.items.map((i) => (i.sku === sku ? { ...i, qty: clampQty(qty) } : i)) })),
      setCartQty: (qty) => set({ items: [line(qty)] }),
      remove: (sku) => set((s) => ({ items: s.items.filter((i) => i.sku !== sku) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'vedikcare-cart',
      version: 3,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
      skipHydration: true,
      migrate: (persisted) => {
        const items = ((persisted as { items?: CartItem[] })?.items ?? []).map((i) => line(i.qty));
        return { items } as unknown as CartState;
      },
      // Whatever is stored (an older or hand-edited cart), rebuild each line from the current
      // product price so totals can never show NaN; drop lines without a usable quantity.
      merge: (persisted, current) => {
        const stored = (persisted as { items?: Partial<CartItem>[] } | undefined)?.items ?? [];
        const items = stored
          .filter((i) => i?.sku === SKU && Number.isFinite(Number(i.qty)) && Number(i.qty) > 0)
          .slice(0, 1)
          .map((i) => line(Number(i.qty)));
        return { ...current, items };
      },
    },
  ),
);

export const selectCount = (s: CartState) => s.items.reduce((n, i) => n + i.qty, 0);
export const selectLine = (s: CartState) => s.items.find((i) => i.sku === SKU);

/** Supports the existing `?cart=N` deep link: pre-fills an empty cart, then cleans the URL. */
export function applyCartDeepLink() {
  const url = new URL(window.location.href);
  const raw = url.searchParams.get('cart');
  if (raw === null) return;
  const n = Number(raw);
  if (Number.isInteger(n) && n >= 1 && !useCart.getState().items.length) useCart.getState().setCartQty(n);
  url.searchParams.delete('cart');
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
}
