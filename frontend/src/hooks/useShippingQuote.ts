import { useEffect, useState } from 'react';
import type { ShippingQuote } from '../lib/api';
import { PIN_RE } from '../lib/validation';

export type QuoteState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; etdDays: number | null; etdDate: string | null; cod: boolean }
  | { status: 'not_serviceable' }
  | { status: 'unavailable' };

/** Live serviceability check against /api/shipping/quote (debounced, abortable). */
export function useShippingQuote(pincode: string, qty: number, retry = 0): QuoteState {
  const key = `${pincode}:${qty}:${retry}`;
  const valid = PIN_RE.test(pincode) && qty > 0;
  const [result, setResult] = useState<{ key: string; state: QuoteState } | null>(null);

  useEffect(() => {
    if (!valid) return;
    const ctrl = new AbortController();
    let dead = false;
    let killer = 0;
    const done = (state: QuoteState) => !dead && setResult({ key, state });
    const t = window.setTimeout(() => {
      killer = window.setTimeout(() => ctrl.abort(), 15000);
      fetch(`/api/shipping/quote?pincode=${pincode}&qty=${qty}`, { signal: ctrl.signal })
        .then((r) => r.json() as Promise<ShippingQuote>)
        .then((q) => {
          if (q.status === 'ok' && typeof q.paise === 'number') {
            done({ status: 'ok', etdDays: q.etdDays ?? null, etdDate: q.etdDate ?? null, cod: q.cod !== false });
          } else done({ status: q.status === 'not_serviceable' ? 'not_serviceable' : 'unavailable' });
        })
        .catch(() => done({ status: 'unavailable' }))
        .finally(() => clearTimeout(killer));
    }, 250);
    return () => {
      dead = true;
      clearTimeout(t);
      clearTimeout(killer);
      ctrl.abort();
    };
  }, [valid, key, pincode, qty]);

  if (!valid) return { status: 'idle' };
  return result?.key === key ? result.state : { status: 'loading' };
}

export function etaLabel(q: QuoteState): string | null {
  if (q.status !== 'ok') return null;
  if (q.etdDate) {
    const [y, m, d] = q.etdDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    if (!Number.isNaN(date.getTime()))
      return `Arrives by ${date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}`;
  }
  return q.etdDays ? `Arrives in about ${q.etdDays} ${q.etdDays === 1 ? 'day' : 'days'}` : null;
}
