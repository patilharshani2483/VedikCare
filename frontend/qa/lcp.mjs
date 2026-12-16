import { chromium } from 'playwright-core';
const url = process.argv[2];
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const cdp = await p.context().newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.addInitScript(() => {
  window.__l = []; window.__s = [];
  const d = (n) => n ? n.tagName + '.' + String(n.className?.baseVal ?? n.className ?? '').trim().split(/\s+/).join('.') : '?';
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push(`${Math.round(e.startTime)} ${d(e.element)} ${e.size}`))).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && window.__s.push(`${Math.round(e.startTime)} ${e.value.toFixed(3)} ` + e.sources.map((s) => d(s.node) + ` ${Math.round(s.previousRect.y)}→${Math.round(s.currentRect.y)}`).join(' | ')))).observe({ type: 'layout-shift', buffered: true });
});
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(() => ({ lcp: window.__l, shifts: window.__s })), null, 1));
await b.close();
