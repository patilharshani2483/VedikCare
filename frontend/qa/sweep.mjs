// Usage: node qa/sweep.mjs <baseUrl> [widths=1440,1024,768,390] [routes=comma list]
// Full-page screenshots per route/width; reports console errors, hydration errors and horizontal overflow.
import { chromium } from 'playwright-core';
const [base = 'http://localhost:4173', w = '1440,1024,768,390', r] = process.argv.slice(2);
const routes = r ? r.split(',').map((x) => '/' + x.replace(/^[\/]+/, '')) : ['/', '/shop', '/about', '/ingredients', '/faq', '/contact', '/track', '/cart', '/checkout', '/shipping-policy', '/refund-policy', '/privacy-policy', '/terms', '/payment-failed', '/order/invalid-token', '/nope', '/home'];
const browser = await chromium.launch({ channel: 'msedge' });
const report = [];
for (const width of w.split(',').map(Number)) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 } });
  for (const route of routes) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => (m.type() === 'error' || /hydrat/i.test(m.text())) && errors.push(m.text().slice(0, 300)));
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
    await page.goto(base + route, { waitUntil: 'networkidle' });
    // scroll through so reveal-on-scroll content is shown
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 80)); }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(500);
    const info = await page.evaluate(() => ({
      path: location.pathname, title: document.title, unrevealed: document.querySelectorAll('[data-reveal]:not(.is-in), [data-stagger]:not(.is-in)').length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      wide: [...document.querySelectorAll('body *')].filter((e) => { const b = e.getBoundingClientRect(); return b.right > window.innerWidth + 1 && b.width > 0 && getComputedStyle(e).position !== 'fixed'; }).slice(0, 8).map((e) => e.tagName + '.' + [...e.classList].join('.') + '@' + Math.round(e.getBoundingClientRect().right)),
    }));
    const name = (route === '/' ? 'home' : route.slice(1).replace(/[\/?=]/g, '_')) + `-${width}.png`;
    await page.screenshot({ path: `qa/shots/${name}`, fullPage: true });
    report.push({ route, width, ...info, errors });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
for (const x of report) {
  const bad = x.errors.length || x.overflow > 0;
  console.log(`${bad ? '✗' : '✓'} ${String(x.width).padEnd(5)} ${x.route.padEnd(20)} → ${x.path.padEnd(18)} ${x.title.slice(0, 40)}${x.unrevealed ? `  UNREVEALED ${x.unrevealed}` : ""}${x.overflow > 0 ? `  OVERFLOW ${x.overflow}px ${x.wide.join(' ')}` : ''}${x.errors.length ? '\n     ' + x.errors.join('\n     ') : ''}`);
}
