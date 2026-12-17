import { useState } from 'react';
import { Link } from 'react-router';
import { allergen, caution, company, contact, ingredients, policies } from '../../content/site';
import { story } from '../../content/story';
import { ApiError } from '../../lib/api';
import { sendLaunchSignup, validEmail } from '../../lib/launchSignup';
import { Icon } from '../ui/Icon';
import { Logo } from './Logo';

const NAV = [
  {
    title: 'Shop',
    links: [
      { label: 'Chocolate protein', to: '/shop' },
      { label: 'Coffee & vanilla — soon', to: '/shop#flavours' },
      { label: 'Compare flavours', to: '/#compare' },
      { label: 'Your bag', to: '/cart' },
    ],
  },
  {
    title: 'Discover',
    links: [
      { label: 'Our story', to: '/about' },
      { label: 'Ingredients', to: '/ingredients' },
      { label: 'Nutrition', to: '/ingredients#nutrition' },
      { label: 'How to use', to: '/#how-to-use' },
    ],
  },
  {
    title: 'Care',
    links: [
      { label: 'Track your order', to: '/track' },
      { label: 'FAQs', to: '/faq' },
      { label: 'Contact us', to: '/contact' },
    ],
  },
];

const LEGAL = [
  { label: 'Privacy Policy', to: policies.privacy },
  { label: 'Terms & Conditions', to: policies.terms },
  { label: 'Return & Refund Policy', to: policies.refund },
  { label: 'Shipping Policy', to: policies.shipping },
];

/** Verified payment options (Razorpay checkout; cash on delivery at ₹100 extra). */
const PAY = ['UPI', 'Cards', 'Netbanking', 'Wallets', 'Cash on delivery'];

const BADGE = 'SHOP SACHETS • EK SACHET • POORA SWAAD • ';
const LEAF = 'M50 4C22 26 10 58 26 92c4 8 10 4 12-2C50 62 60 34 50 4z';

function FooterSignup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError('Please enter your name.');
    if (!validEmail(email)) return setError('Please enter a valid email address.');
    setState('sending');
    setError(null);
    try {
      await sendLaunchSignup(name, email, website);
      setState('sent');
    } catch (err) {
      setState('idle');
      setError(err instanceof ApiError || err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  if (state === 'sent') {
    return <p className="ft__sent" role="status">Thank you, {name.trim().split(' ')[0]} — we’ll write when coffee &amp; vanilla land.</p>;
  }
  return (
    <form className="ft__form" onSubmit={submit} noValidate aria-label="Launch updates">
      <label className="sr-only" htmlFor="ft-name">Your name</label>
      <input id="ft-name" className="ft__input" placeholder="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      <label className="sr-only" htmlFor="ft-email">Email</label>
      <input id="ft-email" className="ft__input" type="email" inputMode="email" placeholder="Email address" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
      <button type="submit" className="ft__send" disabled={state === 'sending'} aria-label="Notify me">
        {state === 'sending' ? '…' : <Icon name="arrow" />}
      </button>
      {error && <p className="ft__err" role="alert">{error}</p>}
    </form>
  );
}

/**
 * Editorial espresso footer: a closing brand statement with a spinning shop badge, the
 * founder's question, launch sign-up, a large-type navigation, care details, verified payment
 * options, the companies behind the product, and a sunrise "ingredient horizon" (the real
 * ingredient photos drifting past a rising sachet) in place of a generic wordmark.
 * No social icons: the brand has no verified social profiles yet.
 */
export function Footer() {
  return (
    <footer className="ft theme-dark curve-top">
      <div className="ft__bg" aria-hidden="true">
        <span className="ft__blob ft__blob--1" />
        <span className="ft__blob ft__blob--2" />
        {['a', 'b', 'c'].map((k) => (
          <svg key={k} className={`ft__leaf ft__leaf--${k}`} viewBox="0 0 100 100"><path d={LEAF} /><path d="M50 8C44 40 38 66 30 90" fill="none" /></svg>
        ))}
      </div>

      <div className="container">
        <div className="ft__statement">
          <p className="ft__motto" lang="hi-Latn" data-reveal>
            <span>Ek sachet.</span> <em>Poora swaad.</em>
          </p>
          <Link to="/shop" className="ft__badge" aria-label="Shop sachets">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <defs><path id="ft-badge" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" /></defs>
              <text><textPath href="#ft-badge">{BADGE}</textPath></text>
            </svg>
            <span className="ft__badge-core"><Icon name="arrow" /></span>
          </Link>
        </div>

        <figure className="ft__story" data-reveal>
          <span className="ft__story-mark" aria-hidden="true">“</span>
          <blockquote>{story.question}</blockquote>
          <figcaption>
            <span className="ft__story-av" aria-hidden="true">{story.founder.initials}</span>
            <span><strong>{story.founder.name}</strong> {story.founder.role}</span>
            <Link to="/about" className="ft__story-link">Read our story <Icon name="arrow" /></Link>
          </figcaption>
        </figure>

        <div className="ft__main">
          <div className="ft__brand">
            <Logo tone="light" />
            <p className="ft__lede">Protein, Indian botanicals and a probiotic — in one pre-measured sachet.</p>
            <div className="ft__news">
              <p className="ft__k">Coffee &amp; vanilla are coming</p>
              <FooterSignup />
              <p className="ft__fine">Used only to tell you about the launch. <Link to={policies.privacy}>Privacy notice</Link>.</p>
            </div>
          </div>

          <nav className="ft__nav" aria-label="Footer">
            {NAV.map((g) => (
              <div key={g.title} className="ft__group">
                <h2 className="ft__k">{g.title}</h2>
                <ul>
                  {g.links.map((l) => (
                    <li key={l.label}><Link to={l.to} className="ft__link"><span>{l.label}</span></Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="ft__care">
            <h2 className="ft__k">Write to us</h2>
            <a className="ft__mail" href={`mailto:${contact.email}`}>{contact.email}</a>
            <a className="ft__mail ft__mail--alt" href={`mailto:${contact.emailAlt}`}>{contact.emailAlt}</a>
            <p className="ft__city"><Icon name="pin" /> {contact.city}</p>
            <h2 className="ft__k ft__k--pay">Pay securely with Razorpay</h2>
            <ul className="ft__pay" aria-label="Payment options">
              {PAY.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        </div>

        <div className="ft__company">
          {[company.marketedBy, company.manufacturedBy].map((c) => (
            <div key={c.name}>
              <p className="ft__k">{c.title}</p>
              <p className="ft__cname">{c.name}</p>
              <p>{c.address}</p>
              <p>FSSAI Lic. No. <span className="tabular">{c.fssai}</span></p>
            </div>
          ))}
          <div>
            <p className="ft__k">Good to know</p>
            <p>{allergen}</p>
            <p>{caution}</p>
          </div>
        </div>

        <div className="ft__base">
          <p>© {new Date().getFullYear()} Vedik Nutra (OPC) Pvt. Ltd.</p>
          <ul className="ft__legal">
            {LEGAL.map((l) => <li key={l.label}><Link to={l.to} className="ft__link"><span>{l.label}</span></Link></li>)}
          </ul>
          <a href="#top" className="ft__top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>

      <div className="ft__horizon" aria-hidden="true">
        <div className="ft__marq">
          <div className="ft__marq-track">
            {[0, 1].map((k) => ingredients.filter((i) => i.image).map((i) => (
              <span key={`${k}-${i.id}`} className="ft__marq-item"><img src={i.image!} alt="" width={180} height={180} loading="lazy" />{i.name}</span>
            )))}
          </div>
        </div>
        <div className="ft__sun">
          <span className="ft__sun-ring" />
          <span className="ft__sun-disc" />
          <img className="ft__sun-sachet" src="/assets/product/sachet-front-420.webp" alt="" width={420} height={615} loading="lazy" />
        </div>
      </div>
    </footer>
  );
}
