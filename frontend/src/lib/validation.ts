import { z } from 'zod';

/** Rules mirror the live checkout and contact schemas so errors appear before the server rejects. */

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
] as const;

export const DELIVERY_STATE = 'Gujarat';
export const ONLY_GUJARAT = 'For now we deliver only within Gujarat.';

export const MOBILE_RE = /^[6-9]\d{9}$/;
export const PIN_RE = /^[1-9]\d{5}$/;

/** Strips spaces, +91 and a leading 0 from a mobile number. */
export const normalizeMobile = (v: string) => v.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');

const text = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, `Please enter your ${label}.`)
    .max(max, `${label[0].toUpperCase() + label.slice(1)} is too long (max ${max} characters).`);

export const checkoutSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  mobile: z.string().transform(normalizeMobile).pipe(z.string().regex(MOBILE_RE, 'Enter a 10-digit Indian mobile number starting with 6–9.')),
  name: text(2, 80, 'full name'),
  line1: text(3, 120, 'flat / house no. and building'),
  line2: text(3, 120, 'area, street or sector'),
  landmark: z.string().trim().max(80, 'Landmark is too long (max 80 characters).').optional().default(''),
  pincode: z.string().trim().regex(PIN_RE, 'Enter a valid 6-digit pincode.'),
  city: text(2, 60, 'city'),
  state: z.enum(INDIAN_STATES, { errorMap: () => ({ message: 'Please select your state.' }) }),
});

export type CheckoutForm = {
  email: string; mobile: string; name: string; line1: string; line2: string;
  landmark: string; pincode: string; city: string; state: string;
};

export const CHECKOUT_FIELDS: (keyof CheckoutForm)[] = ['email', 'mobile', 'name', 'line1', 'line2', 'landmark', 'pincode', 'city', 'state'];

export function validateCheckout(form: CheckoutForm): Partial<Record<keyof CheckoutForm, string>> {
  const res = checkoutSchema.safeParse(form);
  const errors: Partial<Record<keyof CheckoutForm, string>> = res.success ? {} : firstIssues(res.error);
  if (form.state && form.state !== DELIVERY_STATE && !errors.state) errors.state = ONLY_GUJARAT;
  return errors;
}

export const CONTACT_TOPICS = [
  'Order or delivery',
  'Product question',
  'Bulk or business order',
  'My personal data',
  'Something else',
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80, 'Name is too long (max 80 characters).'),
  email: z.string().trim().toLowerCase().max(120, 'Email is too long.').email('Please enter a valid email address.'),
  mobile: z.string().trim().max(20).transform(normalizeMobile).refine((v) => v === '' || MOBILE_RE.test(v), 'Enter a 10-digit mobile number, or leave it empty.'),
  topic: z.enum(CONTACT_TOPICS, { errorMap: () => ({ message: 'Please choose a topic.' }) }),
  orderNo: z.string().trim().max(20, 'Order number is too long.'),
  message: z.string().trim().min(10, 'Please write a little more (at least 10 characters).').max(2000, 'Message is too long (max 2000 characters).'),
});

export function firstIssues(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !out[key]) out[key] = issue.message;
  }
  return out;
}
