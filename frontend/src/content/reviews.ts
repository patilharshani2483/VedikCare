/**
 * Customer reviews shown on the home page.
 *
 * ONLY add genuine reviews from real customers, with their permission. Never write or edit one.
 * Set `verified: true` only for a review matched to a real order (the site has no automatic
 * verification yet), so the "Verified purchase" label is never shown without proof.
 *
 * While this list is empty the live site shows the review form instead. During development
 * (`npm run dev`) clearly labelled SAMPLE cards from ./reviews.sample.ts preview the layout;
 * they are stripped from production builds.
 */
export interface Review {
  name: string;      // as the customer wishes to be shown, e.g. "Priya S."
  city?: string;     // e.g. "Surat"
  rating: 1 | 2 | 3 | 4 | 5;
  title?: string;    // the customer's own headline
  text: string;
  product?: string;  // e.g. "Chocolate · box of 28"
  date?: string;     // e.g. "Dec 2026"
  verified?: boolean;
  sample?: boolean;  // set only in reviews.sample.ts
}

export const reviews: Review[] = [];
