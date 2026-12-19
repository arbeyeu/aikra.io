import { backup, DatabaseSync } from 'node:sqlite';
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync, existsSync, openSync, closeSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { database, open, seal } from './db.js';
import { keyFrom } from './security.js';

const context = 'aikra-sqlite-backup-v1';
function createPrivateFile(destination, bytes = Buffer.alloc(0)) {
  const fd = openSync(destination, 'wx', 0o600);
  try {
    writeFileSync(fd, bytes);
  } catch (error) {
    closeSync(fd);
    unlinkSync(destination);
    throw error;
  }
  closeSync(fd);
}
function verifyDatabase(path, dataKey, migrate = false) {
  const db = database(path, dataKey, migrate);
  try {
    if (migrate) db.exec('VACUUM');
    if (db.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok') throw new Error('Database integrity check failed');
  } finally { db.close(); }
}
export async function createBackup(source, destination, backupKey, dataKey) {
  const key = keyFrom(backupKey, 'AIKRA_BACKUP_KEY');
  if (!existsSync(source)) throw new Error('Source does not exist');
  if (existsSync(destination)) throw new Error('Destination already exists');
  const dir = mkdtempSync(join(dirname(resolve(source)), 'backup-'));
  const snapshot = join(dir, 'snapshot.db');
  let db;
  try {
    db = new DatabaseSync(source, { readOnly: true });
    await backup(db, snapshot);
    verifyDatabase(snapshot, dataKey);
    createPrivateFile(destination, seal(key, readFileSync(snapshot), context));
  } finally {
    db?.close();
    if (existsSync(snapshot)) unlinkSync(snapshot);
    rmdirSync(dir);
  }
}
export function restoreBackup(source, destination, backupKey, dataKey) {
  const bytes = open(keyFrom(backupKey, 'AIKRA_BACKUP_KEY'), readFileSync(source), context);
  createPrivateFile(destination, bytes);
  try { verifyDatabase(destination, dataKey); }
  catch (error) { unlinkSync(destination); throw error; }
}
export async function migrateDatabase(source, destination, dataKey) {
  keyFrom(dataKey, 'AIKRA_DATA_KEY');
  if (!existsSync(source)) throw new Error('Source does not exist');
  createPrivateFile(destination);
  try {
    const original = new DatabaseSync(source, { readOnly: true });
    try { await backup(original, destination); }
    finally { original.close(); }
    verifyDatabase(destination, dataKey, true);
  } catch (error) { unlinkSync(destination); throw error; }
}
if (import.meta.main) {
  const [action, source, destination] = process.argv.slice(2);
  if (!source || !destination || !['create', 'restore', 'migrate'].includes(action)) throw new Error('Usage: node backup.js create|restore|migrate SOURCE DESTINATION');
  if (!existsSync(source)) throw new Error('Source does not exist');
  if (action === 'create') await createBackup(source, destination, process.env.AIKRA_BACKUP_KEY, process.env.AIKRA_DATA_KEY);
  if (action === 'restore') restoreBackup(source, destination, process.env.AIKRA_BACKUP_KEY, process.env.AIKRA_DATA_KEY);
  if (action === 'migrate') await migrateDatabase(source, destination, process.env.AIKRA_DATA_KEY);
  console.log('Operation completed.');
}
