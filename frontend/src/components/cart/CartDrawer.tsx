import { useNavigate } from 'react-router';
import { PRICE } from '../../content/site';
import { useDialog } from '../../hooks/useDialog';
import { useCart } from '../../lib/cart';
import { formatINR } from '../../lib/money';
import { useUi } from '../../lib/ui';
import { Button, ButtonLink } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { CartLine, CartSummary } from './CartLines';

export function CartDrawer() {
  const { cartOpen, closeCart } = useUi();
  const items = useCart((s) => s.items);
  const ref = useDialog<HTMLDivElement>(cartOpen, closeCart);
  const navigate = useNavigate();
  const qty = items.reduce((n, i) => n + i.qty, 0);

  return (
    <div className={`drawer${cartOpen ? ' is-open' : ''}`} aria-hidden={!cartOpen} inert={!cartOpen}>
      <div className="drawer__scrim" onClick={closeCart} />
      <div ref={ref} className="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="drawer__head">
          <h2 id="cart-title" className="h3">Your bag {qty > 0 && <span className="drawer__count">({qty})</span>}</h2>
          <button type="button" className="icon-btn" onClick={closeCart} aria-label="Close bag" data-autofocus><Icon name="close" /></button>
        </div>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <div className="drawer__empty-art" aria-hidden="true">
              <img src="/assets/product/sachet-front-420.webp" alt="" width={420} height={615} loading="lazy" />
            </div>
            <p className="h3">Your bag is empty.</p>
            <p className="muted">One box holds 28 single-serve sachets — a month of shakes.</p>
            <ButtonLink to="/shop" arrow onClick={closeCart}>Shop sachets</ButtonLink>
          </div>
        ) : (
          <>
            <div className="drawer__body">
              <p className="drawer__ship"><Icon name="truck" /> Free delivery on every prepaid order · delivering within Gujarat</p>
              <ul className="clines">{items.map((it) => <CartLine key={it.sku} item={it} onNavigate={closeCart} />)}</ul>
              <p className="xs muted">Sold as a box of 28 — sachets are not sold individually. Max {PRICE.maxQty} boxes per order.</p>
            </div>
            <div className="drawer__foot">
              <CartSummary qty={qty} />
              <Button block size="lg" arrow onClick={() => { closeCart(); navigate('/checkout'); }}>
                Checkout · {formatINR(PRICE.unitPaise * qty)}
              </Button>
              <p className="drawer__note"><Icon name="lock" /> Secure payment by Razorpay · UPI, cards, netbanking · Cash on delivery +{formatINR(PRICE.codFeePaise, true)}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
