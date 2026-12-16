import { Link, useLocation } from 'react-router';
import { useEffect, useState } from 'react';
import { PRICE, contact, products } from '../../content/site';
import { useDialog } from '../../hooks/useDialog';
import { formatINR } from '../../lib/money';
import { useUi } from '../../lib/ui';
import { Icon } from '../ui/Icon';
import { Logo } from './Logo';
import { primaryNav } from './nav';

/** Full-height sheet with large serif navigation, an expandable Shop group and quick actions. */
export function MobileMenu() {
  const { menuOpen, setMenu, setSearch, openCart } = useUi();
  const close = () => setMenu(false);
  const ref = useDialog<HTMLDivElement>(menuOpen, close);
  const { pathname } = useLocation();
  const [shopOpen, setShopOpen] = useState(false);

  useEffect(() => { setMenu(false); }, [pathname, setMenu]);

  return (
    <div className={`sheet${menuOpen ? ' is-open' : ''}`} aria-hidden={!menuOpen} inert={!menuOpen}>
      <div className="sheet__scrim" onClick={close} />
      <div ref={ref} className="sheet__panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="sheet__top">
          <Logo />
          <button type="button" className="icon-btn" onClick={close} aria-label="Close menu" data-autofocus>
            <Icon name="close" />
          </button>
        </div>

        <nav aria-label="Mobile" className="sheet__nav">
          <ul>
            {primaryNav.map((item, i) => (
              <li key={item.id} style={{ '--i': i } as React.CSSProperties}>
                {item.id === 'shop' ? (
                  <>
                    <div className="sheet__row">
                      <Link to="/shop" className="sheet__link">Shop</Link>
                      <button type="button" className="icon-btn sheet__expand" aria-expanded={shopOpen} aria-controls="m-shop" aria-label="Show flavours" onClick={() => setShopOpen((o) => !o)}>
                        <Icon name="chevron" />
                      </button>
                    </div>
                    <div id="m-shop" className={`sheet__sub${shopOpen ? ' is-open' : ''}`}>
                      <div>
                        {products.map((p) => (
                          <Link key={p.id} to={p.inStock ? '/shop' : '/shop#flavours'} className="sheet__subitem">
                            <span className="mega__swatch" style={{ background: p.accent }} aria-hidden="true" />
                            <span>{p.name}</span>
                            <span className="sheet__submeta">{p.inStock ? formatINR(PRICE.unitPaise) : 'Coming soon'}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <Link to={item.to} className="sheet__link">{item.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="sheet__quick">
          <button type="button" className="sheet__tile" onClick={() => setSearch(true)}><Icon name="search" /> Search</button>
          <Link to="/track" className="sheet__tile"><Icon name="truck" /> Track order</Link>
          <button type="button" className="sheet__tile" onClick={openCart}><Icon name="cart" /> Your bag</button>
          <a href={`mailto:${contact.email}`} className="sheet__tile"><Icon name="mail" /> Email us</a>
        </div>

        <Link to="/shop" className="sheet__promo">
          <picture>
            <source type="image/avif" srcSet="/assets/product/sachet-front-420.avif" />
            <img src="/assets/product/sachet-front-420.webp" alt="" width={420} height={615} loading="lazy" />
          </picture>
          <span>
            <span className="label">Chocolate · 24 g protein</span>
            <span className="sheet__promo-title">Box of 28 sachets</span>
            <span className="sheet__promo-price">{formatINR(PRICE.unitPaise)} <s>{formatINR(PRICE.mrpPaise, true)}</s></span>
          </span>
        </Link>
      </div>
    </div>
  );
}
