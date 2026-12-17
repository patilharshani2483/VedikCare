// import { useState } from 'react';
// import { sampleReviews } from '../../content/reviews.sample';
// import { Link } from 'react-router';
// import { policies } from '../../content/site';
// import { reviews, type Review } from '../../content/reviews';
// import { ApiError, postJson } from '../../lib/api';
// import { validEmail } from '../../lib/launchSignup';
// import { Button } from '../ui/Button';
// import { Icon } from '../ui/Icon';

// /** Real reviews; in `npm run dev` only, labelled samples preview the layout while none exist. */
// const list: Review[] = reviews.length ? reviews : import.meta.env.DEV ? sampleReviews : [];
// const isSample = list.length > 0 && list.every((r) => r.sample);

// const Stars = ({ n, size = 18 }: { n: number; size?: number }) => (
//   <span className="rv__stars" aria-label={`${n} out of 5 stars`}>
//     {[1, 2, 3, 4, 5].map((i) => (
//       <svg key={i} viewBox="0 0 24 24" width={size} height={size} className={i <= n ? 'is-on' : ''} aria-hidden="true">
//         <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
//       </svg>
//     ))}
//   </span>
// );

// function Card({ r }: { r: Review }) {
//   return (
//     <figure className={`rv__card${r.sample ? ' is-sample' : ''}`}>
//       <div className="rv__card-top">
//         <Stars n={r.rating} />
//         {r.sample ? <span className="rv__tag rv__tag--sample">Sample</span> : r.verified ? <span className="rv__tag"><Icon name="check" /> Verified purchase</span> : null}
//       </div>
//       {r.title && <p className="rv__card-title">{r.title}</p>}
//       <blockquote>“{r.text}”</blockquote>
//       <figcaption>
//         <span className="rv__avatar" aria-hidden="true">{r.name.replace(/^Sample reviewer /, '').charAt(0)}</span>
//         <span><strong>{r.name}</strong><small>{[r.product, r.city, r.date].filter(Boolean).join(' · ')}</small></span>
//       </figcaption>
//     </figure>
//   );
// }

// /** Two counter-drifting rows of reviews (pause on hover; static under reduced motion), plus a write-a-review panel. */
// function Wall() {
//   const [writing, setWriting] = useState(false);
//   const half = Math.ceil(list.length / 2);
//   const rows = list.length > 3 ? [list.slice(0, half), list.slice(half)] : [list];
//   const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
//   return (
//     <>
//       <div className="container rv__top">
//         <div className="rv__head" data-reveal>
//           <p className="label label--rule">Customer reviews</p>
//           <h2 id="rv-title" className="h2">In their <em>own words.</em></h2>
//           <p className="rv__intro">Honest notes from people who make VedikCare part of their day. We publish reviews only with the customer’s permission.</p>
//         </div>
//         <div className="rv__score" data-reveal style={{ '--d': '.1s' } as React.CSSProperties}>
//           <span className="rv__score-n tabular">{avg.toFixed(1)}</span>
//           <Stars n={Math.round(avg)} size={22} />
//           <span className="rv__score-c">{isSample ? 'Sample data' : `from ${list.length} ${list.length === 1 ? 'review' : 'reviews'}`}</span>
//           <button type="button" className="btn btn--terra rv__write" onClick={() => setWriting((w) => !w)} aria-expanded={writing} aria-controls="rv-write">
//             <span>{writing ? 'Close' : 'Write a review'}</span>
//           </button>
//         </div>
//       </div>
//       {isSample && (
//         <div className="container"><p className="rv__dev" role="note"><strong>Development preview:</strong> these are sample reviews to show the layout. They are not real customers and are not included in the live site build.</p></div>
//       )}
//       <div id="rv-write" className={`container rv__writer${writing ? ' is-open' : ''}`} inert={!writing}>
//         <div><div className="rv__formcard glass"><ReviewForm /></div></div>
//       </div>
//       <div className="rv__wall">
//         {rows.map((row, i) => (
//           <div key={i} className={`rv__row${i ? ' rv__row--rev' : ''}`}>
//             <div className="rv__track">
//               {[...row, ...row].map((r, j) => <Card key={j} r={r} />)}
//             </div>
//           </div>
//         ))}
//       </div>
//     </>
//   );
// }

// /** The review form: rating, name, email, title, review. Sent to the team inbox via the contact endpoint. */
// function ReviewForm() {
//   const [rating, setRating] = useState(0);
//   const [hover, setHover] = useState(0);
//   const [name, setName] = useState('');
//   const [email, setEmail] = useState('');
//   const [title, setTitle] = useState('');
//   const [text, setText] = useState('');
//   const [website, setWebsite] = useState('');
//   const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
//   const [error, setError] = useState<string | null>(null);

//   const submit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!rating) return setError('Please choose a star rating.');
//     if (name.trim().length < 2) return setError('Please enter your name.');
//     if (!validEmail(email)) return setError('Please enter a valid email address.');
//     if (text.trim().length < 10) return setError('Please write a little more (at least 10 characters).');
//     setState('sending');
//     setError(null);
//     try {
//       await postJson('/api/contact', {
//         name: name.trim(), email: email.trim(), mobile: '', topic: 'Product question', orderNo: '',
//         message: `Product review — ${rating}/5 stars.${title.trim() ? `\nTitle: ${title.trim()}` : ''}\n\n${text.trim()}\n\n(Submitted from the website review form; may be published with first name and city only after the customer confirms.)`,
//         website,
//       });
//       setState('sent');
//     } catch (err) {
//       setState('idle');
//       setError(err instanceof ApiError || err instanceof Error ? err.message : 'Something went wrong. Please try again.');
//     }
//   };

//   const shown = hover || rating;
//   return (
//     <>
//         {state === 'sent' ? (
//           <div className="rv__thanks" role="status">
//             <Stars n={rating} size={28} />
//             <p className="h3">Thank you, {name.trim().split(' ')[0]}.</p>
//             <p>Your review has reached the VedikCare team. We’ll ask before publishing it.</p>
//           </div>
//         ) : (
//           <form onSubmit={submit} noValidate>
//             <fieldset className="rv__rate" onMouseLeave={() => setHover(0)}>
//               <legend>Your rating</legend>
//               {[1, 2, 3, 4, 5].map((i) => (
//                 <label key={i} className={`rv__star${i <= shown ? ' is-on' : ''}`} onMouseEnter={() => setHover(i)} style={{ '--i': i } as React.CSSProperties}>
//                   <input type="radio" name="rating" value={i} checked={rating === i} onChange={() => setRating(i)} className="sr-only" />
//                   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" /></svg>
//                   <span className="sr-only">{i} {i === 1 ? 'star' : 'stars'}</span>
//                 </label>
//               ))}
//               <span className="rv__word" aria-hidden="true">{['', 'Not for me', 'It’s okay', 'Good', 'Really good', 'Loved it'][shown]}</span>
//             </fieldset>
//             <div className="rv__fields">
//               <label className="rv__f"><span>Name</span><input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
//               <label className="rv__f"><span>Email <small>(not shown)</small></span><input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
//               <label className="rv__f rv__f--full"><span>Title <small>(optional)</small></span><input maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sum it up in a few words" /></label>
//               <label className="rv__f rv__f--full"><span>Your review</span><textarea rows={3} maxLength={1500} value={text} onChange={(e) => setText(e.target.value)} placeholder="How was the taste, the mix, your routine?" /></label>
//             </div>
//             <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
//             {error && <p className="notice notice--error" role="alert">{error}</p>}
//             <div className="rv__submit">
//               <Button type="submit" size="lg" disabled={state === 'sending'} arrow>{state === 'sending' ? 'Sending…' : 'Send review'}</Button>
//               <p className="rv__fine">See our <Link to={policies.privacy}>privacy notice</Link>.</p>
//             </div>
//           </form>
//         )}
//     </>
//   );
// }

// /** Until real reviews exist (live site): an inviting, interactive review form. */
// function Invite() {
//   return (
//     <div className="container rv__invite">
//       <div className="rv__pitch" data-reveal>
//         <p className="label label--rule">Customer reviews</p>
//         <h2 id="rv-title" className="h2">Tried your first shake? <em>Tell us.</em></h2>
//         <p className="lead">We only show reviews from real customers, so this wall starts with you.</p>
//         <div className="rv__ghosts" aria-hidden="true">
//           {[0, 1, 2].map((i) => (
//             <span key={i} className="rv__ghost" style={{ '--i': i } as React.CSSProperties}>
//               <Stars n={5} size={14} />
//               <i /><i /><i />
//             </span>
//           ))}
//         </div>
//       </div>
//       <div className="rv__formcard glass" data-reveal style={{ '--d': '.1s' } as React.CSSProperties}>
//         <ReviewForm />
//       </div>
//     </div>
//   );
// }

// export function Reviews() {
//   return (
//     <section className="section rv theme-cream" id="reviews" aria-labelledby="rv-title">
//       <span className="rv__glow" aria-hidden="true" />
//       {list.length ? <Wall /> : <Invite />}
//     </section>
//   );
// }



/**
 * Customer Reviews section removed from VedikCare.
 * This component intentionally renders nothing.
 */
export function Reviews() {
  return null;
}
