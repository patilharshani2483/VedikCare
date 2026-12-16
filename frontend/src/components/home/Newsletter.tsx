import { useState } from 'react';
import { Link } from 'react-router';
import { ApiError, postJson } from '../../lib/api';
import { policies } from '../../content/site';
import { Button } from '../ui/Button';
import { TextField } from '../ui/Field';
import { Picture } from '../ui/Picture';

/**
 * Launch-update sign-up.
 *
 * The existing site's footer form showed a success message without sending anything — there
 * is no newsletter service in the backend. Rather than fake it, this form uses the existing
 * contact endpoint (/api/contact), so the request genuinely reaches the VedikCare team inbox
 * with the person's explicit consent. Swap the endpoint when a mailing-list service exists.
 */
export function Newsletter() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [website, setWebsite] = useState(''); // honeypot, as in the contact form

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Please enter a valid email address.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setState('sending');
    setError(null);
    try {
      await postJson('/api/contact', {
        name: name.trim(),
        email: email.trim(),
        mobile: '',
        topic: 'Something else',
        orderNo: '',
        message: 'Launch updates: please email me when the new VedikCare flavours (coffee and vanilla) are available.',
        website,
      });
      setState('sent');
    } catch (err) {
      setState('idle');
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <section className="section news" id="newsletter" aria-labelledby="news-title">
      <div className="news__art" aria-hidden="true">
        <span className="blob news__blob news__blob--1" />
        <span className="blob news__blob news__blob--2" />
        <div className="news__photo news__photo--l" data-parallax="0.1">
          <div className="float float--slow"><Picture base="/assets/product/coffee-box-and-sachet-720" width={720} height={480} alt="" /></div>
        </div>
        <div className="news__photo news__photo--r" data-parallax="-0.08">
          <div className="float"><Picture base="/assets/product/vanilla-box-and-sachet-720" width={720} height={480} alt="" /></div>
        </div>
      </div>
      <div className="container container--narrow news__inner glass" data-reveal>
        <p className="label">New flavours</p>
        <h2 id="news-title" className="h2">Coffee &amp; vanilla <em>are coming.</em></h2>
        <p className="lead">One email, the day they land.</p>
        {state === 'sent' ? (
          <p className="notice notice--ok news__done" role="status">Thank you, {name.trim().split(' ')[0]} — we’ll email you when the new flavours arrive.</p>
        ) : (
          <form className="news__form" onSubmit={submit} noValidate>
            <TextField label="Your name" name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
            <TextField label="Email" name="email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
            <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
            <Button type="submit" size="lg" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Notify me'}</Button>
          </form>
        )}
        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <p className="news__fine">We’ll only use your email to tell you about the launch. See our <Link to={policies.privacy}>privacy notice</Link>.</p>
      </div>
    </section>
  );
}
