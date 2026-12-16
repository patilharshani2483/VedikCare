import { ButtonLink } from '../components/ui/Button';
import '../components/product/product.css';
import { ProductCard } from '../components/product/ProductCard';
import { contact, products } from '../content/site';
import { Seo } from '../lib/seo';
import './pages.css';

export function NotFound() {
  return (
    <section className="simple container">
      <Seo title="Page not found · VedikCare" description="Sorry, we couldn’t find that page." path="/404" noindex />
      <p className="simple__big" aria-hidden="true">404</p>
      <h1 className="h1">This page has <em>gone missing.</em></h1>
      <p className="lead">It may have moved. Try one of these instead.</p>
      <div className="simple__ctas"><ButtonLink to="/shop" arrow>Shop sachets</ButtonLink><ButtonLink to="/" variant="outline">Homepage</ButtonLink></div>
      <div className="pc-grid simple__cards" data-stagger>
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

/** Kept for the existing /payment-failed URL. Razorpay failures are handled in the checkout itself. */
export function PaymentFailed() {
  return (
    <section className="simple container">
      <Seo title="Payment not completed · VedikCare" description="Your payment was not completed." path="/payment-failed" noindex />
      <h1 className="h1">Your payment <em>wasn’t completed.</em></h1>
      <p className="lead">No money was taken for this order. If your account was debited, the amount is refunded automatically by your bank. Your bag is still saved — you can try again.</p>
      <div className="simple__ctas"><ButtonLink to="/checkout" arrow>Return to checkout</ButtonLink><ButtonLink to="/track" variant="outline">Track an order</ButtonLink></div>
      <p className="muted small">Need help? Write to <a href={`mailto:${contact.email}`}>{contact.email}</a> with your payment reference.</p>
    </section>
  );
}
