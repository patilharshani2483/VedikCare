/**
 * Customer reviews shown on the home page.
 *
 * ONLY add genuine reviews from real customers, with their permission. Never write or edit one.
 * While this list is empty, the section invites customers to send a review instead
 * (it reaches the team inbox through the contact endpoint), so nothing fake is ever shown.
 */
export interface Review {
  name: string;   // as the customer wishes to be shown, e.g. "Priya S."
  city?: string;  // e.g. "Surat"
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  date?: string;  // e.g. "Dec 2026"
}

export const reviews: Review[] = [];
