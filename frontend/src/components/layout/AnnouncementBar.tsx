import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { announcements } from '../../content/site';
import { endsInLabel, useOffers } from '../../hooks/useOffers';
import { KEYS, session } from '../../lib/storage';
import { Icon } from '../ui/Icon';

/**
 * Live offers flagged "show banner" in the existing admin take priority; otherwise the bar
 * rotates through standing, verified announcements (delivery, payment options).
 */
export function AnnouncementBar() {
  const offers = useOffers();
  const navigate = useNavigate();
  const banner = offers?.find((o) => o.showBanner);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [i, setI] = useState(0);

  useEffect(() => setDismissed(session.get(KEYS.bannerDismissed)), []);
  useEffect(() => {
    if (banner) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % announcements.length), 4800);
    return () => clearInterval(t);
  }, [banner]);

  if (banner && dismissed !== (banner.id ?? banner.title)) {
    const code = banner.coupon?.code;
    const ends = endsInLabel(banner.endsAt);
    return (
      <aside className="announce announce--offer" aria-label="Offer">
        <div className="announce__inner">
          {banner.badge && <span className="badge badge--gold">{banner.badge}</span>}
          <strong>{banner.title}</strong>
          {banner.subtitle && <span className="announce__sub">{banner.subtitle}</span>}
          {code && (
            <button
              type="button"
              className="announce__cta"
              onClick={() => {
                session.set(KEYS.coupon, code);
                navigate('/shop');
              }}
            >
              Use code {code}
            </button>
          )}
          {ends && <span className="announce__sub">· {ends}</span>}
        </div>
        <button
          type="button"
          className="announce__close"
          aria-label="Dismiss offer"
          onClick={() => {
            const id = banner.id ?? banner.title;
            session.set(KEYS.bannerDismissed, id);
            setDismissed(id);
          }}
        >
          <Icon name="close" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="announce" aria-label="Announcements">
      <div className="announce__inner announce__rotator" aria-live="off">
        {announcements.map((a, n) => (
          <p key={a} className={`announce__item${n === i ? ' is-active' : ''}`} aria-hidden={n !== i}>
            {a}
          </p>
        ))}
      </div>
    </aside>
  );
}
