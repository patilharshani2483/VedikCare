// Usage: node qa/msec.mjs <url> <outDir> <w> <h> → element screenshot of every home section (animations settled)
import { chromium } from 'playwright-core';
const [url, out, w = 390, h = 844] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
await p.goto(url, { waitUntil: 'load' });
await p.waitForTimeout(1500);
// scroll through so reveals fire
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); }
await p.waitForTimeout(800);
const secs = await p.evaluate(() => [...document.querySelectorAll('.home3d > *, .ft')].map((e, i) => { e.dataset.q = i; return [i, (e.className.baseVal ?? e.className).split(' ').filter((c) => c !== 'section')[0], Math.round(e.getBoundingClientRect().height)]; }));
for (const [i, c, hh] of secs) {
  if (hh < 20) continue;
  const el = p.locator(`[data-q="${i}"]`);
  await el.scrollIntoViewIfNeeded();
  await p.waitForTimeout(500);
  await el.screenshot({ path: `${out}/m${String(i).padStart(2, '0')}_${c}.jpg`, type: 'jpeg', quality: 55, animations: 'disabled' });
  console.log(i, c, hh);
}
await b.close();
