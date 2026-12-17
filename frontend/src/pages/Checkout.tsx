import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Logo } from '../components/layout/Logo';
import '../components/layout/layout.css';
import '../components/cart/cart.css';
import { Button, ButtonLink } from '../components/ui/Button';
import { SelectField, TextField } from '../components/ui/Field';
import { Icon } from '../components/ui/Icon';
import { QtyStepper } from '../components/ui/QtyStepper';
import { PRICE, SKU, assets, policies, product } from '../content/site';
import { etaLabel, useShippingQuote } from '../hooks/useShippingQuote';
import { ApiError, postJson, type CreatedOrder, type PincodeInfo } from '../lib/api';
import { selectLine, useCart } from '../lib/cart';
import { formatINR } from '../lib/money';
import { computeTotals, type PaymentMethod } from '../lib/pricing';
import { Seo } from '../lib/seo';
import { KEYS, session } from '../lib/storage';
import { CHECKOUT_FIELDS, INDIAN_STATES, ONLY_GUJARAT, PIN_RE, normalizeMobile, validateCheckout, type CheckoutForm } from '../lib/validation';
import './pages.css';

/* ------------------------------------------------------------- Razorpay */
interface RazorpayResponse { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }
interface RazorpayInstance { open: () => void; on: (ev: string, cb: (r: { error: { description?: string } }) => void) => void }
declare global { interface Window { Razorpay?: new (opts: object) => RazorpayInstance } }

const RZP_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let rzpLoading: Promise<void> | null = null;
function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  rzpLoading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = RZP_SRC;
    s.async = true;
    s.onload = () => (window.Razorpay ? resolve() : reject(new Error('Razorpay Checkout failed to load')));
    s.onerror = () => { rzpLoading = null; s.remove(); reject(new Error('Razorpay Checkout failed to load')); };
    document.head.appendChild(s);
  });
  return rzpLoading;
}

/* ---------------------------------------------------------------- state */
const EMPTY: CheckoutForm = { email: '', mobile: '', name: '', line1: '', line2: '', landmark: '', pincode: '', city: '', state: '' };

function loadDraft(): CheckoutForm {
  try {
    const raw = session.get(KEYS.checkoutDraft);
    if (raw) return { ...EMPTY, ...(JSON.parse(raw) as { form: Partial<CheckoutForm> }).form };
  } catch { /* ignore corrupt draft */ }
  const pin = session.get(KEYS.pincode) ?? '';
  return { ...EMPTY, pincode: PIN_RE.test(pin) ? pin : '' };
}

type Phase = { phase: 'idle' } | { phase: 'busy'; label: string; overlay: boolean };
type PinState = 'idle' | 'loading' | 'found' | 'found-nodelivery' | 'not_found' | 'unavailable';
interface Coupon { code: string; discountPaise: number; summary: string }

export default function Checkout() {
  const line = useCart(selectLine);
  const setQty = useCart((s) => s.setQty);
  const clear = useCart((s) => s.clear);
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);

  const [hydrated, setHydrated] = useState(false);
  const [form, setForm] = useState<CheckoutForm>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutForm, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CheckoutForm, boolean>>>({});
  const [pin, setPin] = useState<{ pin: string; state: PinState }>({ pin: '', state: 'idle' });
  const [phase, setPhase] = useState<Phase>({ phase: 'idle' });
  const [error, setError] = useState<string | null>(null);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponNotice, setCouponNotice] = useState<string | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('online');
  const [retry, setRetry] = useState(0);
  const lastAuto = useRef<{ city: string; state: string } | null>(null);
  const pending = useRef<{ key: string; order: CreatedOrder } | null>(null);

  // Restore the draft (and the cart) on the client only.
  useEffect(() => {
    setForm(loadDraft());
    if (useCart.persist.hasHydrated()) setHydrated(true);
    else return useCart.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  useEffect(() => { if (hydrated) session.set(KEYS.checkoutDraft, JSON.stringify({ form, wantsGst: false })); }, [form, hydrated]);

  const qty = line?.qty ?? 0;
  const quote = useShippingQuote(form.pincode, qty, retry);
  // A dropped connection should not leave checkout stuck: re-ask for the delivery quote a
  // few times on its own (backing off), before the shopper ever has to press anything.
  const quoteRetries = useRef(0);
  useEffect(() => { quoteRetries.current = 0; }, [form.pincode, qty]);
  useEffect(() => {
    if (quote.status !== 'unavailable' || quoteRetries.current >= 4) return;
    const t = window.setTimeout(() => { quoteRetries.current += 1; setRetry((n) => n + 1); }, 2500 * (quoteRetries.current + 1));
    return () => window.clearTimeout(t);
  }, [quote.status]);
  const codAllowed = !(quote.status === 'ok' && !quote.cod);
  const payMethod: PaymentMethod = method === 'cod' && codAllowed ? 'cod' : 'online';
  const totals = qty ? computeTotals(qty, coupon?.discountPaise ?? 0, payMethod) : null;

  // Pincode → city/state autofill (keeps anything the shopper typed themselves).
  useEffect(() => {
    if (!PIN_RE.test(form.pincode)) return;
    const ctrl = new AbortController();
    let dead = false;
    const t = window.setTimeout(() => ctrl.abort(), 6000);
    setPin({ pin: form.pincode, state: 'loading' });
    fetch(`/api/pincode/${form.pincode}`, { signal: ctrl.signal })
      .then((r) => r.json() as Promise<PincodeInfo>)
      .then((d) => {
        if (dead) return;
        if (d.status !== 'found' || !d.city || !d.state) {
          setPin({ pin: form.pincode, state: d.status === 'not_found' ? 'not_found' : 'unavailable' });
          return;
        }
        setPin({ pin: form.pincode, state: d.deliverable ? 'found' : 'found-nodelivery' });
        setForm((f) => {
          const prev = lastAuto.current;
          const city = !f.city || f.city === prev?.city ? d.city! : f.city;
          const state = !f.state || f.state === prev?.state ? d.state! : f.state;
          lastAuto.current = { city: d.city!, state: d.state! };
          return { ...f, city, state };
        });
        setErrors((e) => ({ ...e, city: undefined, state: undefined }));
      })
      .catch(() => !dead && setPin({ pin: form.pincode, state: 'unavailable' }))
      .finally(() => clearTimeout(t));
    return () => { dead = true; clearTimeout(t); ctrl.abort(); };
  }, [form.pincode]);

  const update = (k: keyof CheckoutForm, v: string) => {
    const next = { ...form, [k]: v };
    setForm(next);
    if (touched[k]) setErrors((e) => ({ ...e, [k]: validateCheckout(next)[k] }));
  };
  const blur = (k: keyof CheckoutForm) => {
    setTouched((t) => ({ ...t, [k]: true }));
    if (form[k] !== '' || touched[k]) setErrors((e) => ({ ...e, [k]: validateCheckout(form)[k] }));
  };
  const focusFirst = (errs: Partial<Record<keyof CheckoutForm, string>>) => {
    const k = CHECKOUT_FIELDS.find((f) => errs[f]);
    if (k) formRef.current?.querySelector<HTMLElement>(`[name="${k}"]`)?.focus();
    return !!k;
  };

  const payload = () => ({ ...form, wantsGst: false, gstin: '', businessName: '', qty, couponCode: coupon?.code ?? '', paymentMethod: payMethod });

  const fail = (err: unknown) => {
    setPhase({ phase: 'idle' });
    if (err instanceof ApiError) {
      if (err.codUnavailable) setMethod('online');
      if (err.coupon) { setCoupon(null); setCouponNotice(err.coupon); }
      if (err.fields) { setErrors(err.fields as Partial<Record<keyof CheckoutForm, string>>); focusFirst(err.fields as Partial<Record<keyof CheckoutForm, string>>); }
    }
    setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
  };

  const done = (token: string) => {
    pending.current = null;
    session.remove(KEYS.checkoutDraft);
    session.remove(KEYS.coupon);
    navigate(`/order/${token}`, { replace: true });
    clear();
  };

  const placeCod = async () => {
    setError(null);
    setPhase({ phase: 'busy', label: 'Placing your order…', overlay: true });
    try {
      const { token } = await postJson<{ token: string }>('/api/orders/create', payload());
      done(token);
    } catch (e) { fail(e); }
  };

  const payOnline = async () => {
    setError(null);
    setPhase({ phase: 'busy', label: 'Starting secure payment…', overlay: true });
    const body = payload();
    const key = JSON.stringify(body);
    let order: CreatedOrder;
    try {
      // Re-use the server order if nothing changed since the last attempt (no duplicate orders).
      [order] = await Promise.all([
        pending.current?.key === key ? Promise.resolve(pending.current.order) : postJson<CreatedOrder>('/api/orders/create', body),
        loadRazorpay().catch(() => { throw new Error('The secure payment window couldn’t load. Check your connection (or turn off an ad blocker) and try again.'); }),
      ]);
    } catch (e) { fail(e); return; }
    pending.current = { key, order };
    setPhase({ phase: 'busy', label: 'Complete the payment in the Razorpay window…', overlay: false });

    let failure: string | null = null;
    const rzp = new window.Razorpay!({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.razorpayOrderId,
      name: 'VedikCare',
      description: `Order ${order.orderNo}`,
      image: `${window.location.origin}${assets.logoMark}`,
      prefill: { name: body.name.trim(), email: body.email.trim(), contact: `+91${normalizeMobile(body.mobile)}` },
      notes: { order_no: order.orderNo },
      theme: { color: '#2b160f' },
      retry: { enabled: true },
      handler: (r: RazorpayResponse) => void verify(r),
      modal: {
        confirm_close: true,
        ondismiss: () => {
          setPhase({ phase: 'idle' });
          setError(failure ? `Payment failed: ${failure} You can try again.` : 'Payment cancelled — you haven’t been charged. You can try again.');
        },
      },
    });
    rzp.on('payment.failed', (r) => {
      failure = r.error.description ?? 'the payment was declined.';
      if (!/[.!?]$/.test(failure)) failure += '.';
    });
    rzp.open();
  };

  const verify = async (r: RazorpayResponse) => {
    setPhase({ phase: 'busy', label: 'Confirming your payment…', overlay: true });
    try {
      const { token } = await postJson<{ token: string }>('/api/orders/verify', r);
      done(token);
    } catch (e) {
      setPhase({ phase: 'idle' });
      setError(`${e instanceof Error ? e.message : 'We couldn’t confirm your payment.'} Payment ID: ${r.razorpay_payment_id}`);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase.phase !== 'idle') return;
    const errs = validateCheckout(form);
    setErrors(errs);
    setTouched(Object.fromEntries(CHECKOUT_FIELDS.map((k) => [k, true])));
    if (focusFirst(errs)) return;
    if (quote.status !== 'ok') {
      setError(
        quote.status === 'loading'
          ? 'Still checking delivery to this pincode — one moment, then press Pay again.'
          : quote.status === 'not_serviceable'
            ? `Sorry, we can’t deliver to this pincode. ${ONLY_GUJARAT}`
            : 'We couldn’t check delivery to this pincode. Check the pincode and try again.',
      );
      if (quote.status === 'unavailable') setRetry((n) => n + 1);
      formRef.current?.querySelector<HTMLElement>('[name="pincode"]')?.focus();
      return;
    }
    if (payMethod === 'cod') void placeCod();
    else void payOnline();
  };

  const busy = phase.phase === 'busy';
  const eta = etaLabel(quote);

  /* --------------------------------------------------------- empty cart */
  if (hydrated && (!line || !totals)) {
    return (
      <div className="co co--empty">
        <Seo title="Checkout · VedikCare" description="Secure checkout" path="/checkout" noindex />
        <CheckoutHeader />
        <main className="container co__empty">
          <h1 className="h1">Your bag is <em>empty.</em></h1>
          <p className="lead">Add a box of 28 sachets to check out.</p>
          <ButtonLink to="/shop" size="lg" arrow>Shop sachets</ButtonLink>
        </main>
      </div>
    );
  }

  return (
    <div className="co">
      <Seo title="Checkout · VedikCare" description="Secure checkout" path="/checkout" noindex />
      <CheckoutHeader />

      <div className="container co__wrap">
        <ol className="co__progress" aria-label="Checkout progress">
          <li className="is-done"><Link to="/cart">Bag</Link></li>
          <li aria-current="step">Details &amp; payment</li>
          <li>Confirmation</li>
        </ol>
        <h1 className="h1 co__title">Almost <em>there.</em></h1>
        <p className="muted">No account needed — we’ll send your order updates and invoice to your email.</p>

        {!hydrated ? <div className="co__skeleton" aria-busy="true" /> : (
          <form ref={formRef} onSubmit={submit} noValidate className="co__grid">
            <div className="co__main">
              <section className="co__card" aria-labelledby="sec-contact">
                <h2 id="sec-contact" className="co__h"><span>1</span> Contact</h2>
                <div className="form-2">
                  <TextField label="Email" name="email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={(e) => update('email', e.target.value)} onBlur={() => blur('email')} error={errors.email} hint="For your order confirmation and invoice." />
                  <TextField label="Mobile number" name="mobile" type="tel" autoComplete="tel-national" inputMode="tel" value={form.mobile} onChange={(e) => update('mobile', e.target.value)} onBlur={() => blur('mobile')} error={errors.mobile} hint="The courier calls this number to deliver." />
                </div>
              </section>

              <section className="co__card" aria-labelledby="sec-address">
                <h2 id="sec-address" className="co__h"><span>2</span> Delivery address</h2>
                <p className="co__region"><Icon name="pin" /> {ONLY_GUJARAT}</p>
                <TextField label="Full name" name="name" autoComplete="name" value={form.name} onChange={(e) => update('name', e.target.value)} onBlur={() => blur('name')} error={errors.name} />
                <TextField label="Flat / house no., building" name="line1" autoComplete="address-line1" value={form.line1} onChange={(e) => update('line1', e.target.value)} onBlur={() => blur('line1')} error={errors.line1} />
                <TextField label="Area, street, sector" name="line2" autoComplete="address-line2" value={form.line2} onChange={(e) => update('line2', e.target.value)} onBlur={() => blur('line2')} error={errors.line2} />
                <TextField label="Landmark" optional name="landmark" value={form.landmark} onChange={(e) => update('landmark', e.target.value)} onBlur={() => blur('landmark')} error={errors.landmark} />
                <div className="form-3">
                  <TextField
                    label="Pincode"
                    name="pincode"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => update('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    onBlur={() => blur('pincode')}
                    error={errors.pincode}
                    hint={pinHint(pin.pin === form.pincode ? pin.state : PIN_RE.test(form.pincode) ? 'loading' : 'idle', quote.status, eta)}
                  />
                  <TextField label="City" name="city" autoComplete="address-level2" value={form.city} onChange={(e) => update('city', e.target.value)} onBlur={() => blur('city')} error={errors.city} />
                  <SelectField label="State" name="state" autoComplete="address-level1" value={form.state} onChange={(e) => update('state', e.target.value)} onBlur={() => blur('state')} error={errors.state}>
                    <option value="" disabled>Select</option>
                    {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </SelectField>
                </div>
              </section>

              <section className="co__card" aria-labelledby="sec-pay">
                <h2 id="sec-pay" className="co__h"><span>3</span> Payment</h2>
                <div className="paym" role="radiogroup" aria-label="Payment method">
                  <label className={`paym__opt${payMethod === 'online' ? ' is-on' : ''}`}>
                    <input type="radio" name="pay" value="online" checked={payMethod === 'online'} onChange={() => setMethod('online')} disabled={busy} />
                    <span className="paym__text">
                      <strong>Pay online <span className="paym__free">· Free delivery</span></strong>
                      <span>UPI · Debit &amp; credit cards · Netbanking · Wallets — secured by Razorpay</span>
                    </span>
                    <Icon name="lock" />
                  </label>
                  <label className={`paym__opt${payMethod === 'cod' ? ' is-on' : ''}${codAllowed ? '' : ' is-off'}`}>
                    <input type="radio" name="pay" value="cod" checked={payMethod === 'cod'} onChange={() => setMethod('cod')} disabled={!codAllowed || busy} />
                    <span className="paym__text">
                      <strong>Cash on delivery <span className="paym__fee">+ {formatINR(PRICE.codFeePaise, true)}</span></strong>
                      <span>{codAllowed ? `Pay the courier in cash when your order arrives · ${formatINR(PRICE.codFeePaise, true)} COD charge per order` : 'Not available for this pincode — please pay online'}</span>
                    </span>
                    <Icon name="receipt" />
                  </label>
                </div>
              </section>
            </div>

            <aside className="co__aside" aria-labelledby="sum-title">
              <div className="co__summary">
                <h2 id="sum-title" className="h3">Order summary</h2>
                <div className="co__item">
                  <div className="cline__img"><img src="/assets/product/sachet-front-420.webp" alt="" width={420} height={615} /></div>
                  <div>
                    <p className="cline__name">{product.fullName}</p>
                    <p className="cline__meta">Box of {product.sachetsPerBox} sachets × {product.sachetGrams} g</p>
                    <div className="co__qty"><QtyStepper size="sm" value={qty} max={PRICE.maxQty} onChange={(n) => setQty(SKU, n)} /></div>
                  </div>
                </div>

                <CouponBox qty={qty} email={form.email} mobile={form.mobile} applied={coupon} notice={couponNotice} disabled={busy} onChange={(c, n) => { setCoupon(c); setCouponNotice(n); }} />

                <dl className="csum tabular">
                  <div><dt>MRP</dt><dd>{formatINR(totals!.mrpPaise, true)}</dd></div>
                  <div className="csum__save"><dt>Discount ({PRICE.discountPercent}%)</dt><dd>− {formatINR(totals!.discountPaise)}</dd></div>
                  {coupon && <div className="csum__save"><dt>Coupon {coupon.code}</dt><dd>− {formatINR(coupon.discountPaise)}</dd></div>}
                  <div><dt>Delivery</dt><dd>{quote.status === 'not_serviceable' ? 'Not available' : 'Free'}</dd></div>
                  {payMethod === 'cod' && <div><dt>Cash on delivery charge</dt><dd>{formatINR(PRICE.codFeePaise)}</dd></div>}
                  <div className="csum__total"><dt>Total</dt><dd>{formatINR(totals!.totalPaise)}</dd></div>
                </dl>
                {eta && <p className="co__eta"><Icon name="truck" /> {eta}</p>}

                {error && <p className="notice notice--error" role="alert">{error}</p>}

                <Button type="submit" size="lg" block disabled={busy}>
                  {busy ? <><span className="spinner" aria-hidden="true" /> {phase.label}</> : payMethod === 'cod' ? `Place order · ${formatINR(totals!.totalPaise)}` : `Pay ${formatINR(totals!.totalPaise)} securely`}
                </Button>
                <p className="co__fine">
                  <Icon name="lock" /> <span>By placing this order you agree to our <Link to={policies.terms}>terms</Link>, <Link to={policies.shipping}>shipping</Link> and <Link to={policies.refund}>refund</Link> policies. We never see or store your card details.</span>
                </p>
              </div>
            </aside>
          </form>
        )}
      </div>

      {phase.phase === 'busy' && phase.overlay && (
        <div className="co__overlay" role="alert" aria-live="assertive">
          <span className="spinner" aria-hidden="true" />
          <p>{phase.label}</p>
        </div>
      )}
    </div>
  );
}

function pinHint(pinState: PinState, quote: string, eta: string | null): string | undefined {
  if (pinState === 'loading' || quote === 'loading') return 'Checking delivery…';
  if (quote === 'not_serviceable') return `We can’t deliver here yet. ${ONLY_GUJARAT}`;
  if (pinState === 'not_found') return 'We couldn’t find this pincode — check it, or fill in city and state.';
  if (quote === 'ok') return `✓ We deliver here${eta ? ` · ${eta}` : ''}`;
  return undefined;
}

function CheckoutHeader() {
  return (
    <header className="co__header">
      <div className="container co__header-in">
        <Logo />
        <p className="co__secure"><Icon name="lock" /> Secure checkout</p>
      </div>
    </header>
  );
}

/* ----------------------------------------------------------- coupon box */
function CouponBox({ qty, email, mobile, applied, notice, disabled, onChange }: {
  qty: number; email: string; mobile: string; applied: Coupon | null; notice: string | null; disabled: boolean;
  onChange: (c: Coupon | null, notice: string | null) => void;
}) {
  const [saved] = useState(() => session.get(KEYS.coupon) ?? '');
  const [open, setOpen] = useState(!!saved);
  const [code, setCode] = useState(saved);
  const [checking, setChecking] = useState(false);

  const apply = useCallback(async (raw: string) => {
    const c = raw.trim();
    if (!c) { onChange(null, 'Enter a coupon code.'); return; }
    setChecking(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: c, qty, email: email.trim() || undefined, mobile: normalizeMobile(mobile) || undefined }),
      });
      const d = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; discountPaise?: number; summary?: string; message?: string };
      if (d.ok && d.code && d.discountPaise) {
        onChange({ code: d.code, discountPaise: d.discountPaise, summary: d.summary ?? '' }, null);
        setCode(d.code);
        session.set(KEYS.coupon, d.code);
      } else onChange(null, d.message ?? 'That code didn’t work.');
    } catch {
      onChange(null, 'We couldn’t check that code. Please try again.');
    } finally {
      setChecking(false);
    }
  }, [qty, email, mobile, onChange]);

  // Re-validate when quantity changes, and apply a code saved from an offer banner.
  const latest = useRef({ apply, code: applied?.code ?? null });
  latest.current = { apply, code: applied?.code ?? null };
  useEffect(() => {
    const c = latest.current.code ?? (saved || null);
    if (!c) return;
    const t = window.setTimeout(() => void latest.current.apply(c), 0);
    return () => clearTimeout(t);
  }, [qty, saved]);

  if (applied) {
    return (
      <div className="coupon coupon--on" role="status">
        <Icon name="check" />
        <span><strong>{applied.code}</strong> applied — you save <strong>{formatINR(applied.discountPaise)}</strong>{applied.summary && <span className="coupon__sum">{applied.summary}</span>}</span>
        <button type="button" disabled={disabled} onClick={() => { onChange(null, null); setCode(''); session.remove(KEYS.coupon); }}>Remove</button>
      </div>
    );
  }
  return (
    <div className="coupon">
      {open ? (
        <div className="coupon__row">
          <label htmlFor="coupon" className="sr-only">Coupon code</label>
          <input id="coupon" className="field__input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Coupon code" autoCapitalize="characters" spellCheck={false}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void apply(code); } }} />
          <Button variant="outline" onClick={() => void apply(code)} disabled={checking || disabled}>{checking ? 'Checking…' : 'Apply'}</Button>
        </div>
      ) : (
        <button type="button" className="coupon__open" onClick={() => setOpen(true)}>Have a coupon code?</button>
      )}
      {notice && <p className="field__error" role="alert">{notice}</p>}
    </div>
  );
}
