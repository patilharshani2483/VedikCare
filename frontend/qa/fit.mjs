// Usage: node qa/fit.mjs <url> <w> <h> <selectors...>  → section height vs viewport
import { chromium } from 'playwright-core';
const [url, w, h, ...sels] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
for (const s of sels) console.log(s, await p.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().height), s), 'vs', h);
await b.close();
