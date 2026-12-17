import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { PRICE, nutrition, products, promises } from '../../content/site';
import { useDialog } from '../../hooks/useDialog';
import { useQuickAdd } from '../../hooks/useQuickAdd';
import { formatINR } from '../../lib/money';
import { perSachetPaise } from '../../lib/pricing';
import { useUi } from '../../lib/ui';
import { Icon } from '../ui/Icon';
import { Picture } from '../ui/Picture';
import { QtyStepper } from '../ui/QtyStepper';
import './quickview.css';

/** Quick View: product image, description, flavour (variant) switcher, quantity and add to cart. */
export function QuickView() {
  const { quickView, closeQuickView, openQuickView } = useUi();
  const open = quickView !== null;
  const ref = useDialog<HTMLDivElement>(open, closeQuickView);
  const p = products.find((x) => x.id === quickView) ?? products[0];
  const [qty, setQty] = useState(1);
  const { addQty, added, inCart, room } = useQuickAdd();
  useEffect(() => { if (open) setQty(1); }, [open, quickView]);

  return (
    <div className={`qv${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
      <div className="qv__scrim" onClick={closeQuickView} />
      <div ref={ref} className="qv__panel" role="dialog" aria-modal="true" aria-labelledby="qv-title">
        <button type="button" className="icon-btn qv__close" onClick={closeQuickView} aria-label="Close quick view"><Icon name="close" /></button>

        <div className="qv__media" style={{ '--accent': p.accent } as React.CSSProperties} key={`m-${p.id}`}>
          <span className="qv__arch" aria-hidden="true" />
          {p.cutout ? (
            <span className="qv__cutout float"><Picture base="/assets/product/sachet-front-420" width={420} height={615} alt={p.stageAlt} /></span>
          ) : p.photo ? (
            <span className="qv__photo"><Picture base={p.photo.base} small={720} width={p.photo.w} height={p.photo.h} sizes="(max-width: 760px) 90vw, 420px" alt={p.photo.alt} /></span>
          ) : null}
          {!p.inStock && <span className="badge badge--muted qv__soon">Coming soon</span>}
        </div>

        <div className="qv__body" key={`b-${p.id}`}>
          <p className="label">VedikCare Protein Powder</p>
          <h2 id="qv-title" className="h2 qv__title">{p.name} <em>flavour</em></h2>
          <p className="qv__pack">{p.pack}</p>

          {p.inStock ? (
            <div className="qv__price">
              <span className="tabular">{formatINR(PRICE.unitPaise)}</span>
              <s className="tabular">{formatINR(PRICE.mrpPaise, true)}</s>
              <span className="badge badge--gold">{PRICE.discountPercent}% off</span>
              <small>≈ {formatINR(perSachetPaise)} per sachet · incl. of all taxes</small>
            </div>
          ) : (
            <p className="qv__price qv__price--soon">Price at launch</p>
          )}

          <p className="qv__desc">{p.description}</p>

          <fieldset className="qv__flavours">
            <legend className="label">Flavour</legend>
            <div>
              {products.map((x) => (
                <button key={x.id} type="button" className={`qv__flavour${x.id === p.id ? ' is-on' : ''}`} aria-pressed={x.id === p.id} onClick={() => openQuickView(x.id)} style={{ '--accent': x.accent } as React.CSSProperties}>
                  <i aria-hidden="true" /> {x.name}{!x.inStock && <small> · soon</small>}
                </button>
              ))}
            </div>
          </fieldset>

          {p.inStock ? (
            <>
              <dl className="qv__nums">
                {nutrition.highlights.slice(0, 3).map((h) => (
                  <div key={h.label}><dt>{h.label}</dt><dd className="tabular">{h.value}<small>{h.unit}</small></dd></div>
                ))}
              </dl>
              <div className="qv__buy">
                <QtyStepper value={Math.min(qty, Math.max(1, room))} onChange={setQty} max={Math.max(1, room)} />
                <button type="button" className={`btn btn--gold btn--lg qv__add${added ? ' is-added' : ''}`} onClick={() => { if (room < 1) closeQuickView(); addQty(qty); }}>
                  <Icon name={added ? 'check' : 'cart'} />
                  <span>{added ? 'Added to bag' : room < 1 ? `Bag full (max ${PRICE.maxQty}) · View bag` : `Add to cart · ${formatINR(PRICE.unitPaise * Math.min(qty, room))}`}</span>
                </button>
              </div>
              {inCart > 0 && <p className="qv__incart"><Icon name="check" /> {inCart} in your bag</p>}
              <ul className="qv__promises">{promises.slice(0, 3).map((x) => <li key={x}><Icon name="check" /> {x}</li>)}</ul>
            </>
          ) : (
            <div className="qv__buy">
              <Link to="/#newsletter" className="btn btn--gold btn--lg" onClick={closeQuickView}>Get launch updates</Link>
              <button type="button" className="btn btn--outline btn--lg" onClick={() => openQuickView('chocolate')}>See chocolate</button>
            </div>
          )}

          <Link to={p.inStock ? '/shop' : '/shop#flavours'} className="link qv__more" onClick={closeQuickView}>Full product details <Icon name="arrow" className="icon--arrow" /></Link>
        </div>
      </div>
    </div>
  );
}
