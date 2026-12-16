/** Thin client for the existing VedikCare API (Vercel functions under /api). */

export class ApiError extends Error {
  fields?: Record<string, string>;
  coupon?: string;
  codUnavailable?: boolean;
  field?: string;
  constructor(message: string, extra: Partial<ApiError> = {}) {
    super(message);
    Object.assign(this, extra);
  }
}

const OFFLINE = 'You seem to be offline. Check your connection and try again.';
const GENERIC = 'Something went wrong. Please try again.';

export async function postJson<T>(url: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(OFFLINE);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error ?? GENERIC, {
      fields: data.fields,
      coupon: data.coupon,
      codUnavailable: data.codUnavailable === true,
      field: data.field,
    });
  }
  return data as T;
}

export async function getJson<T>(url: string, signal?: AbortSignal): Promise<{ ok: boolean; data: T }> {
  const res = await fetch(url, { signal });
  const data = (await res.json().catch(() => ({}))) as T;
  return { ok: res.ok, data };
}

/* ---- response shapes used by the existing endpoints ---- */

export interface ShippingQuote {
  status: 'ok' | 'not_serviceable' | 'unavailable';
  paise?: number;
  etdDays?: number | null;
  etdDate?: string | null;
  cod?: boolean;
}

export interface PincodeInfo {
  status: 'found' | 'not_found' | 'unavailable';
  city?: string;
  state?: string;
  deliverable?: boolean;
}

export interface Offer {
  id?: string;
  kind?: 'offer' | 'festive';
  title: string;
  subtitle?: string;
  badge?: string;
  ctaLabel?: string;
  showBanner?: boolean;
  endsAt?: string | null;
  coupon?: { code: string } | null;
}

export interface CreatedOrder {
  token: string;
  orderNo: string;
  keyId: string;
  amount: number;
  currency: string;
  razorpayOrderId: string;
}

export interface OrderView {
  orderNo: string;
  name: string;
  email: string;
  mobile: string;
  qty: number;
  test?: boolean;
  paymentMethod: 'online' | 'cod';
  paymentStatus: 'created' | 'paid' | 'cod' | 'failed' | 'abandoned' | 'refunded' | 'partially_refunded';
  fulfilmentStatus: 'new' | 'packed' | 'shipped' | 'delivered' | string;
  subtotalPaise: number;
  discountPaise: number;
  couponCode?: string | null;
  couponDiscountPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
  refundedPaise?: number;
  createdAt: string;
  paidAt?: string | null;
  packedAt?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  courier?: string | null;
  trackingNo?: string | null;
  trackingUrl?: string | null;
  courierStatus?: string | null;
  courierStatusAt?: string | null;
  courierEtd?: string | null;
  address?: unknown;
  invoice?: { ready?: boolean } | null;
}
