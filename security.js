import { randomBytes, createHash, createHmac, timingSafeEqual, argon2 } from 'node:crypto';
import { isIP } from 'node:net';
import { readFileSync } from 'node:fs';

export const hash = value => createHash('sha256').update(value).digest('hex');
export function equal(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function keyFrom(value, name) {
  if (!/^[a-fA-F0-9]{64}$/.test(value || '')) throw new Error(`${name} must contain 32 random bytes in hex`);
  return Buffer.from(value, 'hex');
}
export function audit(event, fields = {}) {
  // Only fixed event names, status and pseudonymous identifiers may be supplied.
  console.log(JSON.stringify({ time: new Date().toISOString(), event, ...fields }));
}
export function config(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const origin = env.AIKRA_ORIGIN ? new URL(env.AIKRA_ORIGIN) : null;
  if (origin && (origin.origin !== env.AIKRA_ORIGIN || !['http:', 'https:'].includes(origin.protocol))) throw new Error('AIKRA_ORIGIN must be an exact HTTP(S) origin');
  const secure = origin?.protocol === 'https:';
  const proxy = env.AIKRA_TRUST_PROXY === '1';
  const tls = env.AIKRA_TLS_CERT && env.AIKRA_TLS_KEY ? { cert: readFileSync(env.AIKRA_TLS_CERT), key: readFileSync(env.AIKRA_TLS_KEY), minVersion: /** @type {const} */ ('TLSv1.2') } : null;
  if (Boolean(env.AIKRA_TLS_CERT) !== Boolean(env.AIKRA_TLS_KEY) || (tls && !secure) || (proxy && !secure)) throw new Error('Invalid HTTPS configuration');
  const host = env.HOST || '127.0.0.1';
  if (proxy && !['127.0.0.1', '::1'].includes(host)) throw new Error('Trusted proxy requires a loopback bind');
  const admin = env.AIKRA_ADMIN_HASH || env.AIKRA_ADMIN_TOTP ? { password: env.AIKRA_ADMIN_HASH || '', totp: env.AIKRA_ADMIN_TOTP || '' } : null;
  if (admin && (!/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(admin.password) || !/^[a-f0-9]{40}$/.test(admin.totp))) throw new Error('Invalid administrator configuration');
  if (secure && !tls && !proxy) throw new Error('HTTPS origin requires TLS or a trusted proxy');
  if (admin && !secure && !['127.0.0.1', '::1'].includes(host)) throw new Error('HTTP administrator access requires a loopback bind');
  if (production && (!secure || (!tls && !proxy) || !env.AIKRA_DATA_KEY || !admin || !env.AIKRA_SECURITY_CONTACT)) throw new Error('Production requires HTTPS, encrypted storage, administrator MFA and security contact');
  if (env.AIKRA_SECURITY_CONTACT && !/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.AIKRA_SECURITY_CONTACT)) throw new Error('Invalid security contact');
  return { production, origin, secure, proxy, tls, host, admin, dataKey: env.AIKRA_DATA_KEY, contact: env.AIKRA_SECURITY_CONTACT };
}
export function clientIP(req, cfg) {
  const ip = req.socket.remoteAddress || 'unknown';
  const forwarded = req.headers['x-real-ip'];
  return cfg.proxy && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip) && typeof forwarded === 'string' && isIP(forwarded) ? forwarded : ip;
}
export function limiter(maxKeys = 10000) {
  const buckets = new Map();
  return (key, limit, duration) => {
    const now = Date.now();
    let bucket = buckets.get(key);
    if (!bucket || bucket.until <= now) {
      if (buckets.size >= maxKeys) {
        for (const [k, v] of buckets) if (v.until <= now) buckets.delete(k);
        if (buckets.size >= maxKeys && !buckets.has(key)) return false;
      }
      bucket = { count: 0, until: now + duration };
      buckets.set(key, bucket);
    }
    return ++bucket.count <= limit;
  };
}
export function sameOrigin(req, cfg) {
  const origin = cfg.origin?.origin || `http://${req.headers.host}`;
  return (!req.headers.origin || req.headers.origin === origin) && !['cross-site', 'same-site'].includes(req.headers['sec-fetch-site']);
}
export async function readJSON(req, limit = 4096) {
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'] || '')) throw new HttpError(415, 'Expected JSON.');
  if (req.headers['content-encoding'] || Number(req.headers['content-length']) > limit) throw new HttpError(413, 'Request too large.');
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > limit) throw new HttpError(413, 'Request too large.');
    chunks.push(chunk);
  }
  try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))); }
  catch { throw new HttpError(400, 'Invalid request.'); }
}
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function exactFields(data, fields) {
  return data && Object.getPrototypeOf(data) === Object.prototype && Object.keys(data).length === fields.length && fields.every(k => Object.hasOwn(data, k) && typeof data[k] === 'string');
}
export function derivePassword(password, salt) {
  return new Promise((resolve, reject) => argon2('argon2id', { message: Buffer.from(password), nonce: salt, parallelism: 1, tagLength: 32, memory: 65536, passes: 3 }, (err, result) => err ? reject(err) : resolve(result)));
}
export function totp(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac('sha1', Buffer.from(secret, 'hex')).update(counter).digest();
  return String((digest.readUInt32BE(digest[19] & 15) & 0x7fffffff) % 1000000).padStart(6, '0');
}
export function administrator(cfg) {
  const sessions = new Map();
  let lastStep = -1, verifying = false;
  const cookieName = cfg.secure ? '__Host-aikra_session' : 'aikra_session';
  const cookie = (token, age) => `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${cfg.secure ? '; Secure' : ''}`;
  const tokenHash = req => {
    const token = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
    return /^[a-f0-9]{64}$/.test(token || '') ? hash(token) : '';
  };
  return {
    async login(req, res, data) {
      if (!cfg.admin || verifying || !exactFields(data, ['password', 'code']) || data.password.length > 256 || !/^\d{6}$/.test(data.code)) return false;
      verifying = true;
      try {
        const [salt, expected] = cfg.admin.password.split(':');
        const result = await derivePassword(data.password, Buffer.from(salt, 'hex'));
        const step = Math.floor(Date.now() / 30000);
        const matched = [step - 1, step, step + 1].find(s => s > lastStep && equal(totp(cfg.admin.totp, s), data.code));
        if (!equal(result.toString('hex'), expected) || matched === undefined) return false;
        lastStep = matched;
        for (const [id, session] of sessions) if (session.expires <= Date.now()) sessions.delete(id);
        sessions.delete(tokenHash(req));
        if (sessions.size >= 100) sessions.delete(sessions.keys().next().value);
        const token = randomBytes(32).toString('hex');
        sessions.set(hash(token), { role: 'admin', expires: Date.now() + 8 * 3600000, last: Date.now() });
        res.setHeader('Set-Cookie', cookie(token, 28800));
        return true;
      } finally { verifying = false; }
    },
    authorized(req) {
      const key = tokenHash(req), s = sessions.get(key);
      if (!s || s.role !== 'admin' || s.expires <= Date.now() || s.last + 900000 <= Date.now()) { sessions.delete(key); return false; }
      s.last = Date.now();
      return true;
    },
    logout(req, res) { sessions.delete(tokenHash(req)); res.setHeader('Set-Cookie', cookie('', 0)); },
  };
}

export function validateDemo(data, onSuspicious = () => {}) {
  const fields = ['name', 'email', 'size'];
  for (const optional of ['date', 'handoff']) {
    if (data && Object.hasOwn(data, optional)) fields.push(optional);
  }
  if (!exactFields(data, fields)) throw new HttpError(400, 'Complete all fields.');
  const name = data.name.trim().normalize('NFC'), email = data.email.trim().toLowerCase(), { size, date = '' } = data;
  if (/[<>]/.test(name) || /(?:union\s+select|or\s+1=1|<script)/i.test(email)) onSuspicious();
  if (name.length < 2 || name.length > 80 || /[\p{Cc}\p{Cf}<>]/u.test(name)) throw new HttpError(400, 'Enter your full name.');
  if (email.length > 180 || email.startsWith('.') || email.includes('.@') || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(email) || email.includes('..')) throw new HttpError(400, 'Enter a valid work email.');
  if (!['1–5', '6–20', '21–50', '51+'].includes(size)) throw new HttpError(400, 'Choose a team size.');
  const handoff = (data.handoff ?? '').trim().normalize('NFC');
  if (handoff.length > 500 || /\p{Cc}/u.test(handoff.replace(/[\n\r\t]/g, ''))) {
    throw new HttpError(400, 'Describe the task in up to 500 characters using plain text.');
  }
  const day = Date.parse(date);
  if (date && (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== date || date < new Date().toISOString().slice(0, 10))) throw new HttpError(400, 'Choose a valid upcoming date.');
  return { name, email, size, date, handoff };
}
