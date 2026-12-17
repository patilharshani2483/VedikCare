import { Link } from 'react-router';
import { PRICE, type Product } from '../../content/site';
import { useCart } from '../../lib/cart';
import { formatINR } from '../../lib/money';
import { useUi } from '../../lib/ui';
import { Icon } from '../ui/Icon';
import { Picture } from '../ui/Picture';

/**
 * Advert-style product card: arched, flavour-tinted stage; the sachet cut-out floats in
 * front and the lifestyle photo fades in on hover. Badges and prices are only shown when
 * they are real (stock status, the live 20% discount). Quick add uses the real cart.
 */
export function ProductCard({ product: p, priority = false }: { product: Product; priority?: boolean }) {
  const add = useCart((s) => s.add);
  const openCart = useUi((s) => s.openCart);
  const openQuickView = useUi((s) => s.openQuickView);
  const href = p.inStock ? '/shop' : '/shop#flavours';

  return (
    <article className={`pc${p.inStock ? '' : ' pc--soon'}`} style={{ '--accent': p.accent } as React.CSSProperties}>
      <Link to={href} className="pc__media" aria-label={`${p.fullName}${p.inStock ? '' : ' — coming soon'}`} tabIndex={-1}>
        <span className="pc__arch" aria-hidden="true" />
        {p.photo && (
          <Picture
            className="pc__photo"
            base={p.photo.base}
            ext={p.photo.base.includes('og-image') ? 'jpg' : 'webp'}
            small={720}
            width={p.photo.w}
            height={p.photo.h}
            sizes="(max-width: 700px) 92vw, 34vw"
            alt=""
          />
        )}
        {p.cutout && (
          <span className="pc__cutout">
            <Picture base="/assets/product/sachet-front-420" width={420} height={615} alt="" eager={priority} />
          </span>
        )}
        <span className="pc__badges">
          {p.inStock ? (
            <>
              <span className="badge badge--gold">{PRICE.discountPercent}% off</span>
              <span className="badge pc__stock"><span className="dot dot--ok" /> In stock</span>
            </>
          ) : (
            <span className="badge badge--muted">Coming soon</span>
          )}
        </span>
      </Link>
      <button type="button" className="pc__qv" onClick={() => openQuickView(p.id)} aria-label={`Quick view: ${p.fullName}`}><Icon name="eye" /><span>Quick view</span></button>

      <div className="pc__body">
        <div className="pc__title">
          <h3 className="pc__name"><Link to={href}>{p.name}</Link></h3>
          <p className="pc__meta">28 sachets · 24 g protein each</p>
        </div>
        {p.inStock ? (
          <div className="pc__buy">
            <p className="pc__price tabular">{formatINR(PRICE.unitPaise)} <s>{formatINR(PRICE.mrpPaise, true)}</s></p>
            <button type="button" className="pc__add" onClick={() => { add(1); openCart(); }} aria-label={`Add ${p.fullName} to cart`}>
              <Icon name="plus" /><span>Add</span>
            </button>
          </div>
        ) : (
          <div className="pc__buy">
            <p className="pc__price pc__price--soon">Price at launch</p>
            <Link to="/#newsletter" className="pc__add pc__add--ghost">Notify me</Link>
          </div>
        )}
      </div>
    </article>
  );
}
