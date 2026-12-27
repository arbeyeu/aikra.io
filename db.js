import { DatabaseSync, constants } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';
import { keyFrom } from './security.js';

export function seal(key, value, context) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(context));
  return Buffer.concat([iv, cipher.update(value), cipher.final(), cipher.getAuthTag()]);
}
export function open(key, value, context) {
  const decipher = createDecipheriv('aes-256-gcm', key, value.subarray(0, 12));
  decipher.setAAD(Buffer.from(context));
  decipher.setAuthTag(value.subarray(-16));
  return Buffer.concat([decipher.update(value.subarray(12, -16)), decipher.final()]);
}
const fields = ['name', 'email', 'size', 'date', 'handoff'];
export function database(file, keyValue = process.env.AIKRA_DATA_KEY, migrate = false) {
  if (!file) mkdirSync('data', { recursive: true, mode: 0o700 });
  const key = keyValue ? keyFrom(keyValue, 'AIKRA_DATA_KEY') : null;
  const db = new DatabaseSync(file || 'data/aikra.db');
  try {
    db.exec(`PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;
      CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL COLLATE NOCASE, size TEXT NOT NULL, date TEXT NOT NULL, handoff TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(email,date));
      CREATE TABLE IF NOT EXISTS security_meta(key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
    const marker = db.prepare("SELECT value FROM security_meta WHERE key='encryption'").get();
    if (marker) {
      if (!key || typeof marker.value !== 'string' || open(key, Buffer.from(marker.value, 'base64'), 'aikra-key-check').toString() !== 'aikra-v1') throw new Error('Database encryption key required or invalid');
    }
    // Existing encrypted rows have no handoff. Keep them readable without rewriting them.
    if (!db.prepare('PRAGMA table_info(requests)').all().some(column => column.name === 'handoff')) {
      db.exec('ALTER TABLE requests ADD COLUMN handoff TEXT');
    }
    if (!marker && key) {
      const count = db.prepare('SELECT count(*) AS n FROM requests').get().n;
      if (count && !migrate) throw new Error('Existing plaintext database requires explicit encrypted migration; see SECURITY documentation');
      db.exec('BEGIN IMMEDIATE');
      try {
        db.exec('ALTER TABLE requests ADD COLUMN lookup TEXT; CREATE UNIQUE INDEX requests_lookup ON requests(lookup);');
        const update = db.prepare('UPDATE requests SET name=?,email=?,size=?,date=?,handoff=?,lookup=? WHERE id=?');
        for (const row of db.prepare('SELECT * FROM requests').all()) {
          update.run(...fields.map(f => encode(key, row.id, f, row[f] ?? '')), lookup(key, row.email, row.date), row.id);
        }
        db.prepare("INSERT INTO security_meta VALUES('encryption',?)").run(seal(key, 'aikra-v1', 'aikra-key-check').toString('base64'));
        db.exec('COMMIT');
      } catch (err) { db.exec('ROLLBACK'); throw err; }
    }
    return db;
  } catch (err) { db.close(); throw err; }
}
function encode(key, id, field, value) { return seal(key, value, `${id}:${field}`).toString('base64'); }
function lookup(key, email, date) { return createHmac('sha256', key).update('lookup-v1\0' + email.toLowerCase() + '\0' + date).digest('hex'); }
export function storeRequest(db, keyValue, row) {
  const { id, name, email, size, date = '', handoff = '' } = row;
  if (keyValue) {
    const key = keyFrom(keyValue, 'AIKRA_DATA_KEY');
    return db.prepare('INSERT INTO requests(id,name,email,size,date,handoff,lookup) VALUES(?,?,?,?,?,?,?) ON CONFLICT(lookup) DO NOTHING').run(id, ...fields.map(f => encode(key, id, f, row[f] ?? '')), lookup(key, email, date));
  }
  return db.prepare('INSERT INTO requests(id,name,email,size,date,handoff) VALUES(?,?,?,?,?,?) ON CONFLICT(email,date) DO NOTHING').run(id, name, email, size, date, handoff);
}
export function listRequests(db, keyValue, limit = 100, offset = 0) {
  const rows = db.prepare('SELECT id,name,email,size,date,handoff,created FROM requests ORDER BY created DESC,id DESC LIMIT ? OFFSET ?').all(limit, offset);
  if (!keyValue) return rows;
  const key = keyFrom(keyValue, 'AIKRA_DATA_KEY');
  return rows.map(row => ({ ...row, ...Object.fromEntries(fields.map(f => [f, f === 'handoff' && row[f] === null ? '' : open(key, Buffer.from(row[f], 'base64'), `${row.id}:${f}`).toString()])) }));
}

// Restrict the HTTP process after startup/migration. The separate operator CLI
// retains its explicitly authorized maintenance capabilities.
export function restrictRequests(db, onDenied) {
  const { SQLITE_OK, SQLITE_DENY, SQLITE_SELECT, SQLITE_READ, SQLITE_INSERT, SQLITE_PRAGMA, SQLITE_FUNCTION } = constants;
  db.setAuthorizer((action, first, second, schema, trigger) => {
    if (trigger) { onDenied(); return SQLITE_DENY; }
    if (action === SQLITE_SELECT) return SQLITE_OK;
    if ((action === SQLITE_READ || action === SQLITE_INSERT) && schema === 'main' && first === 'requests') return SQLITE_OK;
    if (action === SQLITE_PRAGMA && first === 'quick_check' && !second) return SQLITE_OK;
    if (action === SQLITE_FUNCTION && second?.toLowerCase() === 'current_timestamp') return SQLITE_OK;
    onDenied();
    return SQLITE_DENY;
  });
}
