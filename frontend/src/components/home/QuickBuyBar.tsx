import { useEffect, useState } from 'react';
import { PRICE } from '../../content/site';
import { useQuickAdd } from '../../hooks/useQuickAdd';
import { formatINR } from '../../lib/money';
import { useUi } from '../../lib/ui';
import { Icon } from '../ui/Icon';
import { QtyStepper } from '../ui/QtyStepper';

/**
 * A slim floating "add to bag" bar on the home page, so a shopper never has to scroll back up
 * to buy. It appears once the Quick Shop row has scrolled away, and hides over the main buy
 * areas and the footer.
 */
export function QuickBuyBar() {
  const [on, setOn] = useState(false);
  const [qty, setQty] = useState(1);
  const { addQty, added, room } = useQuickAdd();
  const overlay = useUi((s) => s.cartOpen || s.menuOpen || s.searchOpen || s.quickView !== null);
  const max = Math.max(1, room);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const shop = document.getElementById('shop-now');
      const foot = document.querySelector('.ft');
      const hidden = [document.getElementById('collection'), foot].some((el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.15;
      });
      const past = shop ? shop.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight;
      setOn(past && !hidden);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  const visible = on && !overlay;
  return (
    <div className={`qbar${visible ? ' is-on' : ''}`} aria-hidden={!visible} inert={!visible} role="region" aria-label="Quick add to bag">
      <span className="qbar__thumb" aria-hidden="true"><img src="/assets/product/sachet-front-420.webp" alt="" width={420} height={615} loading="lazy" /></span>
      <span className="qbar__info"><strong>Chocolate · box of 28</strong><span className="tabular">{formatINR(PRICE.unitPaise)} · {PRICE.discountPercent}% off</span></span>
      <QtyStepper value={Math.min(qty, max)} onChange={setQty} max={max} size="sm" />
      <button type="button" className={`btn btn--gold qbar__add${added ? ' is-added' : ''}`} onClick={() => addQty(qty)} title={room < 1 ? `Your bag already has the maximum ${PRICE.maxQty} boxes per order` : undefined}>
        <Icon name={added ? 'check' : 'cart'} /><span>{added ? 'Added' : room < 1 ? 'View bag' : 'Add'}</span>
      </button>
    </div>
  );
}
