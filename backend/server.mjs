// VedikCare web server — no dependencies (Node 18+).
//  • Serves the prerendered storefront from ../frontend/dist (clean URLs, SPA fallback,
//    long-lived caching for /assets), mirroring frontend/vercel.json.
//  • Forwards every /api/* request unchanged to the real VedikCare API (API_ORIGIN).
//    Orders, Razorpay verification, coupons, offers and the database all stay on that
//    server; nothing here creates, fakes or simulates an order or a payment.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';

const PORT = Number(process.env.PORT ?? 8080);
const API_ORIGIN = (process.env.API_ORIGIN ?? 'https://www.vedikcare.com').replace(/\/$/, '');
const DIST = resolve(fileURLToPath(new URL('.', import.meta.url)), process.env.DIST_DIR ?? '../frontend/dist');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.pdf': 'application/pdf',
};
// Hop-by-hop / transport headers that must not be copied between the two connections.
const SKIP = new Set(['host', 'connection', 'keep-alive', 'transfer-encoding', 'upgrade', 'proxy-connection', 'te', 'trailer', 'content-length', 'content-encoding']);

async function proxy(req, res) {
  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) if (!SKIP.has(k) && v !== undefined) headers[k] = Array.isArray(v) ? v.join(', ') : v;
  const hasBody = !['GET', 'HEAD'].includes(req.method);
  try {
    const upstream = await fetch(API_ORIGIN + req.url, {
      method: req.method, headers, redirect: 'manual',
      body: hasBody ? Readable.toWeb(req) : undefined, ...(hasBody ? { duplex: 'half' } : {}),
    });
    const out = {};
    upstream.headers.forEach((v, k) => { if (!SKIP.has(k) && k !== 'set-cookie') out[k] = v; });
    const cookies = upstream.headers.getSetCookie?.() ?? [];
    if (cookies.length) out['set-cookie'] = cookies;
    res.writeHead(upstream.status, out);
    if (upstream.body && req.method !== 'HEAD') Readable.fromWeb(upstream.body).pipe(res);
    else res.end();
  } catch (err) {
    console.error('[api] upstream error', req.method, req.url, err.message);
    if (!res.headersSent) res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'The VedikCare API could not be reached. Please try again.' }));
  }
}

async function file(path) {
  const full = normalize(join(DIST, path));
  if (full !== DIST && !full.startsWith(DIST + sep)) return null; // no path traversal
  try { const s = await stat(full); return s.isFile() ? full : null; } catch { return null; }
}

async function serveStatic(req, res) {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.length > 1 && path.endsWith('/')) { res.writeHead(308, { location: path.slice(0, -1) }); return res.end(); }
  const isAsset = path.startsWith('/assets/');
  // Exact file → prerendered route (/shop → shop.html, / → index.html) → SPA shell → 404.
  const found = (await file(path === '/' ? 'index.html' : path)) ?? (!isAsset && !extname(path) ? (await file(`${path}.html`)) ?? (await file('app.html')) : null);
  if (!found) {
    const nf = await file('404.html');
    res.writeHead(404, { 'content-type': TYPES['.html'] });
    return nf ? createReadStream(nf).pipe(res) : res.end('Not found');
  }
  res.writeHead(200, {
    'content-type': TYPES[extname(found).toLowerCase()] ?? 'application/octet-stream',
    'cache-control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    'x-content-type-options': 'nosniff',
  });
  if (req.method === 'HEAD') return res.end();
  createReadStream(found).pipe(res);
}

createServer((req, res) => {
  if (req.url.startsWith('/api/')) return proxy(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res).catch((e) => { console.error(e); res.writeHead(500); res.end(); });
}).listen(PORT, () => {
  console.log(`VedikCare running at http://localhost:${PORT}`);
  console.log(`  site: ${DIST}`);
  console.log(`  api : /api/* → ${API_ORIGIN}`);
});
