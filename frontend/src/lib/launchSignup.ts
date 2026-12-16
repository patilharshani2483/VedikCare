import { postJson } from './api';

/**
 * Launch-update sign-up. There is no newsletter service in the backend, so this uses the
 * existing contact endpoint: the request genuinely reaches the VedikCare team inbox with the
 * person's explicit consent. Swap the endpoint when a mailing-list service exists.
 */
export function sendLaunchSignup(name: string, email: string, website: string) {
  return postJson('/api/contact', {
    name: name.trim(),
    email: email.trim(),
    mobile: '',
    topic: 'Something else',
    orderNo: '',
    message: 'Launch updates: please email me when the new VedikCare flavours (coffee and vanilla) are available.',
    website,
  });
}

export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
