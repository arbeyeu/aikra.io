import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { makeServer } from './server.js';
import { config, derivePassword, totp } from './security.js';
import { database, listRequests, storeRequest, restrictRequests } from './db.js';
import { createBackup, restoreBackup, migrateDatabase } from './backup.js';

const request = { id: 'test-id', name: 'Example Person', email: 'private@example.com', size: '1–5', date: '2099-01-01' };
const key = () => randomBytes(32).toString('hex');
test('authenticated access, origin validation, input bounds, rate limits and hardening headers', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'aikra-security-'));
  const path = join(dir, 'db.sqlite');
  const password = 'test-only-password-123456789';
  const salt = randomBytes(16), secret = randomBytes(20).toString('hex'), dataKey = key();
  const passwordHash = (await derivePassword(password, salt)).toString('hex');
  const cfg = config({ AIKRA_ADMIN_HASH: salt.toString('hex') + ':' + passwordHash, AIKRA_ADMIN_TOTP: secret, AIKRA_DATA_KEY: dataKey });
  const server = makeServer(path, cfg);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await new Promise(resolve => server.close(resolve)); unlinkSync(path); rmdirSync(dir); });
  const origin = 'http://127.0.0.1:' + server.address().port;
  const post = (path, fields, headers = {}) => fetch(origin + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(fields) });
  const response = await fetch(origin + '/');
  assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('access-control-allow-origin'), null);
  for (const route of ['/data/aikra.db', '/backup.js', '/.env', '/package-lock.json', '/%2e%2e/server.js', '/admin.js.map']) assert.equal((await fetch(origin + route)).status, 404);
  assert.equal((await fetch(origin + '/api/admin/leads')).status, 401);
  const { id, ...info } = request;
  assert.equal((await post('/api/demos', info, { Origin: 'https://attacker.invalid' })).status, 403);
  assert.equal((await post('/api/demos', { ...info, role: 'admin' })).status, 400);
  assert.equal((await post('/api/demos', { ...info, name: '<script>alert(1)</script>' })).status, 400);
  assert.equal((await post('/api/demos', { ...info, email: "x' OR 1=1--@example.com" })).status, 400);
  assert.equal((await post('/api/demos', { ...info, name: 'é'.repeat(3000) })).status, 413);
  assert.deepEqual(await (await post('/api/demos', info)).json(), { accepted: true });
  assert.deepEqual(await (await post('/api/demos', info)).json(), { accepted: true });
  const code = totp(secret, Math.floor(Date.now() / 30000));
  assert.equal((await post('/api/admin/login', { password: 'wrong', code })).status, 401);
  assert.equal((await post('/api/admin/login', { password, code }, { Origin: 'https://attacker.invalid' })).status, 403);
  const login = await post('/api/admin/login', { password, code });
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('set-cookie');
  assert.match(setCookie, /HttpOnly; SameSite=Strict/);
  const Cookie = setCookie.split(';')[0];
  assert.equal((await post('/api/admin/login', { password, code })).status, 401);
  const leads = await fetch(origin + '/api/admin/leads', { headers: { Cookie } });
  assert.equal(leads.status, 200);
  const { rows } = await leads.json();
  assert.equal(rows.length, 1); assert.equal(rows[0].email, info.email);
  assert.equal((await post('/api/admin/logout', {}, { Cookie, Origin: 'https://attacker.invalid' })).status, 403);
  assert.equal((await post('/api/admin/logout', {}, { Cookie })).status, 200);
  assert.equal((await fetch(origin + '/api/admin/leads', { headers: { Cookie } })).status, 401);
  assert.equal(readFileSync(path).includes(Buffer.from(info.email)), false);
  let limited = false;
  for (let i = 0; i < 15; i++) { const result = await post('/api/demos', info); if (result.status === 429) { limited = true; break; } }
  assert.equal(limited, true);
});
test('encryption migration, key enforcement, encrypted backup and recovery', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'aikra-backup-'));
  const dbPath = join(dir, 'source.db'), migrated = join(dir, 'encrypted.db'), archive = join(dir, 'backup.enc'), restored = join(dir, 'restore.db');
  t.after(() => { for (const file of [dbPath, migrated, archive, restored]) { try { unlinkSync(file); } catch {} } rmdirSync(dir); });
  const dataKey = key(), backupKey = key();
  let db = database(dbPath, '');
  storeRequest(db, '', request); db.close();
  assert.throws(() => database(dbPath, dataKey), /migration/);
  await migrateDatabase(dbPath, migrated, dataKey);
  assert.equal(readFileSync(dbPath).includes(Buffer.from(request.email)), true);
  assert.equal(readFileSync(migrated).includes(Buffer.from(request.email)), false);
  db = database(migrated, dataKey);
  assert.equal(listRequests(db, dataKey)[0].email, request.email);
  assert.equal(storeRequest(db, dataKey, { ...request, id: 'duplicate' }).changes, 0);
  db.close();
  assert.throws(() => database(migrated, ''));
  assert.throws(() => database(migrated, key()));
  await createBackup(migrated, archive, backupKey, dataKey);
  assert.equal(readFileSync(archive).includes(Buffer.from(request.email)), false);
  assert.throws(() => restoreBackup(archive, restored, key(), dataKey));
  restoreBackup(archive, restored, backupKey, dataKey);
  db = database(restored, dataKey);
  assert.equal(listRequests(db, dataKey)[0].email, request.email); db.close();
  assert.throws(() => restoreBackup(archive, restored, backupKey, dataKey));
});
test('production configuration refuses insecure startup', () => {
  assert.throws(() => config({ NODE_ENV: 'production' }), /Production requires/);
  assert.throws(() => config({ AIKRA_ORIGIN: 'https://test.invalid', AIKRA_TRUST_PROXY: '1', HOST: '0.0.0.0' }), /loopback/);
});

// The HTTP connection cannot modify schema, delete leads or access other tables.
test('database authorizer denies administrative SQL while preserving booking and read operations', () => {
  const db = database(':memory:', '');
  let denied = 0;
  restrictRequests(db, () => denied++);
  try {
    assert.equal(storeRequest(db, '', request).changes, 1);
    assert.equal(listRequests(db, '')[0].name, request.name);
    assert.equal(db.prepare('PRAGMA quick_check').get().quick_check, 'ok');
    for (const sql of ['DELETE FROM requests', 'UPDATE requests SET name = NULL', 'DROP TABLE requests', 'SELECT * FROM security_meta', "ATTACH DATABASE ':memory:' AS other", 'PRAGMA trusted_schema=ON']) assert.throws(() => db.exec(sql));
    assert.equal(denied, 6);
    assert.equal(listRequests(db, '').length, 1);
  } finally { db.close(); }
});
