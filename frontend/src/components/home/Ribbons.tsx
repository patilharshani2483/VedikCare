/**
 * Two crossing 3D ribbons (espresso and champagne) that scroll in opposite directions.
 * Every phrase is a verified product fact or a real ingredient — nothing invented.
 */
const A = ['24 g protein per sachet', '0 g added sugar', 'With a probiotic', 'Box of 28 sachets', 'FSSAI licensed', 'Made in Bharat'];
const B = ['Moringa', 'Monk fruit', 'Pumpkin seed', 'Pea protein', 'Fenugreek', 'Vijaysar', 'Mung bean'];

function Band({ items, cls }: { items: string[]; cls: string }) {
  const row = items.map((t) => (
    <span key={t} className="ribbons__item">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" /></svg>
      {t}
    </span>
  ));
  return (
    <div className={`ribbons__band ${cls}`}>
      {/* doubled for a seamless loop */}
      <div className="ribbons__track"><div className="ribbons__set">{row}</div><div className="ribbons__set" aria-hidden="true">{row}</div></div>
    </div>
  );
}

export function Ribbons() {
  return (
    <div className="ribbons" role="presentation">
      <Band items={B} cls="ribbons__band--back" />
      <Band items={A} cls="ribbons__band--front" />
      <p className="sr-only">24 g protein per sachet, 0 g added sugar, with a probiotic, box of 28 sachets, FSSAI licensed, made in Bharat.</p>
    </div>
  );
}
