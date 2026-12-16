import { company } from '../../content/site';
import { story } from '../../content/story';
import { Icon } from '../ui/Icon';
import { SectionHead } from '../ui/SectionHead';

const marks = [
  { icon: 'shield' as const, title: 'FSSAI licensed', text: 'Both the marketer and the manufacturer hold FSSAI licences.' },
  { icon: 'leaf' as const, title: '100% vegetarian', text: 'Contains milk. May contain traces of soy & nuts.' },
  { icon: 'flag' as const, title: 'Made in Bharat', text: 'Marketed from Surat, manufactured in Navsari, Gujarat.' },
  { icon: 'lock' as const, title: 'Secure payments', text: 'Razorpay — UPI, cards, netbanking and wallets.' },
];

/**
 * Verified trust: who makes the product, with licence numbers. (The existing site has no
 * customer reviews yet, so this page shows none rather than inventing any.)
 */
export function Makers() {
  return (
    <section className="section makers" aria-labelledby="makers-title">
      <div className="container makers__grid">
        <div>
          <SectionHead id="makers-title" eyebrow="Made in Bharat" title="Who makes" accent="VedikCare." intro={story.makersIntro} />
          <ul className="makers__marks">
            {marks.map((m, i) => (
              <li key={m.title} data-reveal style={{ '--d': `${i * 0.06}s` } as React.CSSProperties}>
                <Icon name={m.icon} />
                <div><p className="makers__mt">{m.title}</p><p className="muted small">{m.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="makers__cards">
          {[company.marketedBy, company.manufacturedBy].map((c, i) => (
            <article key={c.name} className="makers__card" data-reveal style={{ '--d': `${0.1 + i * 0.1}s` } as React.CSSProperties}>
              <p className="label">{c.title}</p>
              <h3 className="h3">{c.name}</h3>
              <p className="muted">{c.address}</p>
              <p className="makers__lic"><span>FSSAI Lic. No.</span> <strong className="tabular">{c.fssai}</strong></p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
