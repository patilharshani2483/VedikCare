import { Link } from 'react-router';
import { PRICE, product } from '../../content/site';
import { useCart, type CartItem } from '../../lib/cart';
import { formatINR } from '../../lib/money';
import { computeTotals } from '../../lib/pricing';
import { QtyStepper } from '../ui/QtyStepper';
import './cart.css';

export function CartLine({ item, onNavigate }: { item: CartItem; onNavigate?: () => void }) {
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  return (
    <li className="cline">
      <Link to="/shop" className="cline__img" onClick={onNavigate}>
        <picture>
          <source type="image/avif" srcSet="/assets/product/sachet-front-420.avif" />
          <img src="/assets/product/sachet-front-420.webp" alt="" width={420} height={615} />
        </picture>
      </Link>
      <div className="cline__body">
        <Link to="/shop" className="cline__name" onClick={onNavigate}>{item.name}</Link>
        <p className="cline__meta">Box of {product.sachetsPerBox} sachets × {product.sachetGrams} g</p>
        <div className="cline__row">
          <QtyStepper size="sm" value={item.qty} max={PRICE.maxQty} onChange={(n) => setQty(item.sku, n)} label={`Quantity of ${item.name}`} />
          <button type="button" className="cline__remove" onClick={() => remove(item.sku)}>Remove</button>
        </div>
      </div>
      <div className="cline__price tabular">
        <span>{formatINR(item.unitPricePaise * item.qty)}</span>
        <s>{formatINR(item.mrpPaise * item.qty, true)}</s>
      </div>
    </li>
  );
}

export function CartSummary({ qty }: { qty: number }) {
  const t = computeTotals(qty);
  return (
    <dl className="csum tabular">
      <div><dt>MRP (incl. of all taxes)</dt><dd>{formatINR(t.mrpPaise)}</dd></div>
      <div className="csum__save"><dt>Discount ({PRICE.discountPercent}%)</dt><dd>− {formatINR(t.discountPaise)}</dd></div>
      <div><dt>Delivery</dt><dd>Free with online payment</dd></div>
      <div className="csum__total"><dt>Subtotal</dt><dd>{formatINR(t.subtotalPaise)}</dd></div>
    </dl>
  );
}
