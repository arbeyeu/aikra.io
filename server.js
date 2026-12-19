import { createServer as httpServer } from 'node:http';
import { createServer as httpsServer } from 'node:https';
import { readFileSync, lstatSync } from 'node:fs';
import { randomUUID, randomBytes, createHmac } from 'node:crypto';
import { database, storeRequest, listRequests, restrictRequests } from './db.js';
import { page } from './pages.js';
import { administrator, audit, clientIP, config, exactFields, hash, HttpError, limiter, readJSON, sameOrigin } from './security.js';

const files = new Map(Object.entries({
  '12.jpg': 'image/jpeg', '32.jpg': 'image/jpeg', '44.jpg': 'image/jpeg',
  'a.svg': 'image/svg+xml', 'a-dark.svg': 'image/svg+xml', 'icons.svg': 'image/svg+xml',
  'app.js': 'text/javascript', 'shared.js': 'text/javascript', 'motion.js': 'text/javascript', 'gradient.js': 'text/javascript', 'admin.js': 'text/javascript',
  'style.css': 'text/css', 'motion.css': 'text/css', 'admin.css': 'text/css',
  'city.hdr': 'application/octet-stream', 'inter.woff2': 'font/woff2', 'night.webp': 'image/webp',
}).map(([name, type]) => ['/' + name, type]));
const adminPage = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Demo requests | Aikra</title><link rel="stylesheet" href="/admin.css"><script type="module" src="/admin.js"></script></head><body><main><header><a href="/">Aikra</a><h1>Demo requests</h1></header><form id="login" method="post" action="/api/admin/login"><h2>Administrator sign in</h2><label>Password<input name="password" type="password" required maxlength="256" autocomplete="current-password"></label><label>Authenticator code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><button>Sign in</button></form><p id="status" role="status"></p><section id="leads" hidden><div class="actions"><button id="refresh">Refresh</button><button id="logout">Sign out</button></div><div class="table"><table><thead><tr><th>Name</th><th>Email</th><th>Seats</th><th>Preferred date</th><th>Received (UTC)</th><th>Reference</th></tr></thead><tbody></tbody></table></div><div class="actions"><button id="previous">Previous</button><button id="next">Next</button></div></section></main></body></html>`;
export function makeServer(file, cfg = config()) {
  const db = database(file, cfg.dataKey);
  restrictRequests(db, () => audit('database_policy_denied'));
  const admin = administrator(cfg);
  const rate = limiter(), globalRate = limiter(10), logRate = limiter();
  const logKey = randomBytes(32);
  const assetData = new Map();
  for (const [path] of files) {
    const filename = new URL('public' + path, import.meta.url);
    if (!lstatSync(filename).isFile()) throw new Error('Invalid public asset');
    assetData.set(path, readFileSync(filename));
  }
  const monitored = ['server.js', 'security.js', 'db.js', 'pages.js', 'graphics.js', 'package-lock.json'].map(p => new URL(p, import.meta.url));
  const baseline = new Map(monitored.map(p => [p, hash(readFileSync(p))]));
  for (const [path, bytes] of assetData) baseline.set(new URL('public' + path, import.meta.url), hash(bytes));
  const health = setInterval(() => {
    for (const [path, expected] of baseline) {
      try { if (hash(readFileSync(path)) !== expected) audit('integrity_changed'); }
      catch { audit('integrity_unavailable'); }
    }
    try { if (db.prepare('PRAGMA quick_check').get().quick_check !== 'ok') audit('database_integrity_failed'); }
    catch { audit('database_integrity_failed'); }
  }, 300000);
  health.unref();
  const handler = async (req, res) => {
    const ip = clientIP(req, cfg);
    const actor = createHmac('sha256', logKey).update(ip).digest('hex').slice(0, 20);
    const event = (name, status) => { if (logRate(`${actor}:${name}`, 8, 60000)) audit(name, { actor, status }); };
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cache-Control', 'no-store');
    if (cfg.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    const reply = (code, type, value) => { res.writeHead(code, { 'Content-Type': type }); res.end(req.method === 'HEAD' ? undefined : value); };
    const json = (code, value) => reply(code, 'application/json; charset=utf-8', JSON.stringify(value));
    const fail = (code, message) => json(code, { error: message });
    const method = (...allowed) => { if (!allowed.includes(req.method)) { res.setHeader('Allow', allowed.join(', ')); throw new HttpError(405, 'Method not allowed.'); } };
    const throttle = (key, max, ms) => { if (!rate(`${key}:${actor}`, max, ms)) { res.setHeader('Retry-After', String(Math.ceil(ms / 1000))); throw new HttpError(429, 'Please wait before retrying.'); } };
    const checkOrigin = () => { if (!sameOrigin(req, cfg)) throw new HttpError(403, 'Invalid origin.'); };
    try {
      if (!req.url.startsWith('/') || req.url.startsWith('//') || req.url.includes('\\') || (cfg.origin && req.headers.host !== cfg.origin.host) || (!cfg.origin && ['127.0.0.1', '::1'].includes(cfg.host) && !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i.test(req.headers.host || ''))) throw new HttpError(400, 'Invalid request.');
      throttle('traffic', 240, 60000);
      const url = new URL(req.url, 'http://localhost'), path = url.pathname;
      if (path === '/api/demos') {
        method('POST'); checkOrigin(); throttle('demo', 15, 60000);
        if (!globalRate('demo', 300, 60000)) throw new HttpError(429, 'Please wait before retrying.');
        const data = await readJSON(req);
        if (!exactFields(data, ['name', 'email', 'size', 'date'])) throw new HttpError(400, 'Complete all fields.');
        const name = data.name.trim().normalize('NFC'), email = data.email.trim().toLowerCase(), { size, date } = data;
        if (/[<>]/.test(name) || /(?:union\s+select|or\s+1=1|<script)/i.test(email)) event('potential_injection', 400);
        if (name.length < 2 || name.length > 80 || /[\p{Cc}\p{Cf}<>]/u.test(name)) throw new HttpError(400, 'Enter your full name.');
        if (email.length > 180 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(email) || email.includes('..')) throw new HttpError(400, 'Enter a valid work email.');
        if (!['1–5', '6–20', '21–50', '51+'].includes(size)) throw new HttpError(400, 'Choose a team size.');
        const day = Date.parse(date);
        if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== date || date < new Date().toISOString().slice(0, 10)) throw new HttpError(400, 'Choose a valid upcoming date.');
        const result = storeRequest(db, cfg.dataKey, { id: randomUUID(), name, email, size, date });
        event(result.changes ? 'demo_saved' : 'demo_duplicate', 200);
        return json(200, { accepted: true });
      }
      if (path === '/api/admin/login') {
        method('POST'); checkOrigin(); throttle('login', 5, 900000);
        if (!globalRate('login', 30, 900000)) throw new HttpError(429, 'Please wait before retrying.');
        if (!await admin.login(req, res, await readJSON(req, 1024))) { event('login_failed', 401); return fail(401, 'Invalid credentials.'); }
        event('login_success', 200); return json(200, { authenticated: true });
      }
      if (path === '/api/admin/logout' || path === '/api/admin/leads') {
        if (!admin.authorized(req)) throw new HttpError(401, 'Sign in required.');
        checkOrigin();
        if (path.endsWith('/logout')) { method('POST'); admin.logout(req, res); event('logout', 200); return json(200, { authenticated: false }); }
        method('GET'); throttle('leads', 60, 60000);
        const offset = url.searchParams.get('offset') || '0';
        if (!/^\d{1,6}$/.test(offset) || [...url.searchParams.keys()].some(k => k !== 'offset')) throw new HttpError(400, 'Invalid page.');
        const rows = listRequests(db, cfg.dataKey, 101, Number(offset));
        event('admin_leads_read', 200); return json(200, { rows: rows.slice(0, 100), more: rows.length > 100 });
      }
      method('GET', 'HEAD');
      if (path === '/admin' || path === '/admin/') return reply(200, 'text/html; charset=utf-8', adminPage);
      if (path === '/.well-known/security.txt' && cfg.contact) return reply(200, 'text/plain; charset=utf-8', `Contact: ${cfg.contact}\nExpires: ${new Date(Date.now() + 30 * 86400000).toISOString()}\nPreferred-Languages: en\nCanonical: ${cfg.origin?.origin || 'http://localhost:3000'}/.well-known/security.txt\n`);
      if (files.has(path)) {
        res.setHeader('Cache-Control', 'public, max-age=3600');
        return reply(200, files.get(path), assetData.get(path));
      }
      const html = page(path.replace(/\/$/, '') || '/');
      if (!html && (path.startsWith('/api/') || path.includes('.'))) event('unknown_route', 404);
      if (!html && path.startsWith('/api/admin/')) event('privilege_probe', 404);
      return reply(html ? 200 : 404, 'text/html; charset=utf-8', html || '<h1>Page not found</h1><a href="/">Return to Aikra</a>');
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      event(status === 500 ? 'application_error' : status === 401 || status === 403 ? 'access_denied' : status === 429 ? 'rate_limited' : 'request_rejected', status);
      if (status === 413) { res.setHeader('Connection', 'close'); req.resume(); }
      if (!res.headersSent) fail(status, status === 500 ? 'Server error. Please retry.' : error.message);
    }
  };
  const options = { maxHeaderSize: 8192, requestTimeout: 15000, headersTimeout: 10000, keepAliveTimeout: 5000, connectionsCheckingInterval: 1000 };
  const server = cfg.tls ? httpsServer({ ...options, ...cfg.tls }, handler) : httpServer(options, handler);
  server.maxRequestsPerSocket = 100;
  server.on('close', () => { clearInterval(health); db.close(); });
  return server;
}
if (import.meta.main) {
  const cfg = config();
  makeServer(process.env.AIKRA_DB, cfg).listen(Number(process.env.PORT || 3000), cfg.host);
}
