// Generates AVIF siblings and responsive widths for the brand's real photography.
// Source files are the original production assets in public/assets; outputs sit next to them.
// Run once after adding or replacing an image: `npm run images`.
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve('public/assets');

/** [source, widths to emit] — a width of `null` keeps the original size. */
const jobs = [
  ['product/sachet-front.webp', [null, 420]],
  ['product/sachet-torn-body.webp', [null]],
  ['product/coffee-box-and-sachet-1200.webp', [null]],
  ['product/coffee-box-and-sachet-720.webp', [null]],
  ['product/vanilla-box-and-sachet-1200.webp', [null]],
  ['product/vanilla-box-and-sachet-720.webp', [null]],
  ['brand/og-image.jpg', [null, 720]],
  ['hero/glass-shake.webp', [null]],
  ['hero/glass-milk.webp', [null]],
];

for (const [rel, widths] of jobs) {
  const src = path.join(root, rel);
  const { dir, name } = path.parse(src);
  for (const w of widths) {
    const base = w ? `${name.replace(/-\d+$/, '')}-${w}` : name;
    const pipeline = () => (w ? sharp(src).resize({ width: w }) : sharp(src));
    const avif = path.join(dir, `${base}.avif`);
    const webp = path.join(dir, `${base}.webp`);
    if (!existsSync(avif)) await pipeline().avif({ quality: 55, effort: 6 }).toFile(avif);
    if (w && !existsSync(webp)) await pipeline().webp({ quality: 80 }).toFile(webp);
    console.log('✓', path.relative(root, avif));
  }
}
