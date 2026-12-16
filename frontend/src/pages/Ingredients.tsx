import { Link } from 'react-router';
import { NutritionSection } from '../components/home/NutritionSection';
import '../components/home/home.css';
import { ButtonLink } from '../components/ui/Button';
import { Icon, Sprig } from '../components/ui/Icon';
import { PageHead } from '../components/ui/PageHead';
import { SectionHead } from '../components/ui/SectionHead';
import { allergen, ingredients, neverAdded, type IngredientGroup } from '../content/site';
import { Seo, breadcrumbLd } from '../lib/seo';
import './pages.css';

const groups: { id: IngredientGroup; title: string; intro: string }[] = [
  { id: 'Protein', title: 'Multi-source protein blend', intro: 'Plant and dairy proteins together — 24 g in every sachet.' },
  { id: 'Botanical', title: 'Herbal goodness', intro: 'Ingredients valued in Indian wellness routines, alongside modern protein.' },
  { id: 'Sweetener', title: 'Naturally sweetened', intro: 'No added sugar and no artificial sweeteners.' },
  { id: 'Probiotic', title: 'Probiotic support', intro: '1 billion CFU per serving.' },
];

export default function Ingredients() {
  return (
    <>
      <Seo
        title="Ingredients & Nutrition — VedikCare Protein Powder"
        description="Everything inside a VedikCare sachet: pea, mung bean and whey proteins, moringa, pumpkin seed, fenugreek, vijaysar, monk fruit and Bacillus coagulans — with the full nutrition table."
        path="/ingredients"
        jsonLd={[breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Ingredients', path: '/ingredients' }])]}
      />
      <PageHead
        crumb="Ingredients"
        eyebrow="What’s inside"
        title="Proteins, herbs"
        accent="& probiotics."
        intro="A blend of plant and dairy proteins, traditional Indian botanicals and a probiotic — sweetened naturally with monk fruit. Here is every ingredient, and every number on the pack."
        aside={
          <div className="ing-orbit" aria-hidden="true">
            {ingredients.filter((i) => i.image).map((i, n) => (
              <img key={i.id} src={i.image!} alt="" width={180} height={180} style={{ '--n': n } as React.CSSProperties} />
            ))}
            <span className="ing-orbit__core"><span>9</span><small>ingredients</small></span>
          </div>
        }
      />

      <section className="section ing-groups" aria-label="Ingredients by group">
        <div className="container">
          {groups.map((g) => (
            <div key={g.id} className="ing-group">
              <div className="ing-group__head" data-reveal>
                <p className="label">{g.id}</p>
                <h2 className="h2">{g.title}</h2>
                <p className="muted">{g.intro}</p>
              </div>
              <div className="ing-group__items">
                {ingredients.filter((i) => i.group === g.id).map((i, n) => (
                  <article key={i.id} id={i.id} className="ing-card" data-reveal style={{ '--d': `${n * 0.08}s` } as React.CSSProperties}>
                    <div className="ing-card__img">
                      {i.image ? <img src={i.image} alt={i.name} width={180} height={180} loading="lazy" /> : <span className="ing-card__cfu"><span>1B</span><small>CFU</small></span>}
                    </div>
                    <h3 className="h3">{i.name}</h3>
                    <p className="muted">{i.text}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}

          <div className="ing-never" data-reveal>
            <div>
              <p className="label">Never added</p>
              <ul>{neverAdded.map((x) => <li key={x}><Icon name="close" /> {x}</li>)}</ul>
            </div>
            <p className="muted"><Sprig /> {allergen} 100% vegetarian.</p>
          </div>
        </div>
      </section>

      <NutritionSection id="nutrition" />

      <section className="section--sm">
        <div className="container">
          <div className="cta-band theme-dark" data-reveal>
            <div>
              <SectionHead title="All of it," accent="in one sachet." />
              <p className="lead">36 g, pre-measured. Pour into 200 ml water or milk, shake, enjoy.</p>
            </div>
            <div className="cta-band__btns">
              <ButtonLink to="/shop" variant="gold" size="lg" arrow>Shop sachets</ButtonLink>
              <Link to="/#how-to-use" className="link link--light">How to use <Icon name="arrow" className="icon--arrow" /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
