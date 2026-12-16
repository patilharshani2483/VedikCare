import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../components/ui/Button';
import { SelectField, TextArea, TextField } from '../components/ui/Field';
import { Icon } from '../components/ui/Icon';
import { PageHead } from '../components/ui/PageHead';
import { company, contact, policies } from '../content/site';
import { ApiError, postJson } from '../lib/api';
import { Seo, breadcrumbLd, organizationLd } from '../lib/seo';
import { CONTACT_TOPICS, contactSchema, firstIssues } from '../lib/validation';
import './pages.css';

const EMPTY = { name: '', email: '', mobile: '', topic: '', orderNo: '', message: '' };
type Form = typeof EMPTY;
const ORDER: (keyof Form)[] = ['name', 'email', 'mobile', 'topic', 'orderNo', 'message'];

export default function Contact() {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [failure, setFailure] = useState<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...form, [k]: e.target.value };
    setForm(next);
    if (errors[k]) {
      const r = contactSchema.safeParse(next);
      setErrors((x) => ({ ...x, [k]: r.success ? undefined : firstIssues(r.error)[k] }));
    }
  };

  const focusFirst = (errs: Partial<Record<keyof Form, string>>) => {
    const k = ORDER.find((f) => errs[f]);
    if (k) formRef.current?.querySelector<HTMLElement>(`[name="${k}"]`)?.focus();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = contactSchema.safeParse(form);
    if (!r.success) {
      const errs = firstIssues(r.error);
      setErrors(errs);
      focusFirst(errs);
      return;
    }
    setStatus('sending');
    setFailure(null);
    try {
      await postJson('/api/contact', { ...form, website: honeypot.current?.value ?? '' });
      setStatus('sent');
    } catch (err) {
      setStatus('idle');
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields);
        focusFirst(err.fields as Partial<Record<keyof Form, string>>);
      }
      setFailure(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <>
      <Seo
        title="Contact VedikCare — We’re here to help"
        description="Questions about your order, the product or a bulk purchase? Write to VedikCare and we’ll get back to you. Vedik Nutra (OPC) Pvt. Ltd., Surat, Gujarat."
        path="/contact"
        jsonLd={[organizationLd, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])]}
      />
      <PageHead crumb="Contact" eyebrow="Contact us" title="We’re here" accent="to help." intro="Questions about an order, the product or buying in bulk? Send us a message and we’ll reply by email." />

      <section className="section contact">
        <div className="container contact__grid">
          <aside className="contact__side">
            <ul className="contact__channels">
              <li data-reveal>
                <Icon name="mail" />
                <div><p className="label">Email us</p><a href={`mailto:${contact.email}`}>{contact.email}</a><a href={`mailto:${contact.emailAlt}`} className="small">{contact.emailAlt}</a></div>
              </li>
              <li data-reveal>
                <Icon name="user" />
                <div><p className="label">Your contact</p><p>{contact.person.name}</p><p className="small muted">{contact.person.role}</p></div>
              </li>
              <li data-reveal>
                <Icon name="pin" />
                <div><p className="label">Registered office</p><p className="small">{company.marketedBy.address}</p></div>
              </li>
            </ul>
            <Link to="/track" className="contact__track" data-reveal>
              <Icon name="truck" />
              <span><strong>Where’s my order?</strong><span className="small">Find your order with its number and your email or mobile.</span></span>
              <Icon name="arrow" className="icon--arrow" />
            </Link>
            <div className="contact__help" data-reveal>
              <p className="label">Quick help</p>
              <ul>
                <li><Link to="/track">Track your order</Link></li>
                <li><Link to="/faq">Product FAQs</Link></li>
                <li><Link to={policies.shipping}>Shipping policy</Link></li>
                <li><Link to={policies.refund}>Refund &amp; cancellation</Link></li>
              </ul>
            </div>
          </aside>

          <div className="contact__card" data-reveal>
            {status === 'sent' ? (
              <div className="contact__done" role="status">
                <span className="contact__tick" aria-hidden="true"><Icon name="check" /></span>
                <h2 className="h2">Message sent — <em>thank you!</em></h2>
                <p className="muted">We’ve received your message and will reply to your email soon.</p>
                <Button variant="outline" onClick={() => { setForm(EMPTY); setStatus('idle'); }}>Send another message</Button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={submit} noValidate className="contact__form">
                <div>
                  <h2 className="h3">Send us a message</h2>
                  <p className="muted small">We reply by email. Fields marked * are required.</p>
                </div>
                <div className="form-2">
                  <TextField label="Your name *" name="name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
                  <TextField label="Email *" name="email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} error={errors.email} />
                </div>
                <div className="form-2">
                  <TextField label="Mobile" optional name="mobile" type="tel" autoComplete="tel-national" inputMode="tel" value={form.mobile} onChange={set('mobile')} error={errors.mobile} />
                  <SelectField label="Topic *" name="topic" value={form.topic} onChange={set('topic')} error={errors.topic}>
                    <option value="" disabled>Choose a topic</option>
                    {CONTACT_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </SelectField>
                </div>
                <TextField label="Order number (if it’s about an order)" name="orderNo" placeholder="e.g. VC-000321" value={form.orderNo} onChange={set('orderNo')} error={errors.orderNo} />
                <TextArea label="Message *" name="message" placeholder="How can we help?" value={form.message} onChange={set('message')} error={errors.message} maxLength={2000} />
                <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
                {failure && <p className="notice notice--error" role="alert">{failure}</p>}
                <Button type="submit" size="lg" disabled={status === 'sending'} arrow={status !== 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</Button>
                <p className="xs muted">We use your details only to reply to you. See our <Link to={policies.privacy}>privacy notice</Link>.</p>
              </form>
            )}
          </div>
        </div>

        <div className="container contact__companies">
          {[company.marketedBy, company.manufacturedBy].map((c) => (
            <div key={c.name} className="contact__co" data-reveal>
              <p className="label">{c.title}</p>
              <p className="h4">{c.name}</p>
              <p className="muted small">{c.address}</p>
              <p className="small">FSSAI Lic. No. <strong className="tabular">{c.fssai}</strong></p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
