import { PRICE } from '../content/site';

export type PaymentMethod = 'online' | 'cod';

export interface Totals {
  qty: number;
  mrpPaise: number;
  subtotalPaise: number;
  discountPaise: number;
  couponDiscountPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
}

/**
 * Mirrors the live pricing module. Shipping is free for the customer on every order;
 * cash on delivery adds a flat fee per order. The server re-computes and is authoritative.
 */
export function computeTotals(qty: number, couponDiscountPaise = 0, method: PaymentMethod = 'online'): Totals {
  const mrpPaise = PRICE.mrpPaise * qty;
  const subtotalPaise = PRICE.unitPaise * qty;
  const codFeePaise = method === 'cod' ? PRICE.codFeePaise : 0;
  return {
    qty,
    mrpPaise,
    subtotalPaise,
    discountPaise: mrpPaise - subtotalPaise,
    couponDiscountPaise,
    shippingPaise: 0,
    codFeePaise,
    totalPaise: subtotalPaise - couponDiscountPaise + codFeePaise,
  };
}

export const perSachetPaise = Math.round(PRICE.unitPaise / 28);
