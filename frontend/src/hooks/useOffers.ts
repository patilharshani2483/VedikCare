import { useEffect, useState } from 'react';
import type { Offer } from '../lib/api';

let pending: Promise<Offer[]> | null = null;

function loadOffers(): Promise<Offer[]> {
  pending ??= fetch('/api/offers')
    .then((r) => (r.ok ? r.json() : { offers: [] }))
    .then((d: { offers?: Offer[] }) => d.offers ?? [])
    .catch(() => []);
  return pending;
}

/** Live offers managed in the existing admin (`/api/offers`). `null` while loading. */
export function useOffers(): Offer[] | null {
  const [offers, setOffers] = useState<Offer[] | null>(null);
  useEffect(() => {
    let alive = true;
    loadOffers().then((o) => alive && setOffers(o));
    return () => { alive = false; };
  }, []);
  return offers;
}

export function endsInLabel(endsAt?: string | null, now = Date.now()): string | null {
  if (!endsAt) return null;
  const ms = Date.parse(endsAt) - now;
  if (ms <= 0) return 'Ended';
  const mins = Math.floor(ms / 60000);
  const days = Math.floor(mins / 1440);
  if (days > 14) return null;
  if (days >= 2) return `Ends in ${days} days`;
  const hours = Math.floor(mins / 60);
  return hours >= 1 ? `Ends in ${hours} h ${mins % 60} min` : `Ends in ${Math.max(1, mins)} min`;
}
