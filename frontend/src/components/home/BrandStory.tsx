import { story } from '../../content/story';
import { ButtonLink } from '../ui/Button';
import { Picture } from '../ui/Picture';

export function BrandStory() {
  return (
    <section className="story" aria-labelledby="story-title">
      <div className="story__media" data-reveal="fade">
        <div className="story__parallax" data-parallax="0.14">
          <Picture base="/assets/product/vanilla-box-and-sachet-1200" small={720} width={1200} height={800} sizes="100vw" alt="" />
        </div>
        <div className="story__shade" />
        <div className="container story__over">
          <p className="label">The story behind VedikCare</p>
          <blockquote>
            <p id="story-title" className="story__q">“{story.question}”</p>
          </blockquote>
        </div>
      </div>
      <div className="container story__body">
        <div className="story__sig" data-reveal>
          <span className="story__mono" aria-hidden="true">{story.founder.initials}</span>
          <div>
            <p className="story__name">{story.founder.name}</p>
            <p className="muted small">{story.founder.role}</p>
          </div>
        </div>
        <div className="story__text" data-reveal style={{ '--d': '.1s' } as React.CSSProperties}>
          <p className="story__lead">{story.lead}</p>
          <div className="story__ctas">
            <ButtonLink to="/about" arrow>Discover our story</ButtonLink>
            <span className="story__made">Marketed from Surat · Made in Navsari, Gujarat</span>
          </div>
        </div>
      </div>
    </section>
  );
}
