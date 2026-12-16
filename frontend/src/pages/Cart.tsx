import { CartLine, CartSummary } from '../components/cart/CartLines';
import { ButtonLink } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { PageHead } from '../components/ui/PageHead';
import { PRICE, delivery, products } from '../content/site';
import { useCart } from '../lib/cart';
import { formatINR } from '../lib/money';
import { Seo } from '../lib/seo';
import '../components/product/product.css';
import { ProductCard } from '../components/product/ProductCard';
import './pages.css';

export default function Cart() {
  const items = useCart((s) => s.items);
  const qty = items.reduce((n, i) => n + i.qty, 0);
  return (
    <>
      <Seo title="Your bag · VedikCare" description="Your VedikCare shopping bag" path="/cart" noindex />
      <PageHead crumb="Bag" eyebrow="Your bag" title={qty ? 'Ready when' : 'Your bag is'} accent={qty ? 'you are.' : 'empty.'} tone="ivory" />
      <section className="section--sm cartpage">
        <div className="container cartpage__grid">
          {items.length === 0 ? (
            <div className="cartpage__empty">
              <p className="lead">28 sachets. A month of shakes.</p>
              <div className="pc-grid" data-stagger>
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          ) : (
            <>
              <div>
                <ul className="clines">{items.map((it) => <CartLine key={it.sku} item={it} />)}</ul>
                <p className="small muted cartpage__note">Sold as a box of 28 — sachets are not sold individually. Max {PRICE.maxQty} boxes per order.</p>
                <ul className="cartpage__assure">
                  {delivery.items.map((d) => <li key={d.title}><Icon name={d.icon} /><div><strong>{d.title}</strong><p className="muted small">{d.text}</p></div></li>)}
                </ul>
              </div>
              <aside className="cartpage__sum">
                <h2 className="h3">Summary</h2>
                <CartSummary qty={qty} />
                <ButtonLink to="/checkout" size="lg" block arrow>Checkout · {formatINR(PRICE.unitPaise * qty)}</ButtonLink>
                <p className="drawer__note"><Icon name="lock" /> Secure payment by Razorpay · Cash on delivery +{formatINR(PRICE.codFeePaise, true)}</p>
                <p className="drawer__note"><Icon name="pin" /> {delivery.onlyGujarat}</p>
              </aside>
            </>
          )}
        </div>
      </section>
    </>
  );
}
