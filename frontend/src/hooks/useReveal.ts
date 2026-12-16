import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * One shared IntersectionObserver for scroll reveals. Elements opt in with
 * `data-reveal` (and optional `data-delay`), and receive `is-in` once visible.
 * CSS keeps everything visible when JS is off or motion is reduced.
 */
export function useRevealObserver() {
  const { pathname } = useLocation();
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('js-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0 },
    );
    const scan = () => document.querySelectorAll('[data-reveal]:not(.is-in), [data-stagger]:not(.is-in)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
}
