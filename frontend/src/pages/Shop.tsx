import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { IngredientStory } from '../components/home/IngredientStory';
import '../components/home/home.css';
import { Gallery } from '../components/product/Gallery';
import { NutritionTable } from '../components/product/NutritionTable';
import { PincodeCheck } from '../components/product/PincodeCheck';
import { ProductStage } from '../components/product/ProductStage';
import '../components/product/product.css';
import { Accordion } from '../components/ui/Accordion';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Button, ButtonLink } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { Picture } from '../components/ui/Picture';
import { QtyStepper } from '../components/ui/QtyStepper';
import { SectionHead } from '../components/ui/SectionHead';
import { Tabs } from '../components/ui/Tabs';
import { PRICE, allergen, benefits, caution, delivery, faqs, flagship, howTo, policies, productDetails, products, promises } from '../content/site';
import { useOffers } from '../hooks/useOffers';
import { useCart } from '../lib/cart';
import { formatINR } from '../lib/money';
import { perSachetPaise } from '../lib/pricing';
import { Seo, breadcrumbLd, faqLd, productLd } from '../lib/seo';
import { KEYS, session } from '../lib/storage';
import { useUi } from '../lib/ui';
import './pages.css';

type Tab = 'details' | 'nutrition' | 'how' | 'safety';

const highlights = [
  { icon: 'muscle' as const, big: '24 g', small: 'protein per sachet' },
  { icon: 'leaf' as const, big: '0 g', small: 'added sugar' },
  { icon: 'gut' as const, big: '1 billion', small: 'probiotic CFU' },
  { icon: 'scoop' as const, big: '36 g', small: 'single-serve sachet' },
];

export default function Shop() {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [tab, setTab] = useState<Tab>('details');
  const [showBar, setShowBar] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const add = useCart((s) => s.add);
  const setCartQty = useCart((s) => s.setCartQty);
  const openCart = useUi((s) => s.openCart);
  const navigate = useNavigate();
  const offers = useOffers();
  const couponOffers = (offers ?? []).filter((o) => o.coupon?.code);

  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const addToCart = (n = qty) => {
    add(n);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
    openCart();
  };
  const buyNow = () => {
    setCartQty(qty);
    navigate('/checkout');
  };
  const saved = PRICE.discountPaise * qty;

  return (
    <>
      <Seo
        title="Shop VedikCare Protein Powder – Chocolate | Box of 28 sachets"
        description="Buy VedikCare chocolate protein powder: a box of 28 single-serve 36 g sachets with 24 g protein each, zero added sugar and a probiotic. Secure payment by Razorpay."
        path="/shop"
        type="product"
        image="/assets/product/sachet-front.webp"
        jsonLd={[productLd, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }]), faqLd(faqs)]}
      />

      <section className="pdp container">
        <div className="pdp__crumbs"><Breadcrumbs items={[{ label: 'Shop', to: '/shop' }, { label: 'Protein Powder — Chocolate' }]} /></div>
        <div className="pdp__grid">
          <Gallery />

          <div className="pdp__buy" ref={buyRef}>
            <p className="label label--rule">Chocolate protein · Single serve</p>
            <h1 className="h1 pdp__title">VedikCare Protein Powder <em>Chocolate flavour</em></h1>
            <p className="pdp__pack">Box of 28 sachets × 36 g (1,008 g) · 24 g protein per sachet</p>

            <ul className="pdp__tags">
              <li className="chip"><span className="veg-mark" aria-hidden="true" /> Vegetarian</li>
              {promises.map((p) => <li key={p} className="chip">{p}</li>)}
            </ul>

            <div className="pdp__price">
              <div className="pdp__price-row">
                <span className="pdp__now tabular" aria-label={`Selling price ${formatINR(PRICE.unitPaise)}`}>{formatINR(PRICE.unitPaise)}</span>
                <s className="tabular" aria-label={`Original price (MRP) ${formatINR(PRICE.mrpPaise, true)}`}>{formatINR(PRICE.mrpPaise, true)}</s>
                <span className="badge badge--gold">{PRICE.discountPercent}% off</span>
              </div>
              <p className="pdp__save">You save {formatINR(saved)} · ≈ {formatINR(perSachetPaise)} per sachet</p>
              <p className="xs muted">MRP (incl. of all taxes)</p>
            </div>

            <fieldset className="pdp__flavours">
              <legend className="pdp__legend">Flavour: <strong>Chocolate</strong></legend>
              <div className="pdp__swatches">
                {products.map((p) => (
                  <label key={p.id} className={`swatch${p.inStock ? '' : ' is-out'}`}>
                    <input type="radio" name="flavour" value={p.id} defaultChecked={p.inStock} disabled={!p.inStock} />
                    <span className="swatch__dot" style={{ background: p.accent }} aria-hidden="true" />
                    <span className="swatch__name">{p.name}</span>
                    {!p.inStock && <span className="swatch__note">Out of stock</span>}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="pdp__actions">
              <QtyStepper value={qty} onChange={setQty} max={PRICE.maxQty} />
              <Button size="lg" className="pdp__add" onClick={() => addToCart()}>
                {added ? <><Icon name="check" /> Added</> : `Add to cart · ${formatINR(PRICE.unitPaise * qty)}`}
              </Button>
            </div>
            <Button variant="outline" size="lg" block onClick={buyNow}>Buy now</Button>

            <p className="pdp__note"><Icon name="box" /> Sold as a box of 28 — sachets are not sold individually. Free delivery · secure payment via Razorpay. Cash on delivery available for {formatINR(PRICE.codFeePaise, true)} extra per order.</p>

            {couponOffers.length > 0 && (
              <div className="pdp__offers">
                {couponOffers.map((o) => (
                  <button key={o.id ?? o.title} type="button" className="pdp__offer" onClick={() => session.set(KEYS.coupon, o.coupon!.code)}>
                    <span className="badge badge--gold">{o.badge || 'Offer'}</span>
                    <span><strong>{o.title}</strong>{o.subtitle && ` — ${o.subtitle}`} · code <strong>{o.coupon!.code}</strong> (applied at checkout)</span>
                  </button>
                ))}
              </div>
            )}

            <PincodeCheck qty={qty} />

            <ul className="pdp__highlights">
              {highlights.map((h) => (
                <li key={h.small}><Icon name={h.icon} /><span><strong>{h.big}</strong> {h.small}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- tabs */}
      <section className="section--sm pdp-tabs" aria-labelledby="info-title">
        <div className="container container--narrow">
          <h2 id="info-title" className="sr-only">Product information</h2>
          <Tabs
            label="Product information"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'details', label: 'Details' },
              { id: 'nutrition', label: 'Nutrition' },
              { id: 'how', label: 'How to use' },
              { id: 'safety', label: 'Allergens & safety' },
            ]}
          >
            {tab === 'details' && (
              <dl className="pdp-rows">
                {productDetails.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            )}
            {tab === 'nutrition' && <NutritionTable />}
            {tab === 'how' && (
              <div className="pdp-how">
                <ol>
                  {howTo.steps.map((s) => <li key={s.num}><span className="tabular">{s.num}</span><div><strong>{s.title}.</strong> {s.text}</div></li>)}
                </ol>
                <h3 className="h4">When to use</h3>
                <ul>{howTo.when.map((w) => <li key={w.title}><Icon name={w.icon} /> <span><strong>{w.title}.</strong> {w.text}</span></li>)}</ul>
              </div>
            )}
            {tab === 'safety' && (
              <div className="pdp-safety prose">
                <p><strong>Allergens.</strong> {allergen}</p>
                <p><strong>Caution.</strong> {caution}</p>
                <p>A food supplement, not a medicine. Read the label before use and follow the serving directions.</p>
              </div>
            )}
          </Tabs>
        </div>
      </section>

      {/* ------------------------------------------------------ on display */}
      <section className="section pdp-display theme-cream" aria-labelledby="display-title">
        <div className="container pdp-display__grid">
          <div>
            <SectionHead id="display-title" eyebrow="On display" title="Turn it" accent="in the light." intro="Drag the platform, or use your arrow keys. One sachet is one serve — no scoop, no spills, no guesswork." />
            <ul className="pdp-display__benefits">
              {benefits.map((b) => <li key={b.title} data-reveal><Icon name={b.icon} /><div><p className="h4">{b.title}</p><p className="muted">{b.text}</p></div></li>)}
            </ul>
          </div>
          <div data-reveal><ProductStage product={flagship} /></div>
        </div>
      </section>

      <IngredientStory />

      {/* -------------------------------------------------------- ordering */}
      <section className="section pdp-order" aria-labelledby="order-title">
        <div className="container">
          <SectionHead id="order-title" eyebrow="Ordering" title="Pay securely," accent="track every step." />
          <div className="pdp-order__grid">
            {delivery.items.map((d, i) => (
              <article key={d.title} className="pdp-order__card" data-reveal style={{ '--d': `${i * 0.08}s` } as React.CSSProperties}>
                <Icon name={d.icon} />
                <h3 className="h4">{d.title}</h3>
                <p className="muted">{d.text}</p>
              </article>
            ))}
            <article className="pdp-order__card pdp-order__card--dark theme-dark" data-reveal style={{ '--d': '.24s' } as React.CSSProperties}>
              <Icon name="truck" />
              <h3 className="h4">Delivery</h3>
              <p>{delivery.onlyGujarat} {delivery.dispatch}</p>
              <div className="pdp-order__links">
                <Link to="/track" className="link link--light">Track your order <Icon name="arrow" className="icon--arrow" /></Link>
                <Link to={policies.shipping} className="link link--light">Shipping policy <Icon name="arrow" className="icon--arrow" /></Link>
                <Link to={policies.refund} className="link link--light">Refund &amp; cancellation <Icon name="arrow" className="icon--arrow" /></Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- reviews */}
      <section className="section--sm pdp-reviews" aria-labelledby="reviews-title">
        <div className="container container--narrow pdp-reviews__box" data-reveal>
          <p className="label">Reviews</p>
          <h2 id="reviews-title" className="h3">No reviews yet.</h2>
          <p className="muted">We only publish reviews from real customers. Tried your first box? Tell us how it went — we read every message.</p>
          <ButtonLink to="/contact" variant="outline" size="sm" arrow>Share your experience</ButtonLink>
        </div>
      </section>

      {/* ------------------------------------------------------------- FAQ */}
      <section className="section pdp-faq theme-cream" id="faq" aria-labelledby="pdp-faq-title">
        <div className="container faqs__grid">
          <div className="faqs__side">
            <SectionHead id="pdp-faq-title" eyebrow="FAQs" title="Questions," accent="answered." />
            <Link to="/contact" className="link">Still have a question? Contact us <Icon name="arrow" className="icon--arrow" /></Link>
          </div>
          <Accordion items={faqs.map((f, i) => ({ title: f.q, content: <p>{f.a}</p>, meta: String(i + 1).padStart(2, '0') }))} defaultOpen={0} />
        </div>
      </section>

      {/* ---------------------------------------------------- coming soon */}
      <section className="section pdp-related" id="flavours" aria-labelledby="related-title">
        <div className="container">
          <SectionHead id="related-title" eyebrow="New flavours" title="Coming" accent="soon." intro="Out of stock for now. Take a first look." />
          <div className="pdp-related__grid">
            {products.filter((p) => !p.inStock).map((p, i) => (
              <article key={p.id} className="pcard" data-reveal style={{ '--d': `${i * 0.1}s` } as React.CSSProperties}>
                <div className="pcard__media">
                  <Picture base={p.photo!.base} small={720} width={p.photo!.w} height={p.photo!.h} sizes="(max-width: 800px) 100vw, 50vw" alt={p.photo!.alt} />
                  <span className="badge pcard__badge">Coming soon</span>
                </div>
                <div className="pcard__body">
                  <h3 className="h3">{p.name} flavour</h3>
                  <p className="muted">{p.description}</p>
                  <p className="xs muted">{p.pack}</p>
                  <ButtonLink to="/#newsletter" variant="outline" size="sm">Notify me</ButtonLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------- mobile sticky buy bar */}
      <div className={`buybar${showBar ? ' is-on' : ''}`} aria-hidden={!showBar} inert={!showBar}>
        <div className="buybar__info">
          <img src="/assets/product/sachet-front-420.webp" alt="" width={420} height={615} />
          <div><p className="buybar__name">Chocolate · Box of 28</p><p className="buybar__price tabular">{formatINR(PRICE.unitPaise)} <s>{formatINR(PRICE.mrpPaise, true)}</s></p></div>
        </div>
        <Button onClick={() => addToCart(1)}>Add to cart</Button>
      </div>
    </>
  );
}
