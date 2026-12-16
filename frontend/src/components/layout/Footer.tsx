import { Link } from 'react-router';
import { allergen, brand, caution, company, contact, policies, trust } from '../../content/site';
import { Icon, Sprig } from '../ui/Icon';
import { Logo } from './Logo';

const cols = [
  {
    title: 'Shop',
    links: [
      { label: 'Protein Powder — Chocolate', to: '/shop' },
      { label: 'Coming soon: Coffee & Vanilla', to: '/shop#flavours' },
      { label: 'Compare flavours', to: '/#compare' },
      { label: 'Your bag', to: '/cart' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { label: 'Our story', to: '/about' },
      { label: 'Ingredients', to: '/ingredients' },
      { label: 'Nutrition facts', to: '/ingredients#nutrition' },
      { label: 'How to use', to: '/#how-to-use' },
      { label: 'FAQs', to: '/faq' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track your order', to: '/track' },
      { label: 'Contact us', to: '/contact' },
      { label: 'Shipping policy', to: policies.shipping },
      { label: 'Refund & cancellation', to: policies.refund },
      { label: 'Privacy notice', to: policies.privacy },
      { label: 'Terms of service', to: policies.terms },
    ],
  },
];

export function Footer() {
  return (
    <footer className="footer theme-dark curve-top">
      <div className="container">
        <div className="footer__hero">
          <p className="footer__motto" lang="hi-Latn">
            Ek sachet. <em>Poora swaad.</em>
          </p>
          <Link to="/shop" className="btn btn--gold btn--lg"><span>Shop sachets</span><Icon name="arrow" className="icon--arrow" /></Link>
        </div>

        <div className="footer__grid">
          <div className="footer__brand">
            <Logo tone="light" />
            <p className="footer__tagline">{brand.tagline}.</p>
            <p className="footer__desc">
              Protein brought together with carefully selected ingredients — Indian botanicals and a probiotic — in one pre-measured sachet.
            </p>
            <ul className="footer__contact">
              <li><Icon name="mail" /> <a href={`mailto:${contact.email}`}>{contact.email}</a></li>
              <li><Icon name="mail" /> <a href={`mailto:${contact.emailAlt}`}>{contact.emailAlt}</a></li>
              <li><Icon name="pin" /> {contact.city}</li>
            </ul>
          </div>

          {cols.map((c) => (
            <nav key={c.title} className="footer__col" aria-label={c.title}>
              <h2 className="label">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.label}><Link to={l.to}>{l.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer__company">
          {[company.marketedBy, company.manufacturedBy].map((c) => (
            <div key={c.name}>
              <p className="label">{c.title}</p>
              <p className="footer__cname">{c.name}</p>
              <p>{c.address}</p>
              <p>FSSAI Lic. No. {c.fssai}</p>
            </div>
          ))}
          <div>
            <p className="label">Good to know</p>
            <p>{allergen}</p>
            <p>{caution}</p>
          </div>
        </div>

        <ul className="footer__trust" aria-label="Assurances">
          {trust.map((t) => <li key={t}><Sprig /> {t}</li>)}
        </ul>

        <div className="footer__base">
          <p>© {new Date().getFullYear()} Vedik Nutra (OPC) Pvt. Ltd. All rights reserved.</p>
          <a href="#top" className="footer__top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
