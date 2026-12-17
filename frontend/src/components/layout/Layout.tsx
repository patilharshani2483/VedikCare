import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useMagnetic, useParallax } from '../../hooks/useMotion';
import { useRevealObserver } from '../../hooks/useReveal';
import { applyCartDeepLink, useCart } from '../../lib/cart';
import { CartDrawer } from '../cart/CartDrawer';
import { QuickView } from '../product/QuickView';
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

/**
 * Keys page content by path so each navigation mounts fresh with an entrance animation.
 * The first page (server-rendered) never animates, so it paints immediately.
 */
function PageFrame({ pathname, animate, children }: { pathname: string; animate: boolean; children: ReactNode }) {
  return <div key={pathname} className={animate ? 'page page--enter' : 'page'}>{children}</div>;
}

/** Tracked outside Suspense: a lazy page suspending must not make us forget we navigated. */
function useNavigated() {
  const { pathname } = useLocation();
  const [firstPath] = useState(pathname);
  const navigated = useRef(false);
  if (pathname !== firstPath) navigated.current = true;
  return { pathname, animate: navigated.current };
}

function PageLoader() {
  return (
    <div className="page-loading" aria-busy="true" aria-label="Loading">
      <div className="loader"><img src="/assets/brand/logo-mark.webp" alt="" width={44} height={44} /></div>
    </div>
  );
}

export function Layout({ chrome = true, children }: { chrome?: boolean; children?: ReactNode }) {
  useRevealObserver();
  const nav = useNavigated();
  useParallax();
  useMagnetic();
  useEffect(() => {
    void useCart.persist.rehydrate();
    applyCartDeepLink();
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="scroll-progress" aria-hidden="true" />
      <div id="top" />
      <ScrollManager />
      {chrome && <AnnouncementBar />}
      {chrome && <Header />}
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<PageLoader />}><PageFrame pathname={nav.pathname} animate={nav.animate}>{children ?? <Outlet />}</PageFrame></Suspense>
      </main>
      {chrome && <Footer />}
      <CartDrawer />
      <QuickView />
      <MobileMenu />
      <SearchDialog />
    </>
  );
}
