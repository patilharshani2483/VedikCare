// Prerenders public routes to static HTML (SEO, fast first paint), writes sitemap.xml.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE = 'https://www.vedikcare.in';
const dist = path.resolve('dist');
const template = readFileSync(path.join(dist, 'index.html'), 'utf8');
const { render } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);

const routes = ['/', '/shop', '/about', '/ingredients', '/faq', '/contact', '/track', '/shipping-policy', '/refund-policy', '/privacy-policy', '/terms'];
const indexable = routes.filter((r) => r !== '/track');

for (const route of [...routes, '/404']) {
  const { html, head } = await render(route);
  const page = template
    .replace(/<!--head-->[\s\S]*?<!--\/head-->/, head)
    .replace('<div id="root"><!--app--></div>', `<div id="root" data-ssr="${route}">${html}</div>`);
  // Flat files (shop.html) are served at clean URLs (/shop) by Vercel cleanUrls and vite preview.
  const file = route === '/' ? 'index.html' : route.slice(1) + '.html';
  mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
  writeFileSync(path.join(dist, file), page);
  console.log('prerendered', route.padEnd(18), `${(page.length / 1024).toFixed(1)} kB`);
}

// Shell for client-only routes (/checkout, /cart, /order/:token): no prerendered page, so nothing
// wrong flashes before the app renders. vercel.json rewrites unknown paths here.
writeFileSync(path.join(dist, 'app.html'), template.replace(/<!--head-->([\s\S]*?)<!--\/head-->/, '$1').replace('<!--app-->', ''));

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable
    .map((r) => `  <url><loc>${SITE}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`,
);
rmSync(path.resolve('dist-ssr'), { recursive: true, force: true });
console.log('sitemap.xml written with', indexable.length, 'urls');
