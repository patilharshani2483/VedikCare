import { ButtonLink } from '../components/ui/Button';
import { Icon, Sprig } from '../components/ui/Icon';
import { PageHead } from '../components/ui/PageHead';
import { Picture } from '../components/ui/Picture';
import { SectionHead } from '../components/ui/SectionHead';
import { Makers } from '../components/home/Makers';
import '../components/home/home.css';
import { ingredients, neverAdded, type IconName } from '../content/site';
import { story } from '../content/story';
import { Seo, breadcrumbLd, organizationLd } from '../lib/seo';
import './pages.css';

export default function About() {
  return (
    <>
      <Seo
        title="About VedikCare — Not Just Protein. Nutrition with a Purpose."
        description="The story behind VedikCare: founder Sakshi Singla set out to look beyond protein alone, bringing thoughtfully selected ingredients together in one pre-measured sachet."
        path="/about"
        type="article"
        jsonLd={[organizationLd, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])]}
      />
      <PageHead
        crumb="Our story"
        eyebrow="About VedikCare"
        title="Not just protein."
        accent="Nutrition with a purpose."
        intro={story.intro}
        aside={
          <figure className="about-hero__fig">
            <Picture base="/assets/brand/og-image" ext="jpg" small={720} width={1200} height={630} sizes="(max-width: 900px) 100vw, 45vw" alt="The VedikCare chocolate box of 28 serves and a single-serve sachet" eager />
          </figure>
        }
      >
        <div className="page-head__ctas hero__in" style={{ '--i': 4 } as React.CSSProperties}>
          <ButtonLink to="#our-story" arrow>Read our story</ButtonLink>
          <ButtonLink to="/shop" variant="outline">Shop sachets</ButtonLink>
        </div>
      </PageHead>

      {/* --------------------------------------------------- the question */}
      <section className="section about-q" id="our-story" aria-labelledby="story-h">
        <div className="container container--narrow">
          <p className="label label--rule" data-reveal>The story behind VedikCare</p>
          <h2 id="story-h" className="sr-only">A vision that began with a question</h2>
          <p className="about-q__lead" data-reveal>{story.lead}</p>
          <blockquote className="about-q__quote" data-reveal>
            <p>“{story.question}”</p>
          </blockquote>
        </div>
      </section>

      {/* ------------------------------------------------------- chapters */}
      <section className="about-chapters" aria-label="Chapters">
        <div className="container">
          {story.chapters.map((c, i) => (
            <article key={c.title} className="chapter" data-reveal>
              <div className="chapter__side">
                <span className="chapter__num tabular">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="h2 chapter__title">{c.title}</h3>
              </div>
              <div className="chapter__body prose">
                <p className="chapter__lead">{c.paragraphs[0]}</p>
                {c.paragraphs.length > 1 && (
                  <details className="more">
                    <summary><span className="more__open">Read more</span><span className="more__close">Read less</span><span className="more__icon" aria-hidden="true" /></summary>
                    {c.paragraphs.slice(1).map((p, n) => (
                      <p key={n} className={p.length < 70 ? 'chapter__pull' : ''}>{p}</p>
                    ))}
                  </details>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- note */}
      <section className="section about-note theme-dark" aria-labelledby="note-title">
        <div className="container container--narrow">
          <p className="label" data-reveal>A note from {story.founder.name}</p>
          <h2 id="note-title" className="sr-only">A note from the founder</h2>
          <div className="about-note__body" data-reveal>
            {story.note.slice(0, 2).map((p, i) => <p key={i}>{p}</p>)}
            {story.note.length > 2 && (
              <details className="more more--dark">
                <summary><span className="more__open">Read the full note</span><span className="more__close">Read less</span><span className="more__icon" aria-hidden="true" /></summary>
                {story.note.slice(2).map((p, i) => <p key={i}>{p}</p>)}
              </details>
            )}
          </div>
          <div className="about-note__sig" data-reveal>
            <span className="story__mono" aria-hidden="true">{story.founder.initials}</span>
            <div><p className="about-note__name">{story.founder.name}</p><p className="small">{story.founder.role}</p></div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- beliefs */}
      <section className="section about-beliefs" aria-labelledby="beliefs-title">
        <div className="container">
          <SectionHead id="beliefs-title" eyebrow="From vision to sachet" title="Good nutrition" accent="shouldn’t be complicated." />
          <div className="beliefs">
            {story.beliefs.map((b, i) => (
              <article key={b.title} className="belief" data-reveal style={{ '--d': `${i * 0.1}s` } as React.CSSProperties}>
                <Icon name={b.icon as IconName} />
                <h3 className="h3">{b.title}</h3>
                <p className="muted">{b.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- recipe */}
      <section className="section about-recipe theme-cream" aria-labelledby="recipe-title">
        <div className="container recipe">
          <SectionHead id="recipe-title" eyebrow="The recipe" title="What goes in," accent="what stays out." />
          <div className="recipe__cols">
            <div className="recipe__in" data-reveal>
              <p className="label">In every sachet</p>
              <ul>{ingredients.map((x) => <li key={x.id}><Sprig /> {x.name}</li>)}</ul>
            </div>
            <div className="recipe__out" data-reveal style={{ '--d': '.1s' } as React.CSSProperties}>
              <p className="label">Never added</p>
              <ul>{neverAdded.map((x) => <li key={x}><Icon name="close" /> {x}</li>)}</ul>
              <p className="small">Contains milk. 100% vegetarian.</p>
            </div>
          </div>
          <dl className="recipe__nums">
            {story.numbers.map((n) => <div key={n.small} data-reveal><dt>{n.small}</dt><dd className="tabular">{n.big}</dd></div>)}
          </dl>
        </div>
      </section>

      <Makers />

      <section className="section--sm" aria-labelledby="about-cta">
        <div className="container">
          <div className="cta-band theme-dark" data-reveal>
            <div>
              <h2 id="about-cta" className="h2">Ready for your <em>first shake?</em></h2>
              <p className="lead">A box of 28 sachets — one perfect chocolate shake each.</p>
            </div>
            <div className="cta-band__btns">
              <ButtonLink to="/shop" variant="gold" size="lg" arrow>Shop sachets</ButtonLink>
              <ButtonLink to="/contact" variant="ghost-light" size="lg">Ask us anything</ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
