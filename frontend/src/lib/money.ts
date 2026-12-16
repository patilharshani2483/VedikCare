const inr = new Intl.NumberFormat('en-IN');

/** Formats paise as rupees. `whole` drops the paise (used for round figures like ₹100). */
export function formatINR(paise: number, whole = false): string {
  if (whole) return `₹${inr.format(Math.round(paise / 100))}`;
  const rupees = Math.trunc(paise / 100);
  return `₹${inr.format(rupees)}.${String(Math.abs(paise % 100)).padStart(2, '0')}`;
}
