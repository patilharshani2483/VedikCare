import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/Field';
import { Icon } from '../components/ui/Icon';
import { PageHead } from '../components/ui/PageHead';
import { Seo } from '../lib/seo';
import { MOBILE_RE, normalizeMobile } from '../lib/validation';
import './pages.css';

const padOrder = (v: string) => {
  const d = v.replace(/\D/g, '');
  return d ? `VC-${d.padStart(6, '0')}` : '';
};

/** Same input interpretation as the existing tracking page. */
function classify(raw: string): 'order' | 'mobile' | 'tracking' | 'invalid' {
  const t = raw.toUpperCase().replace(/[\s#]/g, '');
  if (/^VC-?\d{1,8}$/.test(t) || /^\d{1,6}$/.test(t)) return 'order';
  if (MOBILE_RE.test(normalizeMobile(t)) && /^\+?\d+$/.test(t)) return 'mobile';
  if (/^[A-Z0-9-]{8,30}$/.test(t) && /\d/.test(t)) return 'tracking';
  return 'invalid';
}

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { ok: r.ok, body: (await r.json().catch(() => ({}))) as { token?: string; error?: string; field?: string } };
}

export default function Track() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'find' | 'remind'>('find');
  const [orderNo, setOrderNo] = useState('');
  const [contactV, setContactV] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const [reminded, setReminded] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try { await fn(); } catch { setError({ text: 'We couldn’t reach the server. Check your connection and try again.' }); } finally { setBusy(false); }
  };

  const find = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNo.trim() || !contactV.trim()) {
      setError({ text: 'Enter your order number and the email or mobile you used.', field: orderNo.trim() ? 'contact' : 'orderNo' });
      return;
    }
    const kind = classify(orderNo);
    if (kind === 'mobile') return setError({ field: 'orderNo', text: 'That’s a mobile number — put it in the second box. The order number starts with VC- (for example VC-000123). Don’t have it? Tap “Email my order number” above.' });
    if (kind === 'invalid') return setError({ field: 'orderNo', text: 'Enter the order number (it starts with VC-, for example VC-000123) or the courier tracking number.' });
    void run(async () => {
      const { ok, body } = await post('/api/order/lookup', { orderNo, contact: contactV });
      if (ok && body.token) navigate(`/order/${body.token}`);
      else setError({ text: body.error ?? 'Something went wrong. Please try again.', field: body.field });
    });
  };

  const remind = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactV.trim()) return setError({ text: 'Enter the email or mobile number you used at checkout.', field: 'contact' });
    void run(async () => {
      const { ok, body } = await post('/api/order/remind', { contact: contactV });
      if (ok) setReminded(true);
      else setError({ text: body.error ?? 'Something went wrong. Please try again.', field: body.field });
    });
  };

  const contactField = (
    <TextField
      label="Email or mobile number"
      name="contact"
      value={contactV}
      onChange={(e) => setContactV(e.target.value)}
      placeholder="you@example.com or 98XXXXXXXX"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      hint="The one you entered at checkout."
      error={error?.field === 'contact' ? error.text : undefined}
    />
  );

  return (
    <>
      <Seo title="Track your order · VedikCare" description="Find your VedikCare order with its order number and the email or mobile number you used at checkout." path="/track" />
      <PageHead crumb="Track order" eyebrow="Order status" title="Where’s my" accent="shake?" intro="Enter your order number and the email or mobile you used at checkout. We’ll show you every step, from packing to your door." />
      <section className="section--sm track">
        <div className="container track__grid">
          <div className="track__card">
            <div className="track__switch" role="tablist" aria-label="Find your order">
              <button type="button" role="tab" aria-selected={mode === 'find'} onClick={() => { setMode('find'); setError(null); setReminded(false); }}>I have my order number</button>
              <button type="button" role="tab" aria-selected={mode === 'remind'} onClick={() => { setMode('remind'); setError(null); }}>Email my order number</button>
            </div>

            {mode === 'find' ? (
              <form onSubmit={find} noValidate className="track__form">
                <TextField
                  label="Order number"
                  name="orderNo"
                  value={orderNo}
                  onChange={(e) => setOrderNo(e.target.value)}
                  onBlur={() => classify(orderNo) === 'order' && setOrderNo(padOrder(orderNo))}
                  placeholder="VC-000123"
                  autoCapitalize="characters"
                  spellCheck={false}
                  hint="On your order page and in the order email. The courier tracking number (SF…) works too."
                  error={error?.field === 'orderNo' ? error.text : undefined}
                />
                {contactField}
                {error && !error.field && <p className="notice notice--error" role="alert">{error.text}</p>}
                <Button type="submit" size="lg" block disabled={busy} arrow={!busy}>{busy ? 'Finding your order…' : 'Find my order'}</Button>
              </form>
            ) : reminded ? (
              <div className="notice notice--ok track__done" role="status">
                <Icon name="mail" /> If we have an order for <strong>{contactV.trim()}</strong>, we’ve emailed its order number and link to the email address used at checkout. It can take a minute — check Spam and Promotions too.</div>
            ) : (
              <form onSubmit={remind} noValidate className="track__form">
                <p className="muted small">Enter the email or mobile number you used at checkout. We’ll email your order numbers and links to the email address on your order.</p>
                {contactField}
                {error && !error.field && <p className="notice notice--error" role="alert">{error.text}</p>}
                <Button type="submit" size="lg" block disabled={busy}>{busy ? 'Sending…' : 'Email my order number'}</Button>
              </form>
            )}
          </div>
          <ol className="track__steps" aria-label="What happens after you order">
            {[
              ['Order confirmed', 'Payment verified (or cash on delivery chosen) and your invoice emailed.'],
              ['Packed with care', 'Your box of 28 sealed sachets is packed at our facility.'],
              ['Shipped', 'We email the courier tracking number and link.'],
              ['Delivered', 'Tear, pour, shake — enjoy your first serve.'],
            ].map(([t, d], i) => (
              <li key={t} data-reveal style={{ '--d': `${i * 0.08}s` } as React.CSSProperties}>
                <span className="tabular">{i + 1}</span>
                <div><p className="h4">{t}</p><p className="muted small">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
