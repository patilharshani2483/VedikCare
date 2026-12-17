// Usage: node qa/el.mjs <url> <selector> <out.png> [width] [height] [waitMs] [reduce]
// Scrolls the element into view (top aligned), waits, captures the viewport; reports state.
import { chromium } from 'playwright-core';
const [url, sel, out, w = '1440', h = '900', wait = '2500', reduce = '0'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, reducedMotion: reduce === '1' ? 'reduce' : 'no-preference' });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('requestfailed', (r) => errors.push('FAILED ' + r.url()));
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(([s, off]) => { const el = document.querySelector(s); window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - off, behavior: "instant" }); }, [sel, +(process.env.OFF ?? 80)]);
await page.waitForTimeout(+wait);
await page.screenshot({ path: out });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
console.log(JSON.stringify({ sel, overflow, errors }));
await browser.close();
