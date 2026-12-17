// Usage: node qa/fitall.mjs <url> <w>x<h> ...  → every home section's height vs the viewport
import { chromium } from 'playwright-core';
const [url, ...sizes] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'msedge' });
for (const sz of sizes) {
  const [w, h] = sz.split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  const rows = await p.evaluate(() => [...document.querySelectorAll('.home3d > section, .home3d > div')].map((s) => [s.className.split(' ').filter((c) => c !== 'section' && !c.startsWith('theme'))[0], Math.round(s.getBoundingClientRect().height)]));
  console.log(`${sz}: ` + rows.map(([c, hh]) => `${c}=${hh}${hh > h ? '!' : ''}`).join(' '));
  await p.close();
}
await b.close();
