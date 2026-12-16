import { nutrition, product } from '../../content/site';
import { NutritionTable } from '../product/NutritionTable';
import { SectionHead } from '../ui/SectionHead';

export function NutritionSection({ id = 'nutrition' }: { id?: string }) {
  return (
    <section className="section nutri" id={id} aria-labelledby={`${id}-title`}>
      <div className="container nutri__grid">
        <div className="nutri__left">
          <SectionHead id={`${id}-title`} eyebrow="Nutrition per 36 g sachet" title="Complete nutrition" accent="in every serve." intro="Every nutrient is on the pack and on this site. No added sugar, no artificial sweeteners, no fillers." />
          <dl className="nutri__big">
            {nutrition.highlights.map((h, i) => (
              <div key={h.label} data-reveal style={{ '--d': `${i * 0.08}s` } as React.CSSProperties}>
                <dt>{h.label}</dt>
                <dd><span className="tabular">{h.value}</span><small>{h.unit}</small></dd>
              </div>
            ))}
          </dl>
          <div className="nutri__serving" data-reveal>
            <p><strong>{product.sachetsPerBox}</strong> sachets per box</p>
            <p><strong>{product.sachetGrams} g</strong> per sachet</p>
            <p><strong>{product.netGrams.toLocaleString('en-IN')} g</strong> net weight</p>
          </div>
        </div>
        <div className="nutri__right" data-reveal>
          <NutritionTable />
        </div>
      </div>
    </section>
  );
}
