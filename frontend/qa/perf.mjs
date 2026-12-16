// Usage: node qa/perf.mjs <url> — LCP, CLS, FCP and transfer sizes (CPU 4x slowdown, mobile viewport).
import { chromium } from 'playwright-core';
const url = process.argv[2];
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const cdp = await page.context().newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.addInitScript(() => {
  window.__v = { lcp: 0, cls: 0 };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__v.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
});
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const r = await page.evaluate(() => {
  const res = performance.getEntriesByType('resource');
  const kb = (f) => Math.round(res.filter(f).reduce((s, e) => s + (e.transferSize || e.encodedBodySize || 0), 0) / 1024);
  const nav = performance.getEntriesByType('navigation')[0];
  return { fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0), lcp: Math.round(window.__v.lcp), cls: +window.__v.cls.toFixed(3),
    htmlKB: Math.round(nav.transferSize / 1024), jsKB: kb((e) => e.name.endsWith('.js')), cssKB: kb((e) => e.name.endsWith('.css')), imgKB: kb((e) => /\.(avif|webp|png|jpg|svg)/.test(e.name)), fontKB: kb((e) => /woff2?/.test(e.name)) };
});
console.log(url, JSON.stringify(r));
await browser.close();
