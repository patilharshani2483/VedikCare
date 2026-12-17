// Interaction QA against a running build. Never submits real orders or messages:
// any request to order-creating / message-sending endpoints is aborted and reported.
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4173';
const browser = await chromium.launch({ channel: 'msedge' });
const results = [];
const ok = (name, pass, info = '') => results.push(`${pass ? '✓' : '✗'} ${name}${info ? ' — ' + info : ''}`);
const blocked = [];
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await ctx.route(/\/api\/(orders\/create|orders\/verify|contact|order\/remind)/, (r) => { blocked.push(r.request().url()); r.abort(); });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !/status of 4\d\d/.test(m.text()) && page.errors.push(m.text()));
  return page;
}
const count = (p) => p.locator('.header__count').innerText();

// 1. Cart: add from product page, drawer, qty, remove
{
  const p = await newPage();
  await p.goto(base + '/shop', { waitUntil: 'networkidle' });
  await p.getByRole('button', { name: /^Add to cart/ }).first().click();
  await p.waitForTimeout(500);
  const drawer = p.locator('.drawer__panel');
  ok('add to cart opens drawer', await drawer.isVisible());
  ok('header count = 1', (await count(p)) === '1', await count(p));
  await drawer.getByRole('button', { name: /increase/i }).first().click();
  await p.waitForTimeout(200);
  ok('increase qty → 2', (await count(p)) === '2', await count(p));
  const stored = await p.evaluate(() => localStorage.getItem('vedikcare-cart'));
  ok('cart persisted in vedikcare-cart (v3, shared key)', /"version":3/.test(stored) && /vc-protein-chocolate-28x36g/.test(stored), stored?.slice(0, 120));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  ok('Escape closes drawer', !(await p.locator('.drawer').evaluate((e) => e.classList.contains('is-open'))));
  await p.goto(base + '/cart', { waitUntil: 'networkidle' });
  const cartText = await p.locator('main').innerText();
  ok('/cart shows 2 boxes total ₹4,478.40', /4,478\.40/.test(cartText));
  await p.getByRole('button', { name: /remove/i }).first().click();
  await p.waitForTimeout(400);
  ok('remove empties cart', /empty/i.test(await p.locator('main').innerText()));
  ok('no console errors (cart)', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

// 2. Deep link ?cart=3 + checkout validation, pincode, coupon
{
  const p = await newPage();
  await p.goto(base + '/checkout?cart=3', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  const t = await p.locator('main').innerText();
  ok('?cart=3 deep link → 3 boxes on checkout', /×\s*3|Qty\s*3|3 boxes/i.test(t) || (await p.evaluate(() => localStorage.getItem('vedikcare-cart'))).includes('"qty":3'));
  await p.getByRole('button', { name: /^Pay .* securely/ }).click();
  await p.waitForTimeout(300);
  const errs = await p.locator('[aria-invalid="true"]').count();
  ok('empty submit → client-side errors, nothing sent', errs >= 5 && blocked.length === 0, `${errs} invalid fields`);
  const pin = p.getByLabel('Pincode');
  await pin.fill('395007');
  await p.waitForTimeout(2500);
  const city = await p.getByLabel('City').inputValue();
  ok('pincode 395007 → city autofilled + quote', /surat/i.test(city), `city=${city}`);
  const t2 = await p.locator('main').innerText();
  ok('delivery estimate shown', /deliver|arriv/i.test(t2));
  await pin.fill('110001');
  await p.waitForTimeout(2500);
  const t3 = await p.locator('main').innerText();
  ok('pincode 110001 → not serviceable message', /gujarat/i.test(t3) && /can.t deliver|not deliver|only/i.test(t3));
  await p.getByRole('button', { name: /have a coupon/i }).click();
  const couponInput = p.getByLabel('Coupon code');
  if (await couponInput.count()) {
    await couponInput.fill('NOTAREALCODE123');
    await p.getByRole('button', { name: /^apply$/i }).click();
    await p.waitForTimeout(2500);
    const ct = await p.locator('.coupon .field__error').innerText().catch(() => '');
    ok('invalid coupon → server message shown', ct.length > 0 && !/applied/i.test(ct), ct.replace(/\s+/g, ' ').slice(0, 100));
  } else ok('coupon input found', false);
  ok('no console errors (checkout)', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

// 3. Search dialog, mega menu
{
  const p = await newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.keyboard.press('Control+k');
  await p.waitForTimeout(300);
  await p.keyboard.type('moringa');
  await p.waitForTimeout(300);
  const res = await p.getByRole('dialog', { name: 'Search VedikCare' }).innerText();
  ok('Ctrl+K search finds Moringa', /moringa/i.test(res));
  await p.keyboard.press('Escape');
  await p.getByRole('button', { name: /^Shop/ }).first().hover().catch(() => {});
  await p.locator('.header__nav').getByText('Shop', { exact: true }).hover();
  await p.waitForTimeout(500);
  ok('Shop mega menu opens on hover', await p.locator('#mega-shop').evaluate((e) => e.classList.contains('is-open')));
  ok('no console errors (search/menu)', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

// 4. Stage: auto-rotation, drag, hover pause, reduced motion
{
  const p = await newPage();
  await p.goto(base + '/shop', { waitUntil: 'networkidle' });
  const stage = p.locator('.pdp-display .stage').first();
  await stage.scrollIntoViewIfNeeded();
  await p.mouse.move(5, 5);
  const ang = () => stage.evaluate((e) => parseFloat(getComputedStyle(e.querySelector('[style*="--a"]') ?? e).getPropertyValue('--a')) || 0);
  const a1 = await ang(); await p.waitForTimeout(1000); const a2 = await ang();
  ok('platform auto-rotates (~16–22 deg/s)', Math.abs(a2 - a1) > 10 && Math.abs(a2 - a1) < 30, `${(a2 - a1).toFixed(1)}°/s`);
  const box = await stage.boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height * 0.75);
  await p.waitForTimeout(900);
  const h1 = await ang(); await p.waitForTimeout(600); const h2 = await ang();
  ok('hover pauses rotation', Math.abs(h2 - h1) < 1, `${(h2 - h1).toFixed(2)}°`);
  await p.mouse.down(); await p.mouse.move(box.x + box.width / 2 + 200, box.y + box.height * 0.75, { steps: 10 }); await p.mouse.up();
  await p.waitForTimeout(100);
  const d = await ang();
  ok('drag turns platform', Math.abs(d - h2) > 20, `${(d - h2).toFixed(1)}°`);
  await p.context().close();
  const r = await newPage({ reducedMotion: 'reduce' });
  await r.goto(base + '/shop', { waitUntil: 'networkidle' });
  const s2 = r.locator('.pdp-display .stage').first();
  await s2.scrollIntoViewIfNeeded(); await r.mouse.move(5, 5);
  const g = () => s2.evaluate((e) => parseFloat(getComputedStyle(e.querySelector('[style*="--a"]') ?? e).getPropertyValue('--a')) || 0);
  const r1 = await g(); await r.waitForTimeout(1000); const r2 = await g();
  ok('reduced motion: no auto-rotation', Math.abs(r2 - r1) < 0.5, `${(r2 - r1).toFixed(2)}°`);
  const revealHidden = await r.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity === '0').length);
  ok('reduced motion: no hidden reveal content', revealHidden === 0, `${revealHidden} hidden`);
  await r.context().close();
}

// 5. Mobile menu + mobile buy bar
{
  const p = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.getByRole('button', { name: 'Open menu' }).click();
  await p.waitForTimeout(500);
  const menu = p.getByRole('dialog', { name: 'Menu' });
  ok('mobile menu opens', await menu.isVisible());
  await menu.getByRole('link', { name: /^FAQ/ }).first().click();
  await p.waitForURL('**/faq');
  ok('mobile menu link navigates (client-side) to /faq', p.url().endsWith('/faq'));
  await p.goto(base + '/shop', { waitUntil: 'networkidle' });
  await p.evaluate(() => window.scrollTo(0, 3200)); await p.waitForTimeout(500);
  ok('mobile buy bar visible after scrolling past buy box', await p.locator('.buybar').evaluate((e) => e.classList.contains('is-on') && getComputedStyle(e).visibility !== 'hidden'));
  ok('no console errors (mobile)', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

// 6. Contact + Track validation (no messages sent)
{
  const p = await newPage();
  await p.goto(base + '/contact', { waitUntil: 'networkidle' });
  await p.locator('main form').first().getByRole('button', { name: /send/i }).click();
  await p.waitForTimeout(300);
  ok('contact empty submit → client errors, nothing sent', (await p.locator('[aria-invalid="true"]').count()) >= 2 && blocked.length === 0);
  await p.goto(base + '/track', { waitUntil: 'networkidle' });
  const f = p.locator('main form').first();
  const inputs = f.locator('input');
  await inputs.nth(0).fill('VC-000000');
  await inputs.nth(1).fill('nobody@example.com');
  await f.getByRole('button').first().click();
  await p.waitForTimeout(3000);
  const tt = await p.locator('main').innerText();
  ok('track unknown order → friendly not-found message', /couldn.t find|not find|no order|check/i.test(tt));
  await p.context().close();
}

// 7. Visual upgrade interactions
{
  const p = await newPage();
  await p.goto(base + '/shop', { waitUntil: 'networkidle' });
  // product card quick add
  await p.locator('.pc').first().scrollIntoViewIfNeeded();
  await p.getByRole('button', { name: /^Add .* to cart$/ }).first().click();
  await p.waitForTimeout(400);
  ok('product card quick-add → cart count 1 + drawer', (await count(p)) === '1' && await p.locator('.drawer').evaluate((e) => e.classList.contains('is-open')));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  // gallery arrows + hover zoom
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  const main = p.locator('.gallery__main');
  await main.hover();
  ok('gallery hover-zoom engages', await main.evaluate((e) => e.classList.contains('is-zoom')));
  await p.getByRole('button', { name: 'Next image' }).click();
  await p.waitForTimeout(200);
  ok('gallery next arrow → image 2', (await p.locator('.gallery__count').innerText()).startsWith('02'));
  await p.getByRole('button', { name: 'Previous image' }).click();
  await p.getByRole('button', { name: 'Previous image' }).click();
  ok('gallery previous wraps → image 4', (await p.locator('.gallery__count').innerText()).startsWith('04'));
  // magnetic CTA
  const cta = p.locator('.pdp__add');
  const bb = await cta.boundingBox();
  await p.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.5);
  await p.mouse.move(bb.x + bb.width * 0.8, bb.y + bb.height * 0.3, { steps: 4 });
  await p.waitForTimeout(100);
  ok('magnetic CTA follows pointer', (await cta.evaluate((e) => e.style.translate)) !== '');
  // page transition on client navigation
  await p.locator('.header__nav').getByRole('link', { name: 'FAQ' }).click();
  await p.waitForURL('**/faq');
  await p.waitForTimeout(500);
  ok('client navigation plays page entrance', await p.locator('main .page').evaluate((e) => e.classList.contains('page--enter')));
  ok('no console errors (visual)', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}
{
  const p = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await p.goto(base + '/shop', { waitUntil: 'networkidle' });
  const box = await p.locator('.gallery__main').boundingBox();
  const y = box.y + box.height / 2;
  await p.locator('.gallery__main').dispatchEvent('pointerdown', { pointerType: 'touch', clientX: box.x + box.width - 30, clientY: y });
  await p.locator('.gallery__main').dispatchEvent('pointerup', { pointerType: 'touch', clientX: box.x + 30, clientY: y });
  await p.waitForTimeout(200);
  ok('gallery swipe left → next image (touch)', (await p.locator('.gallery__count').innerText()).startsWith('02'));
  await p.goto(base + '/about', { waitUntil: 'networkidle' });
  const more = p.locator('details.more').first();
  await more.locator('summary').click();
  ok('About "Read more" expands the full chapter', await more.evaluate((e) => e.open && e.querySelectorAll('p').length > 0));
  await p.context().close();
}
{
  const p = await newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.locator('.rit__grid').scrollIntoViewIfNeeded();
  await p.waitForTimeout(1500);
  const bad = await p.evaluate(() => [...document.querySelectorAll('.rit__grid img')].filter((i) => !i.complete || !i.naturalWidth || Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight) > 0.03).length);
  ok('rituals: every photo loaded at its native aspect ratio', bad === 0, String(bad));
  const count = () => p.evaluate(() => JSON.parse(localStorage.getItem('vedikcare-cart') || '{"state":{"items":[]}}').state.items.reduce((n, i) => n + i.qty, 0));
  await p.evaluate(() => localStorage.removeItem('vedikcare-cart'));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.locator('.qs__card--featured').scrollIntoViewIfNeeded();
  await p.locator('.qs__card--featured .qty__btn').nth(1).click();
  await p.locator('.qs__card--featured .qs__add').click();
  await p.waitForTimeout(900);
  ok('quick shop: qty 2 + Add to cart puts 2 boxes in the cart', (await count()) === 2, String(await count()));
  ok('quick shop: cart drawer opens after adding', await p.locator('.drawer.is-open').count() === 1);
  ok('header count updates instantly', (await p.locator('.header__cart').getAttribute('aria-label')).includes('2 items'));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  await p.locator('.qs__card').nth(1).locator('.qs__qv').click();
  await p.waitForTimeout(700);
  ok('quick view opens for coffee (coming soon, no add button)', (await p.locator('.qv.is-open #qv-title').innerText()).startsWith('Coffee') && await p.locator('.qv.is-open .qv__add').count() === 0);
  await p.locator('.qv__flavour', { hasText: 'Chocolate' }).click();
  await p.waitForTimeout(300);
  await p.locator('.qv .qty__btn').nth(1).click();
  await p.locator('.qv__add').click();
  await p.waitForTimeout(1000);
  ok('quick view: switch to chocolate, qty 2, add → cart 4', (await count()) === 4, String(await count()));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  await p.evaluate(() => document.getElementById('how-to-use').scrollIntoView({ behavior: 'instant' }));
  await p.waitForTimeout(1000);
  ok('sticky quick-buy bar appears after the shop row', await p.locator('.qbar.is-on').count() === 1);
  await p.locator('.qbar__add').click();
  await p.waitForTimeout(1000);
  ok('sticky bar Add → cart 5', (await count()) === 5, String(await count()));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  ok('film: no visible player controls', await p.locator('.film__bar, .film__play, #how-to-use input[type=range]').count() === 0);
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await p.waitForTimeout(400);
  await p.locator('.hero__add').click();
  await p.waitForTimeout(1000);
  ok('hero Add to cart → cart 6', (await count()) === 6, String(await count()));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('.nutri__big').scrollIntoView({ behavior: 'instant', block: 'center' }));
  await p.waitForTimeout(2000);
  const nums = await p.locator('.nutri__big dd .tabular').allInnerTexts();
  ok('nutrition counters settle on verified values', nums.join(',') === '24,138,0,1', nums.join(','));
  await p.context().close();
  const r = await newPage({ reducedMotion: 'reduce' });
  await r.goto(base + '/', { waitUntil: 'networkidle' });
  ok('reduced motion: product cards not tilted', (await r.locator('.qs__card').first().evaluate((e) => getComputedStyle(e).transform)) === 'none');
  ok('reduced motion: hero numbers shown as-is', (await r.locator('.hero__stats dd .tabular').first().innerText()) === '24');
  await r.context().close();
}

await browser.close();
console.log(results.join('\n'));
console.log('blocked side-effect requests:', blocked.length ? blocked : 'none');
