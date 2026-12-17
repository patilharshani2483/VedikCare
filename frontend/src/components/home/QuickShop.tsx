import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { PRICE, products, type Product } from '../../content/site';
import { useQuickAdd } from '../../hooks/useQuickAdd';
import { formatINR } from '../../lib/money';
import { perSachetPaise } from '../../lib/pricing';
import { useUi } from '../../lib/ui';
import { Icon } from '../ui/Icon';
import { Picture } from '../ui/Picture';
import { QtyStepper } from '../ui/QtyStepper';

/** Pointer-driven 3D tilt with a moving gold light; off for touch and reduced motion. */
function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const fine = () => window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
  const onPointerMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || !fine()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${((x - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${((0.5 - y) * 8).toFixed(2)}deg`);
    el.style.setProperty('--lx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--ly', `${(y * 100).toFixed(1)}%`);
  };
  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
  };
  return { ref, onPointerMove, onPointerLeave };
}

function ShopCard({ p, featured }: { p: Product; featured?: boolean }) {
  const tilt = useTilt<HTMLElement>();
  const [qty, setQty] = useState(1);
  const { addQty, added, room } = useQuickAdd();
  const openQuickView = useUi((s) => s.openQuickView);
  const max = Math.max(1, room);

  return (
    <article ref={tilt.ref} onPointerMove={tilt.onPointerMove} onPointerLeave={tilt.onPointerLeave}
      className={`qs__card${featured ? ' qs__card--featured' : ''}${p.inStock ? '' : ' is-soon'}`} style={{ '--accent': p.accent } as React.CSSProperties}>
      <span className="qs__shine" aria-hidden="true" />
      <div className="qs__media">
        <span className="qs__arch" aria-hidden="true" />
        {p.cutout ? (
          <span className="qs__cutout"><Picture base="/assets/product/sachet-front-420" width={420} height={615} alt={p.stageAlt} /></span>
        ) : p.photo ? (
          <span className="qs__photo"><Picture base={p.photo.base} small={720} width={p.photo.w} height={p.photo.h} sizes="(max-width: 700px) 90vw, 30vw" alt={p.photo.alt} /></span>
        ) : null}
        <span className="qs__badges">
          {p.inStock ? (
            <><span className="badge badge--gold">{PRICE.discountPercent}% off</span><span className="badge qs__stock"><span className="dot dot--ok" /> In stock</span></>
          ) : <span className="badge badge--muted">Coming soon</span>}
        </span>
        <button type="button" className="qs__qv" onClick={() => openQuickView(p.id)} aria-label={`Quick view: ${p.fullName}`}>
          <Icon name="eye" /><span>Quick view</span>
        </button>
      </div>

      <div className="qs__body">
        <div className="qs__title">
          <p className="label">{featured ? 'Bestseller · in stock' : 'Flavour'}</p>
          <h3 className="qs__name"><Link to={p.inStock ? '/shop' : '/shop#flavours'}>{p.name}</Link></h3>
          <p className="qs__meta">{p.pack}</p>
        </div>
        {p.inStock ? (
          <>
            <p className="qs__price tabular">{formatINR(PRICE.unitPaise)} <s>{formatINR(PRICE.mrpPaise, true)}</s> <small>≈ {formatINR(perSachetPaise)}/sachet</small></p>
            <div className="qs__buy">
              <QtyStepper value={Math.min(qty, max)} onChange={setQty} max={max} size="sm" />
              <button type="button" className={`btn btn--terra qs__add${added ? ' is-added' : ''}`} onClick={() => addQty(qty)} disabled={room < 1} aria-label={`Add ${qty} ${qty === 1 ? 'box' : 'boxes'} of ${p.fullName} to cart`}>
                <Icon name={added ? 'check' : 'cart'} /><span>{added ? 'Added' : room < 1 ? 'Max reached' : 'Add to cart'}</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="qs__price qs__price--soon">Price at launch</p>
            <div className="qs__buy">
              <Link to="/#newsletter" className="btn btn--outline qs__add"><Icon name="mail" /><span>Notify me</span></Link>
            </div>
          </>
        )}
      </div>
    </article>
  );
}

/** Right under the hero: every flavour, with quick add, quantity and Quick View. */
export function QuickShop() {
  const [featured, ...rest] = products;
  return (
    <section className="section qs" id="shop-now" aria-labelledby="qs-title">
      <span className="qs__glow" aria-hidden="true" />
      <div className="container">
        <header className="qs__head" data-reveal>
          <div>
            <p className="label label--rule">Shop in one tap</p>
            <h2 id="qs-title" className="h2">Pick your box, <em>add to bag.</em></h2>
          </div>
          <ul className="qs__trust">
            <li><Icon name="truck" /> Free delivery on prepaid orders in Gujarat</li>
            <li><Icon name="lock" /> Secure Razorpay checkout</li>
            <li><Icon name="receipt" /> Cash on delivery +{formatINR(PRICE.codFeePaise, true)}</li>
          </ul>
        </header>
        <div className="qs__grid" data-stagger>
          <ShopCard p={featured} featured />
          {rest.map((p) => <ShopCard key={p.id} p={p} />)}
        </div>
      </div>
    </section>
  );
}
