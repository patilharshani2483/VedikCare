// Scrolls the whole page smoothly and reports frame-time stats (desktop and mobile size).
import { chromium } from 'playwright-core';
const url = process.argv[2];
const b = await chromium.launch({ channel: 'msedge' });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(url, { waitUntil: 'networkidle' });
  const r = await p.evaluate(async () => {
    const times = [];
    let last = performance.now();
    let run = true;
    const slow = [];
    const loop = (t) => { const d = t - last; times.push(d); if (d > 33.4) { const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('main .page > *'); slow.push(el ? el.className.split(' ').slice(-1)[0] : '?'); } last = t; if (run) requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    const max = document.documentElement.scrollHeight - innerHeight;
    for (let y = 0; y <= max; y += 40) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => requestAnimationFrame(r)); }
    run = false;
    times.sort((a, b) => a - b);
    const q = (f) => times[Math.floor(times.length * f)].toFixed(1);
    const where = {}; slow.forEach((s) => (where[s] = (where[s] || 0) + 1));
    return { where, frames: times.length, median: q(0.5), p95: q(0.95), over33ms: times.filter((t) => t > 33.4).length };
  });
  console.log(`${w}px`, JSON.stringify(r));
  await p.close();
}
await b.close();
