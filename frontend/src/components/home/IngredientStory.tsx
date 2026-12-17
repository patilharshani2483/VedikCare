import { useState } from 'react';
import { ingredients } from '../../content/site';
import { ButtonLink } from '../ui/Button';
import { Icon, Sprig } from '../ui/Icon';
import { SectionHead } from '../ui/SectionHead';

/**
 * Editorial ingredient explorer: a large plated portrait of the selected ingredient beside
 * an expandable index of everything in the sachet. Copy is the brand's own label language.
 */
export function IngredientStory({ headingLevel = 'h2' }: { headingLevel?: 'h2' | 'h3' }) {
  const [active, setActive] = useState(0);
  const ing = ingredients[active];

  return (
    <section className="section ingr theme-cream" id="ingredients" aria-labelledby="ingr-title">
      <div className="container">
        <SectionHead
          as={headingLevel}
          id="ingr-title"
          eyebrow="What’s inside"
          title="Proteins, herbs"
          accent="& probiotics."
          intro="Plant & dairy proteins, Indian botanicals, a probiotic. Sweetened with monk fruit."
        />

        <div className="ingr__layout">
          <div className="ingr__plate" aria-live="polite">
            <div className="ingr__disc" aria-hidden="true">
              <svg viewBox="0 0 400 400" className="ingr__mandala">
                {Array.from({ length: 12 }, (_, i) => (
                  <path key={i} d="M200 40 C226 90 226 130 200 170 C174 130 174 90 200 40Z" fill="none" stroke="currentColor" strokeWidth="1" transform={`rotate(${i * 30} 200 200)`} />
                ))}
                <circle cx="200" cy="200" r="188" fill="none" stroke="currentColor" strokeWidth="1" />
                <circle cx="200" cy="200" r="178" fill="none" stroke="currentColor" strokeWidth=".6" strokeDasharray="2 5" />
              </svg>
            </div>
            <div className="ingr__photo" key={ing.id}>
              {ing.image ? (
                <img src={ing.image} alt={ing.name} width={180} height={180} loading="lazy" />
              ) : (
                <div className="ingr__probiotic" role="img" aria-label="Probiotic">
                  <span className="tabular">1B</span>
                  <small>CFU</small>
                </div>
              )}
            </div>
            <div className="ingr__caption" key={`c-${ing.id}`}>
              <p className="label">{ing.group}</p>
              <p className="ingr__name">{ing.name}</p>
              <p className="ingr__ctext">{ing.text}</p>
            </div>
          </div>

          <div className="ingr__index">
            <ol className="ingr__list">
              {ingredients.map((x, i) => {
                const on = i === active;
                return (
                  <li key={x.id} className={on ? 'is-active' : ''}>
                    <button
                      type="button"
                      className="ingr__row"
                      aria-expanded={on}
                      aria-controls={`ingr-d-${x.id}`}
                      onClick={() => setActive(i)}
                      onMouseEnter={() => window.matchMedia('(hover: hover)').matches && setActive(i)}
                    >
                      <span className="ingr__n tabular">{String(i + 1).padStart(2, '0')}</span>
                      <span className="ingr__rname">{x.name}</span>
                      <span className="ingr__group">{x.group}</span>
                      <Icon name="plus" />
                    </button>
                    <div id={`ingr-d-${x.id}`} className="ingr__detail" inert={!on}>
                      <div>
                        <p>{x.text}</p>
                        <p className="ingr__in"><Sprig /> In every VedikCare Protein Powder sachet</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="ingr__foot">
              <p className="ingr__never"><strong>Never added:</strong> added sugar · artificial sweeteners · fillers</p>
              <ButtonLink to="/ingredients" variant="outline" arrow>All ingredients &amp; nutrition</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
