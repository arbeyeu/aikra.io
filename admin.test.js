import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { administrator, config, derivePassword, totp } from './security.js';

test('production cookie flags and idle session expiration', async t => {
  const salt = randomBytes(16);
  const secret = randomBytes(20).toString('hex');
  const password = 'synthetic-password-only';
  const expected = (await derivePassword(password, salt)).toString('hex');
  const cfg = config({ NODE_ENV: 'production', AIKRA_ORIGIN: 'https://example.invalid', AIKRA_TRUST_PROXY: '1', AIKRA_DATA_KEY: randomBytes(32).toString('hex'), AIKRA_ADMIN_HASH: salt.toString('hex') + ':' + expected, AIKRA_ADMIN_TOTP: secret, AIKRA_SECURITY_CONTACT: 'mailto:security@example.invalid' });
  const auth = administrator(cfg);
  let time = Date.now();
  t.mock.method(Date, 'now', () => time);
  let cookie;
  const response = { setHeader: (name, value) => { assert.equal(name, 'Set-Cookie'); cookie = value; } };
  const req = { headers: {} };
  assert.equal(await auth.login(req, response, { password, code: totp(secret, Math.floor(time / 30000)) }), true);
  assert.match(cookie, /^__Host-aikra_session=[a-f0-9]{64}; Path=\/; HttpOnly; SameSite=Strict; Max-Age=28800; Secure$/);
  req.headers.cookie = cookie.split(';')[0];
  assert.equal(auth.authorized(req), true);
  time += 901000;
  assert.equal(auth.authorized(req), false);
});
