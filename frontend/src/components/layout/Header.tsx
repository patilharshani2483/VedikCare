import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { PRICE, ingredients, neverAdded, products } from '../../content/site';
import { useScrolled } from '../../hooks/useMedia';
import { selectCount, useCart } from '../../lib/cart';
import { formatINR } from '../../lib/money';
import { useUi } from '../../lib/ui';
import { Icon } from '../ui/Icon';
import { Logo } from './Logo';
import { primaryNav } from './nav';
import './layout.css';

type Mega = 'shop' | 'ingredients' | null;

export function Header() {
  const scrolled = useScrolled(12);
  const count = useCart(selectCount);
  const { openCart, setMenu, setSearch, menuOpen } = useUi();
  const [mega, setMega] = useState<Mega>(null);
  const timer = useRef(0);
  const { pathname } = useLocation();
  const [bump, setBump] = useState(false);
  const prevCount = useRef(count);

  useEffect(() => setMega(null), [pathname]);
  useEffect(() => {
    if (count > prevCount.current) {
      setBump(true);
      const t = window.setTimeout(() => setBump(false), 600);
      prevCount.current = count;
      return () => clearTimeout(t);
    }
    prevCount.current = count;
  }, [count]);

  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMega(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mega]);

  const open = (m: Mega) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMega(m), m ? 90 : 0);
  };
  const close = () => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMega(null), 180);
  };

  return (
    <header className={`header${scrolled || mega ? ' is-solid' : ''}${mega ? ' has-mega' : ''}`} onMouseLeave={close}>
      <div className="header__bar container">
        <button type="button" className="icon-btn header__burger" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenu(true)}>
          <Icon name="menu" />
        </button>

        <Logo className="header__logo" />

        <nav className="header__nav" aria-label="Main">
          <ul>
            {primaryNav.map((item) => (
              <li key={item.id} onMouseEnter={() => open(item.mega ?? null)} className={item.mega && mega === item.mega ? 'is-open' : ''}>
                <NavLink to={item.to} className="header__link" end={item.to === '/'}>
                  {item.label}
                </NavLink>
                {item.mega && (
                  <button
                    type="button"
                    className="header__disclose"
                    aria-expanded={mega === item.mega}
                    aria-controls={`mega-${item.mega}`}
                    aria-label={`${item.label} menu`}
                    onClick={() => setMega(mega === item.mega ? null : item.mega!)}
                  >
                    <Icon name="chevron" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__actions">
          <button type="button" className="icon-btn" aria-label="Search" onClick={() => setSearch(true)}>
            <Icon name="search" />
          </button>
          <Link to="/track" className="icon-btn header__track" aria-label="Track your order" title="Track your order">
            <Icon name="truck" />
          </Link>
          <button type="button" className={`icon-btn header__cart${bump ? ' is-bump' : ''}`} onClick={openCart} aria-label={`Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <Icon name="cart" />
            <span className="header__count tabular" aria-hidden="true" data-empty={count === 0}>{count}</span>
          </button>
          <Link to="/shop" className="btn btn--sm header__cta"><span>Shop sachets</span></Link>
        </div>
      </div>

      {/* ------------------------------------------------------- mega menus */}
      <div className={`mega${mega === 'shop' ? ' is-open' : ''}`} id="mega-shop" onMouseEnter={() => open('shop')} inert={mega !== 'shop'}>
        <div className="container mega__grid mega__grid--shop">
          <div>
            <p className="label">The collection</p>
            <ul className="mega__products">
              {products.map((p) => (
                <li key={p.id}>
                  <Link to={p.inStock ? '/shop' : '/shop#flavours'} className="mega__product">
                    <span className="mega__swatch" style={{ background: p.accent }} aria-hidden="true" />
                    <span>
                      <span className="mega__pname">{p.name}</span>
                      <span className="mega__pmeta">{p.inStock ? `${formatINR(PRICE.unitPaise)} · Box of 28` : 'Coming soon'}</span>
                    </span>
                    {p.inStock && <span className="badge badge--gold">In stock</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label">Explore</p>
            <ul className="mega__links">
              <li><Link to="/shop">Shop all</Link></li>
              <li><Link to="/#compare">Compare flavours</Link></li>
              <li><Link to="/ingredients#nutrition">Nutrition facts</Link></li>
              <li><Link to="/#how-to-use">How to use</Link></li>
              <li><Link to="/faq">FAQs</Link></li>
              <li><Link to="/track">Track an order</Link></li>
            </ul>
          </div>
          <Link to="/shop" className="mega__feature">
            <picture>
              <source type="image/avif" srcSet="/assets/brand/og-image-720.avif" />
              <img src="/assets/brand/og-image-720.webp" alt="" width={720} height={378} loading="lazy" />
            </picture>
            <span className="mega__feature-text">
              <span className="label">Chocolate · Box of 28</span>
              <span className="h4">One sachet. One perfect shake.</span>
              <span className="link">Shop now <Icon name="arrow" className="icon--arrow" /></span>
            </span>
          </Link>
        </div>
      </div>

      <div className={`mega${mega === 'ingredients' ? ' is-open' : ''}`} id="mega-ingredients" onMouseEnter={() => open('ingredients')} inert={mega !== 'ingredients'}>
        <div className="container mega__grid mega__grid--ing">
          <div>
            <p className="label">What’s inside</p>
            <ul className="mega__ings">
              {ingredients.filter((i) => i.image).map((i) => (
                <li key={i.id}>
                  <Link to={`/ingredients#${i.id}`} className="mega__ing">
                    <img src={i.image!} alt="" width={180} height={180} loading="lazy" />
                    <span>{i.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="mega__aside">
            <p className="label">Never added</p>
            <ul className="mega__never">
              {neverAdded.map((n) => <li key={n}><Icon name="close" /> {n}</li>)}
            </ul>
            <Link to="/ingredients#nutrition" className="link">Full nutrition table <Icon name="arrow" className="icon--arrow" /></Link>
            <Link to="/ingredients" className="link">All ingredients <Icon name="arrow" className="icon--arrow" /></Link>
          </div>
        </div>
      </div>
      <div className={`mega-scrim${mega ? ' is-open' : ''}`} aria-hidden="true" onMouseEnter={close} />
    </header>
  );
}
