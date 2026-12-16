/** Session storage keys shared with the existing site so drafts survive the switch-over. */
export const KEYS = {
  pincode: 'vc-pincode',
  coupon: 'vc-coupon',
  checkoutDraft: 'vc-checkout-draft',
  bannerDismissed: 'vc-banner-dismissed',
} as const;

export const session = {
  get(key: string): string | null {
    try { return sessionStorage.getItem(key); } catch { return null; }
  },
  set(key: string, value: string) {
    try { sessionStorage.setItem(key, value); } catch { /* storage unavailable */ }
  },
  remove(key: string) {
    try { sessionStorage.removeItem(key); } catch { /* storage unavailable */ }
  },
};
