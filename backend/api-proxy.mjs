// Shared /api forwarder used by backend/server.mjs and the Vite dev/preview servers.
// No dependencies (Node 18+).
//
// Why this exists: forwarding to the live API sometimes fails at the TCP/TLS connect
// stage (flaky route to the host). A failed connect means not a single byte of the
// request left this machine, so it is always safe to try again, even for
// POST /api/orders/create. Once the connection is up and the request has been sent,
// a non-GET request is never re-sent, so an order can never be created twice by a
// retry here. Nothing in this file creates, fakes or simulates an order or payment.
import https from 'node:https';
import http from 'node:http';

const SKIP = new Set(['host', 'connection', 'keep-alive', 'transfer-encoding', 'upgrade', 'proxy-connection', 'te', 'trailer', 'content-length']);
const MAX_BODY = 1024 * 1024;
const CONNECT_TIMEOUT = 6000; // ms to establish TCP+TLS
const REPLY_TIMEOUT = 30000; // ms to wait for the API's response once connected
const ATTEMPTS = 6;

const NOT_SENT = {
  error: "We couldn't reach the VedikCare server, so nothing was sent — no order was placed and nothing was charged. Please check your internet connection and try again.",
  code: 'UPSTREAM_UNREACHABLE',
};
const MAYBE_SENT = {
  error: "The connection dropped before the server replied. Please check your email/Track your order before trying again, so you don't order twice.",
  code: 'UPSTREAM_NO_REPLY',
};

function readBody(req) {
  return new Promise((ok, fail) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { fail(Object.assign(new Error('body too large'), { tooLarge: true })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => ok(Buffer.concat(chunks)));
    req.on('error', fail);
  });
}

/** One attempt. Rejects with err.connected = false when the request never left. */
function attempt(target, method, headers, body) {
  return new Promise((ok, fail) => {
    const lib = target.protocol === 'http:' ? http : https;
    let connected = false;
    const up = lib.request(target, { method, headers, agent: false });
    const connectTimer = setTimeout(() => up.destroy(Object.assign(new Error('connect timeout'), { code: 'CONNECT_TIMEOUT' })), CONNECT_TIMEOUT);
    up.on('socket', (s) => {
      s.once(target.protocol === 'http:' ? 'connect' : 'secureConnect', () => {
        connected = true;
        clearTimeout(connectTimer);
        up.setTimeout(REPLY_TIMEOUT, () => up.destroy(Object.assign(new Error('reply timeout'), { code: 'REPLY_TIMEOUT' })));
      });
    });
    up.on('response', (r) => { clearTimeout(connectTimer); ok(r); });
    up.on('error', (err) => { clearTimeout(connectTimer); err.connected = connected; fail(err); });
    up.end(body.length ? body : undefined);
  });
}

/** Returns a (req, res) handler that forwards the request to `origin` + req.url. */
export function createApiProxy(origin, log = console) {
  const base = origin.replace(/\/$/, '');
  return async function apiProxy(req, res) {
    const send = (status, payload) => {
      if (!res.headersSent) res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(JSON.stringify(payload));
    };
    let body;
    try { body = await readBody(req); } catch (e) { return send(e.tooLarge ? 413 : 400, { error: 'Bad request.' }); }

    const target = new URL(base + req.url);
    const headers = {};
    for (const [k, v] of Object.entries(req.headers)) if (!SKIP.has(k) && v !== undefined) headers[k] = v;
    headers.host = target.host;
    if (body.length) headers['content-length'] = String(body.length);
    const idempotent = req.method === 'GET' || req.method === 'HEAD';

    for (let i = 1; i <= ATTEMPTS; i++) {
      try {
        const up = await attempt(target, req.method, headers, body);
        const out = {};
        for (const [k, v] of Object.entries(up.headers)) if (!SKIP.has(k)) out[k] = v;
        res.writeHead(up.statusCode ?? 502, out);
        up.pipe(res);
        return;
      } catch (err) {
        const retry = i < ATTEMPTS && (!err.connected || idempotent);
        log.warn?.(`[api] ${req.method} ${req.url} attempt ${i} failed (${err.code ?? err.message}${err.connected ? ', after connect' : ', before connect'})${retry ? ' — retrying' : ''}`);
        if (!retry) return send(err.connected && !idempotent ? 504 : 503, err.connected && !idempotent ? MAYBE_SENT : NOT_SENT);
        await new Promise((r) => setTimeout(r, 300 * i));
      }
    }
  };
}
