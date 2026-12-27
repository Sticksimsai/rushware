// Relays two read-only Sat Rush endpoints to the site, with a short shared cache.
// Sat Rush's public API can't be called from another site's pages, so the browser asks this instead.
const http = require('node:http');
const UP = process.env.UPSTREAM || 'https://api.satrush.io/api/v1';
const ORIGIN = process.env.ALLOW_ORIGIN || '*';
const cache = new Map(); // path -> { at, body, pending }

async function load(path, ttl) {
  let c = cache.get(path);
  if (!c) {
    if (cache.size > 200) cache.clear();
    cache.set(path, (c = { at: 0, body: null, pending: null }));
  }
  if (c.body && Date.now() - c.at < ttl) return c;
  c.pending ??= (async () => {
    try {
      const asked = Date.now();
      const r = await fetch(UP + path, { signal: AbortSignal.timeout(8000), headers: { accept: 'application/json' } });
      if (!r.ok) throw new Error('upstream ' + r.status);
      c.body = (await r.json()).data;
      c.at = asked;
    } finally {
      c.pending = null;
    }
  })();
  await c.pending;
  return c;
}

const int = (v, lo, hi) => (/^\d{1,9}$/.test(v || '') ? Math.min(hi, Math.max(lo, +v)) : null);

http
  .createServer(async (req, res) => {
    const send = (code, obj) => {
      res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': ORIGIN, 'cache-control': 'no-store' });
      res.end(JSON.stringify(obj));
    };
    const u = new URL(req.url, 'http://x');
    if (req.method !== 'GET') return send(405, { error: 'GET only' });
    if (u.pathname === '/healthz') return send(200, { ok: true });
    try {
      if (u.pathname === '/board') {
        const c = await load('/board', 1200);
        return send(200, { data: { ...c.body, age_ms: Date.now() - c.at } });
      }
      if (u.pathname === '/rounds') {
        const limit = int(u.searchParams.get('limit'), 1, 50) ?? 31;
        const before = int(u.searchParams.get('before'), 1, 1e9);
        const c = await load(`/rounds?limit=${limit}${before ? `&before=${before}` : ''}`, 4000);
        return send(200, { data: c.body.map(({ id, winning_tile }) => ({ id, winning_tile })) });
      }
      send(404, { error: 'not found' });
    } catch (e) {
      console.error(e.message);
      send(502, { error: 'Sat Rush did not answer' });
    }
  })
  .listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('live relay up'));
