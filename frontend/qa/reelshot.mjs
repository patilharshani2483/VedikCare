// Captures the pinned reel at several scroll progress points.
import { chromium } from 'playwright-core';
const [url, out, w = '1440', h = '900'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto(url, { waitUntil: 'networkidle' });
const { top, height } = await p.evaluate(() => { const r = document.querySelector('.reel').getBoundingClientRect(); return { top: r.top + scrollY, height: r.height }; });
for (const f of [0.35, 0.7, 1]) {
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + (height - +h) * f);
  await p.waitForTimeout(700);
  await p.screenshot({ path: `${out}-${Math.round(f * 100)}.png` });
}
console.log('reel height', height);
await b.close();
