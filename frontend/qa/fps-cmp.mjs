// Idle frame times with the showcase stage centred, for one or more base URLs.
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'msedge' });
for (const base of process.argv.slice(2)) {
  for (let run = 0; run < 2; run++) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto(base + '/', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.querySelector('.showcase__stage').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.mouse.move(5, 5);
    await p.waitForTimeout(1200);
    const r = await p.evaluate(async () => { const t = []; let last = performance.now(); await new Promise((res) => { const end = last + 2500; const loop = (n) => { t.push(n - last); last = n; n < end ? requestAnimationFrame(loop) : res(); }; requestAnimationFrame(loop); }); t.sort((a, b) => a - b); return `median ${t[t.length >> 1].toFixed(1)}ms, slow ${t.filter((x) => x > 33.4).length}/${t.length}`; });
    console.log(base, r);
    await p.close();
  }
}
await b.close();
