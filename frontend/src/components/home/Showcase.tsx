import { useState } from 'react';
import { Link } from 'react-router';
import { PRICE, benefits, nutrition, products, promises, type FlavourId } from '../../content/site';
import { useCart } from '../../lib/cart';
import { formatINR } from '../../lib/money';
import { perSachetPaise } from '../../lib/pricing';
import { useUi } from '../../lib/ui';
import { ProductStage } from '../product/ProductStage';
import { Button, ButtonLink } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { SectionHead } from '../ui/SectionHead';
import { Tabs } from '../ui/Tabs';

/** One reusable showcase that renders any product in the catalogue on the 3D stage. */
export function Showcase() {
  const [id, setId] = useState<FlavourId>('chocolate');
  const p = products.find((x) => x.id === id)!;
  const add = useCart((s) => s.add);
  const openCart = useUi((s) => s.openCart);

  return (
    <section className="section showcase theme-dark" id="collection" aria-labelledby="showcase-title">
      <div className="showcase__glow" aria-hidden="true" />
      <div className="container">
        <div className="showcase__head">
          <SectionHead
            id="showcase-title"
            eyebrow="The collection"
            title="A closer look"
            accent="at every serve."
            intro="Drag to turn. 28 single-serve sachets in every box."
          />
          <Tabs
            label="Choose a flavour"
            value={id}
            onChange={setId}
            tabs={products.map((x) => ({ id: x.id, label: <>{x.name}{!x.inStock && <span className="showcase__soon"> · soon</span>}</> }))}
          />
        </div>

        <div className="showcase__body">
        <div className="showcase__stage" data-reveal>
          <span className="showcase__halo" aria-hidden="true" />
          <ProductStage key={p.id} product={p} period={18} />
        </div>

        <div className="showcase__info showcase__swap" key={p.id}>
          <div className="showcase__main">
            <p className="label">{p.inStock ? 'Available now' : 'Coming soon'}</p>
            <h3 className="h2">{p.fullName.replace('VedikCare Protein Powder – ', '')}</h3>
            <p className="showcase__qty">{p.pack}</p>
            <p className="showcase__desc">{p.description}</p>
            <ul className="showcase__promises" data-stagger>
              {promises.map((x) => <li key={x} className="chip"><Icon name="check" /> {x}</li>)}
            </ul>
          </div>

          <div className="showcase__facts">
            {p.inStock ? (
              <>
                <dl className="showcase__nums">
                  {nutrition.highlights.map((h) => (
                    <div key={h.label}><dt>{h.label}</dt><dd><span className="tabular">{h.value}</span> <small>{h.unit}</small></dd></div>
                  ))}
                </dl>
                <ul className="showcase__benefits">
                  {benefits.map((b) => (
                    <li key={b.title}><Icon name={b.icon} /><span>{b.title}</span></li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="showcase__pending">
                <dl className="showcase__nums showcase__nums--two">
                  <div><dt>Protein per sachet</dt><dd><span className="tabular">24</span> <small>g</small></dd></div>
                  <div><dt>Added sugar</dt><dd><span className="tabular">0</span> <small>g</small></dd></div>
                </dl>
                <p className="muted-dark">Full nutrition information will be published with the launch. Until then, chocolate is in stock.</p>
              </div>
            )}
          </div>

          <div className="showcase__buy">
            {p.inStock ? (
              <>
                <div className="showcase__price">
                  <span className="showcase__now tabular">{formatINR(PRICE.unitPaise)}</span>
                  <s className="tabular">{formatINR(PRICE.mrpPaise, true)}</s>
                  <span className="badge badge--gold">{PRICE.discountPercent}% off</span>
                </div>
                <p className="showcase__per">≈ {formatINR(perSachetPaise)} per sachet · MRP incl. of all taxes</p>
                <p className="showcase__stock"><span className="dot dot--ok" /> In stock · free delivery with online payment</p>
                <div className="showcase__ctas">
                  <Button variant="gold" size="lg" onClick={() => { add(1); openCart(); }}>Add to cart</Button>
                  <ButtonLink to="/shop" variant="ghost-light" size="lg" arrow>View product</ButtonLink>
                </div>
              </>
            ) : (
              <>
                <p className="showcase__now">Price at launch</p>
                <p className="showcase__stock"><span className="dot" /> Out of stock — back soon</p>
                <div className="showcase__ctas">
                  <ButtonLink to="/#newsletter" variant="gold" size="lg">Get launch updates</ButtonLink>
                  <Link to="/shop" className="link link--light">Shop chocolate <Icon name="arrow" className="icon--arrow" /></Link>
                </div>
              </>
            )}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
