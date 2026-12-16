// Usage: node qa/sections.mjs <url> <prefix> [width] [height]
// Scrolls to each top-level section in <main> and captures the viewport.
import { chromium } from 'playwright-core';
const [url, prefix, w = '1440', h = '900'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(url, { waitUntil: 'networkidle' });
const n = await page.evaluate(() => document.querySelectorAll('main > .page > *').length);
for (let i = 0; i < n; i++) {
  const top = await page.evaluate((i) => { const el = document.querySelectorAll('main > .page > *')[i]; const y = el.getBoundingClientRect().top + scrollY; return { y, cls: el.className, h: el.offsetHeight }; }, i);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top.y);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${prefix}-${String(i).padStart(2, '0')}.png` });
  console.log(i, String(top.cls).slice(0, 40), top.h);
}
console.log('errors', errors);
await browser.close();
