import { sachetAdvantages } from '../../content/site';
import { Icon } from '../ui/Icon';
import { SectionHead } from '../ui/SectionHead';

export function Differentiators() {
  const [first, ...rest] = sachetAdvantages;
  return (
    <section className="section diff" aria-labelledby="diff-title">
      <div className="container">
        <SectionHead id="diff-title" eyebrow="The sachet advantage" title="One sachet. One serving." accent="Total convenience." />
        <div className="diff__grid">
          <article className="diff__card diff__card--hero" data-reveal>
            <div className="diff__art" aria-hidden="true">
              <picture>
                <source type="image/avif" srcSet="/assets/product/sachet-torn-body.avif" />
                <img src="/assets/product/sachet-torn-body.webp" alt="" width={620} height={908} loading="lazy" />
              </picture>
              <img className="diff__flap" src="/assets/product/sachet-flap.webp" alt="" width={620} height={74} loading="lazy" />
            </div>
            <div className="diff__text">
              <span className="diff__num">01</span>
              <Icon name={first.icon} />
              <h3 className="h3">{first.title}</h3>
              <p>{first.text}</p>
            </div>
          </article>
          {rest.map((a, i) => (
            <article key={a.title} className={`diff__card diff__card--${i}`} data-reveal style={{ '--d': `${0.08 * (i + 1)}s` } as React.CSSProperties}>
              <span className="diff__num">{String(i + 2).padStart(2, '0')}</span>
              <Icon name={a.icon} />
              <h3 className="h4">{a.title}</h3>
              <p>{a.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
