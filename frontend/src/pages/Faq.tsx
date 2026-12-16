import { Accordion } from '../components/ui/Accordion';
import { ButtonLink } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { PageHead } from '../components/ui/PageHead';
import { contact, faqs, policies } from '../content/site';
import { Seo, breadcrumbLd, faqLd } from '../lib/seo';
import { Link } from 'react-router';
import './pages.css';

export default function Faq() {
  const groups = ['Product', 'Ordering'] as const;
  return (
    <>
      <Seo
        title="FAQs — VedikCare Protein Powder"
        description="Answers about VedikCare Protein Powder: sachets per box, how to make the shake, sugar, vegetarian, delivery within Gujarat, cash on delivery, invoices and order tracking."
        path="/faq"
        jsonLd={[faqLd(faqs), breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'FAQs', path: '/faq' }])]}
      />
      <PageHead crumb="FAQs" eyebrow="Help centre" title="Questions," accent="answered." intro="Everything about the sachets, delivery and your order. Can’t find it here? Write to us and we’ll reply by email." />
      <section className="section faq-page">
        <div className="container faq-page__grid">
          <nav className="faq-page__nav" aria-label="FAQ topics">
            <p className="label">Topics</p>
            <ul>
              {groups.map((g) => <li key={g}><a href={`#faq-${g.toLowerCase()}`}>{g === 'Product' ? 'The product' : 'Ordering & delivery'}</a></li>)}
            </ul>
            <div className="faq-page__help">
              <p className="h4">Still need help?</p>
              <p className="muted small">We reply to every message by email.</p>
              <ButtonLink to="/contact" size="sm" arrow>Contact us</ButtonLink>
              <a className="link" href={`mailto:${contact.email}`}><Icon name="mail" /> {contact.email}</a>
            </div>
          </nav>
          <div className="faq-page__lists">
            {groups.map((g) => (
              <section key={g} id={`faq-${g.toLowerCase()}`} aria-labelledby={`faq-h-${g}`} className="faq-page__group">
                <h2 id={`faq-h-${g}`} className="h2">{g === 'Product' ? 'The product' : 'Ordering & delivery'}</h2>
                <Accordion items={faqs.filter((f) => f.group === g).map((f) => ({ title: f.q, content: <p>{f.a}</p> }))} defaultOpen={0} />
              </section>
            ))}
            <p className="muted small faq-page__policies">
              Read the full <Link to={policies.shipping}>shipping policy</Link>, <Link to={policies.refund}>refund &amp; cancellation policy</Link>, <Link to={policies.privacy}>privacy notice</Link> and <Link to={policies.terms}>terms of service</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
