// Usage: node qa/shot.mjs <url> <out.png> [width] [height] [fullPage] [waitMs]
import { chromium } from 'playwright-core';
const [url, out, w = '1440', h = '900', full = '0', wait = '800'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(+wait);
await page.screenshot({ path: out, fullPage: full === '1' });
console.log(JSON.stringify({ url, errors }));
await browser.close();
