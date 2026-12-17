import { Link } from 'react-router';
import { PRICE, products } from '../../content/site';
import { formatINR } from '../../lib/money';
import { Icon } from '../ui/Icon';
import { SectionHead } from '../ui/SectionHead';

type Cell = string | { ok: boolean; text: string };

// Only attributes the brand has published for each flavour; unknowns say so.
const rows: { label: string; values: Record<string, Cell> }[] = [
  { label: 'Availability', values: { chocolate: { ok: true, text: 'In stock' }, coffee: { ok: false, text: 'Coming soon' }, vanilla: { ok: false, text: 'Coming soon' } } },
  { label: 'Pack', values: { chocolate: 'Box of 28 sachets', coffee: 'Box of 28 sachets', vanilla: 'Box of 28 sachets' } },
  { label: 'Serving size', values: { chocolate: '36 g sachet', coffee: '36 g sachet', vanilla: '36 g sachet' } },
  { label: 'Protein per sachet', values: { chocolate: '24 g', coffee: '24 g', vanilla: '24 g' } },
  { label: 'Added sugar', values: { chocolate: 'None', coffee: 'None', vanilla: 'None' } },
  { label: 'Artificial sweeteners', values: { chocolate: 'None', coffee: 'None', vanilla: 'None' } },
  { label: 'Energy per sachet', values: { chocolate: '138 kcal', coffee: 'At launch', vanilla: 'At launch' } },
  { label: 'Probiotic', values: { chocolate: '1 billion CFU', coffee: 'At launch', vanilla: 'At launch' } },
  { label: 'Price', values: { chocolate: `${formatINR(PRICE.unitPaise)}`, coffee: 'At launch', vanilla: 'At launch' } },
];

export function Comparison() {
  return (
    <section className="section compare theme-cream" id="compare" aria-labelledby="compare-title">
      <div className="container">
        <SectionHead id="compare-title" eyebrow="Compare flavours" title="Same sachet." accent="Three moods." align="center" intro="Chocolate is here today. Coffee and vanilla are on their way — here is everything we have published about each." />
        <p className="compare__hint" aria-hidden="true">Swipe to compare coffee &amp; vanilla <span>→</span></p>
        <div className="compare__scroll" data-reveal tabIndex={0} role="region" aria-label="Flavour comparison table, scrolls sideways on small screens">
          <table className="compare__table">
            <thead>
              <tr>
                <td />
                {products.map((p) => (
                  <th key={p.id} scope="col">
                    <span className="compare__swatch" style={{ background: p.accent }} aria-hidden="true" />
                    <span className="compare__name">{p.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  {products.map((p) => {
                    const v = r.values[p.id];
                    return (
                      <td key={p.id} className={typeof v === 'string' && v === 'At launch' ? 'is-tbc' : ''}>
                        {typeof v === 'string' ? v : <span className={`compare__status${v.ok ? ' is-ok' : ''}`}><span className={`dot${v.ok ? ' dot--ok' : ''}`} /> {v.text}</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="compare__cta">
                <th scope="row"><span className="sr-only">Action</span></th>
                {products.map((p) => (
                  <td key={p.id}>
                    {p.inStock ? (
                      <Link to="/shop" className="btn btn--sm"><span>Shop {p.name.toLowerCase()}</span><Icon name="arrow" className="icon--arrow" /></Link>
                    ) : (
                      <Link to="/#newsletter" className="link">Notify me <Icon name="arrow" className="icon--arrow" /></Link>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
