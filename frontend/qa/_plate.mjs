import { chromium } from 'playwright-core';
const out = process.argv[2];
const b = await chromium.launch({ channel: 'msedge' });
for (const [w, h, tag] of [[1536, 704, 'd'], [390, 844, 'm']]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: tag === 'm' });
  await p.goto('http://localhost:5173/', { waitUntil: 'load' });
  await p.waitForTimeout(1200);
  const rows = p.locator('.ingr__row');
  for (const i of [2, 8]) {
    await rows.nth(i).scrollIntoViewIfNeeded();
    await rows.nth(i).click();
    await p.waitForTimeout(900);
    const plate = p.locator('.ingr__plate');
    await plate.scrollIntoViewIfNeeded();
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const ph = document.querySelector('.ingr__photo').getBoundingClientRect(); const c = document.querySelector('.ingr__caption').getBoundingClientRect(); return { photoBottom: Math.round(ph.bottom), capTop: Math.round(c.top), overlap: ph.bottom > c.top }; });
    console.log(tag, i + 1, JSON.stringify(r));
    await plate.screenshot({ path: `${out}/pl_${tag}_${i + 1}.jpg`, type: 'jpeg', quality: 60 });
  }
  await p.close();
}
await b.close();
