import { Suspense, useEffect, type ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useRevealObserver } from '../../hooks/useReveal';
import { applyCartDeepLink, useCart } from '../../lib/cart';
import { CartDrawer } from '../cart/CartDrawer';
import { AnnouncementBar } from './AnnouncementBar';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileMenu } from './MobileMenu';
import { SearchDialog } from './SearchDialog';

/** Scrolls to the top on navigation, or to the hash target once it has rendered. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    let tries = 0;
    const id = decodeURIComponent(hash.slice(1));
    const find = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (tries++ < 20) window.setTimeout(find, 60);
    };
    find();
  }, [pathname, hash, key]);
  return null;
}

export function Layout({ chrome = true, children }: { chrome?: boolean; children?: ReactNode }) {
  useRevealObserver();
  useEffect(() => {
    void useCart.persist.rehydrate();
    applyCartDeepLink();
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <div id="top" />
      <ScrollManager />
      {chrome && <AnnouncementBar />}
      {chrome && <Header />}
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="page-loading" aria-busy="true" />}>{children ?? <Outlet />}</Suspense>
      </main>
      {chrome && <Footer />}
      <CartDrawer />
      <MobileMenu />
      <SearchDialog />
    </>
  );
}
