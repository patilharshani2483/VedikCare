// Usage: node qa/spill.mjs <base> <widths> → elements wider than the viewport or with clipped text.
import { chromium } from 'playwright-core';
const [base, widths = '360,390,768,1024,1280'] = process.argv.slice(2);
const routes = ['/', '/shop', '/about', '/ingredients', '/contact', '/faq', '/track', '/cart', '/checkout'];
const b = await chromium.launch({ channel: 'msedge' });
for (const w of widths.split(',').map(Number)) {
  const p = await b.newPage({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce' });
  for (const r of routes) {
    await p.goto(base + r, { waitUntil: 'networkidle' });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); });
    const issues = await p.evaluate(() => {
      const out = [];
      const vw = document.documentElement.clientWidth;
      const skip = (el) => el.closest('.sr-only, [aria-hidden="true"], .qs__grid, .rv__track, .marquee, .ft__marq, .philo, [inert], .drawer, .qv, .sheet, .search, .mega, .tabs');
      for (const el of document.querySelectorAll('body *')) {
        if (skip(el)) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
        const rc = el.getBoundingClientRect();
        if (!rc.width) continue;
        const name = el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
        if (rc.right > vw + 1 || rc.left < -1) {
          let clipped = false;
          for (let a = el.parentElement; a; a = a.parentElement) { const s = getComputedStyle(a); if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) { const ar = a.getBoundingClientRect(); if (ar.right <= vw + 1 && ar.left >= -1) { clipped = true; break; } } }
          if (!clipped && el.children.length === 0) out.push(`offscreen ${name} [${Math.round(rc.left)}..${Math.round(rc.right)}]`);
        }
        if (el.children.length === 0 && el.textContent.trim() && el.scrollWidth > el.clientWidth + 2 && /(hidden|clip)/.test(cs.overflowX) && cs.textOverflow !== 'ellipsis') out.push(`text clipped ${name} "${el.textContent.trim().slice(0, 30)}"`);
      }
      return [...new Set(out)].slice(0, 8);
    });
    if (issues.length) console.log(w, r, '\n   ' + issues.join('\n   '));
  }
  await p.close();
}
await b.close();
console.log('done');
