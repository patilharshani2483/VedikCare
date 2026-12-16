import { faqs } from '../../content/site';
import { Accordion } from '../ui/Accordion';
import { ButtonLink } from '../ui/Button';
import { SectionHead } from '../ui/SectionHead';

export function FaqSection({ limit = 8, id = 'faq' }: { limit?: number; id?: string }) {
  return (
    <section className="section faqs" id={id} aria-labelledby={`${id}-title`}>
      <div className="container faqs__grid">
        <div className="faqs__side">
          <SectionHead id={`${id}-title`} eyebrow="FAQs" title="Questions," accent="answered." />
          <p className="muted" data-reveal>Can’t find what you’re looking for? We reply to every message by email.</p>
          <div className="faqs__ctas" data-reveal>
            <ButtonLink to="/faq" variant="outline" arrow>All FAQs</ButtonLink>
            <ButtonLink to="/contact" variant="outline">Contact us</ButtonLink>
          </div>
        </div>
        <div data-reveal>
          <Accordion items={faqs.slice(0, limit).map((f, i) => ({ title: f.q, content: <p>{f.a}</p>, meta: String(i + 1).padStart(2, '0') }))} defaultOpen={0} />
        </div>
      </div>
    </section>
  );
}
