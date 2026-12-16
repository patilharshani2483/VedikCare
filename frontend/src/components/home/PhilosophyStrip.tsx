import { marquee } from '../../content/site';
import { Sprig } from '../ui/Icon';

export function PhilosophyStrip() {
  const row = [...marquee, ...marquee];
  return (
    <section className="philo theme-dark" aria-labelledby="philo-title">
      <div className="container philo__head">
        <h2 id="philo-title" className="philo__quote" data-reveal>
          Not just protein. <em>Nutrition with a purpose.</em>
        </h2>
        <p className="philo__by" data-reveal style={{ '--d': '.1s' } as React.CSSProperties}>
          Proteins, Indian botanicals and a probiotic — brought together in one pre-measured sachet, because everyone deserves to understand what goes into their nutrition.
        </p>
      </div>
      <div className="philo__marquee" aria-hidden="true">
        <div className="philo__track">
          {row.map((m, i) => (
            <span key={i} className="philo__item">{m}<Sprig className="philo__sep" /></span>
          ))}
        </div>
      </div>
      <ul className="sr-only">{marquee.map((m) => <li key={m}>{m}</li>)}</ul>
    </section>
  );
}
