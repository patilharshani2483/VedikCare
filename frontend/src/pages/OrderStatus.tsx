import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ButtonLink } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { PRICE, product } from '../content/site';
import { getJson, type OrderView } from '../lib/api';
import { formatINR } from '../lib/money';
import { Seo } from '../lib/seo';
import '../components/cart/cart.css';
import './pages.css';

const dt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const day = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const first = (n: string) => n.trim().split(/\s+/)[0] ?? n;
const settled = (o: OrderView) => ['paid', 'cod', 'refunded', 'partially_refunded'].includes(o.paymentStatus);

type Load = { state: 'loading' } | { state: 'ok'; order: OrderView } | { state: 'error'; message: string };

/** Order confirmation & live status, read from the existing /api/order/:token endpoint. */
export default function OrderStatus() {
  const { token = '' } = useParams();
  const [load, setLoad] = useState<Load>({ state: 'loading' });

  useEffect(() => {
    const ctrl = new AbortController();
    getJson<OrderView & { error?: string }>(`/api/order/${encodeURIComponent(token)}`, ctrl.signal)
      .then(({ ok, data }) => setLoad(ok ? { state: 'ok', order: data } : { state: 'error', message: data.error ?? 'We couldn’t load this order.' }))
      .catch((e) => e.name !== 'AbortError' && setLoad({ state: 'error', message: 'We couldn’t reach the server. Check your connection and refresh the page.' }));
    return () => ctrl.abort();
  }, [token]);

  const o = load.state === 'ok' ? load.order : null;
  return (
    <section className="section--sm order">
      <Seo title={o ? `Order ${o.orderNo} · VedikCare` : 'Your order · VedikCare'} description="Your VedikCare order" path={`/order/${token}`} noindex />
      <div className="container container--narrow">
        {load.state === 'loading' && <p className="order__loading" role="status"><span className="spinner" /> Loading your order…</p>}
        {load.state === 'error' && (
          <div className="order__error">
            <h1 className="h2">We couldn’t open <em>this order.</em></h1>
            <p className="notice notice--error" role="alert">{load.message}</p>
            <div className="order__ctas"><ButtonLink to="/track" arrow>Find it by order number</ButtonLink><ButtonLink to="/contact" variant="outline">Contact us</ButtonLink></div>
          </div>
        )}
        {o && <OrderBody order={o} token={token} />}
      </div>
    </section>
  );
}

function OrderBody({ order: o, token }: { order: OrderView; token: string }) {
  const ok = settled(o);
  const refunded = o.paymentStatus === 'refunded';
  const status = refunded ? 'Refunded' : o.paymentStatus === 'partially_refunded' ? 'Partly refunded' : !ok ? (o.paymentStatus === 'failed' ? 'Payment failed' : 'Awaiting payment') : o.fulfilmentStatus === 'new' ? (o.paymentStatus === 'cod' ? 'Cash on delivery' : 'Paid') : o.fulfilmentStatus;
  const headline = refunded ? 'Your refund has been processed.' : o.fulfilmentStatus === 'delivered' ? 'Delivered. Enjoy your first shake.' : o.fulfilmentStatus === 'shipped' ? 'Your shake is on its way.' : 'Your order is confirmed.';

  return (
    <>
      {o.test && <p className="badge badge--muted">Test order · no real money</p>}
      <div className="order__head">
        {ok && <span className="order__tick" aria-hidden="true"><Icon name="check" /></span>}
        <p className="label">Order #{o.orderNo} · {status}</p>
        {ok ? (
          <>
            <h1 className="h1">Thank you, {first(o.name)}! <em>{headline}</em></h1>
            <p className="lead">
              We’ve emailed your invoice to <strong>{o.email}</strong>
              {refunded || o.fulfilmentStatus === 'delivered' ? '' : o.fulfilmentStatus === 'shipped' ? (o.trackingUrl ? ' — follow your parcel with the courier link below' : ' — your tracking number is below') : ' and will email you when your box ships'}.
            </p>
            {o.paymentStatus === 'cod' && <p className="notice notice--info">Cash on delivery: please keep <strong>{formatINR(o.totalPaise)}</strong> ready for the courier.</p>}
          </>
        ) : (
          <>
            <h1 className="h1">{o.paymentStatus === 'failed' ? 'Your payment didn’t go through.' : 'This order hasn’t been paid.'}</h1>
            <p className="lead">No money was taken for this order. If your account was debited, the amount is refunded automatically by your bank. You can place the order again from the shop.</p>
          </>
        )}
        <div className="order__ctas">
          {ok && o.invoice?.ready && <a className="btn" href={`/api/order/${token}/invoice`}><Icon name="receipt" /><span>Download invoice (PDF)</span></a>}
          {ok ? <ButtonLink to="/" variant="outline">Continue to homepage</ButtonLink> : <ButtonLink to="/shop" arrow>Go to the shop</ButtonLink>}
        </div>
      </div>

      {ok && <Timeline o={o} />}
      <Summary o={o} />

      {ok && (
        <div className="order__wait theme-stage">
          <div>
            <p className="label">While you wait</p>
            <p className="h3">Pour. Shake. <em>Enjoy.</em></p>
            <p className="muted">Empty 1 sachet into 200 ml water or milk, shake well, and your thick &amp; creamy shake is ready.</p>
          </div>
          <Link to="/#how-to-use" className="link">See how to use <Icon name="arrow" className="icon--arrow" /></Link>
        </div>
      )}
    </>
  );
}

function Timeline({ o }: { o: OrderView }) {
  const idx = ({ new: 0, packed: 1, shipped: 2, delivered: 3 } as Record<string, number>)[o.fulfilmentStatus] ?? 0;
  const steps = [
    { title: 'Order confirmed', text: o.paymentMethod === 'cod' ? 'Cash on delivery: you pay the courier when your box arrives. Your invoice is in your inbox.' : 'Payment verified and your invoice is on its way to your inbox.', at: o.paidAt ?? o.createdAt },
    { title: 'Packed with care', text: 'Your box of 28 sealed sachets is packed at our facility.', at: o.packedAt },
    { title: 'Shipped', text: o.courier && o.trackingNo ? null : 'You’ll get the tracking details by email.', at: o.shippedAt },
    { title: 'Delivered', text: 'Tear, pour, shake — enjoy your first serve.', at: o.deliveredAt },
  ];
  return (
    <section className="order__timeline" aria-labelledby="next-h">
      <h2 id="next-h" className="h3">{o.fulfilmentStatus === 'delivered' ? 'Delivered' : 'What happens next'}</h2>
      <ol>
        {steps.map((s, i) => {
          const isDone = i <= idx;
          return (
            <li key={s.title} className={isDone ? 'is-done' : ''}>
              <span className="order__dot" aria-hidden="true">{isDone ? <Icon name="check" /> : i + 1}</span>
              <div>
                <p className="order__step">{s.title} <span className="sr-only">{isDone ? '(done)' : '(to come)'}</span>{s.at && <span className="order__at">{dt.format(new Date(s.at))}</span>}</p>
                {s.text && <p className="muted small">{s.text}</p>}
                {i === 2 && o.courier && o.trackingNo && (
                  <div className="order__ship small">
                    <p>{o.courier} · tracking <strong>{o.trackingNo}</strong></p>
                    {o.trackingUrl && (
                      <>
                        <a href={o.trackingUrl} target="_blank" rel="noopener noreferrer" className="link">Track your parcel on {o.courier} ↗<span className="sr-only"> (opens the courier’s website)</span></a>
                        <p className="muted">{o.courier} may ask for an OTP to show full details: it’s sent by SMS to the mobile number on this order (+91 {o.mobile}). The latest status is also shown here.</p>
                      </>
                    )}
                  </div>
                )}
                {i === 2 && (o.courierStatus || o.courierEtd) && (
                  <p className="order__latest small">
                    {o.courierStatus && <>Latest: <strong>{o.courierStatus}</strong>{o.courierStatusAt && ` · ${dt.format(new Date(o.courierStatusAt))}`}</>}
                    {o.courierStatus && o.courierEtd && <br />}
                    {o.courierEtd && <>Expected by <strong>{day.format(new Date(o.courierEtd))}</strong></>}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Summary({ o }: { o: OrderView }) {
  const mrp = o.subtotalPaise + o.discountPaise;
  return (
    <section className="order__summary" aria-labelledby="sum-h">
      <h2 id="sum-h" className="h3">Order summary</h2>
      <div className="co__item">
        <div className="cline__img"><img src="/assets/product/sachet-front-420.webp" alt="" width={420} height={615} /></div>
        <div>
          <p className="cline__name">{product.fullName}</p>
          <p className="cline__meta">Box of {product.sachetsPerBox} sachets × {product.sachetGrams} g · Qty {o.qty}</p>
        </div>
      </div>
      <dl className="csum tabular">
        <div><dt>MRP</dt><dd>{formatINR(mrp, true)}</dd></div>
        <div className="csum__save"><dt>Discount ({PRICE.discountPercent}%)</dt><dd>− {formatINR(o.discountPaise)}</dd></div>
        {o.couponDiscountPaise > 0 && <div className="csum__save"><dt>Coupon {o.couponCode}</dt><dd>− {formatINR(o.couponDiscountPaise)}</dd></div>}
        <div><dt>Shipping</dt><dd>{o.shippingPaise > 0 ? formatINR(o.shippingPaise) : 'Free'}</dd></div>
        {o.codFeePaise > 0 && <div><dt>Cash on delivery charge</dt><dd>{formatINR(o.codFeePaise)}</dd></div>}
        <div className="csum__total"><dt>{o.paymentStatus === 'cod' ? 'To pay on delivery' : settled(o) ? 'Total paid' : 'Total'}</dt><dd>{formatINR(o.totalPaise)}</dd></div>
        {(o.refundedPaise ?? 0) > 0 && <div className="csum__save"><dt>Refunded</dt><dd>{formatINR(o.refundedPaise!)}</dd></div>}
      </dl>
    </section>
  );
}
