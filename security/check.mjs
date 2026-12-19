import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
const excluded = new Set(['node_modules', 'data', '.git', 'gradient.js', 'sbom.json', 'package-lock.json']);
const findings = [];
const patterns = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['cloud access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{30,})\b/],
  ['hardcoded Aikra secret', /AIKRA_(?:DATA_KEY|BACKUP_KEY|ADMIN_TOTP)\s*=\s*[a-fA-F0-9]{40,64}\b/],
];
function scan(dir) {
  for (const name of readdirSync(dir)) {
    if (excluded.has(name) || name.startsWith('.env')) continue;
    const path = join(dir, name), stat = lstatSync(path);
    if (stat.isSymbolicLink()) { findings.push(`Unexpected symlink: ${path}`); continue; }
    if (stat.isDirectory()) { scan(path); continue; }
    if (!/\.(?:js|mjs|json|md|yaml|yml|txt|conf)$/.test(name) || name === 'check.mjs') continue;
    const source = readFileSync(path, 'utf8');
    for (const [label, pattern] of patterns) if (pattern.test(source)) findings.push(`${label}: ${path}`);
    if (/\.(js|mjs)$/.test(name) && !name.endsWith('.test.js') && /\b(?:eval|new Function)\s*\(/.test(source)) findings.push(`Dynamic code execution: ${path}`);
  }
}
scan('.');
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
for (const [name, pkg] of Object.entries(lock.packages)) {
  if (!name) continue;
  if (!pkg.integrity || !pkg.resolved?.startsWith('https://registry.npmjs.org/')) findings.push(`Unverified registry package: ${name}`);
  if (!pkg.license) findings.push(`Unknown license: ${name}`);
}
if (findings.length) { for (const finding of findings) console.error(finding); process.exitCode = 1; }
else console.log('Local source secret patterns, dynamic-code execution and lockfile checks passed.');
import { execFileSync } from 'node:child_process';
try {
  const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\0');
  const sensitive = tracked.filter(path => /(?:^|\/)\.env(?:$|\.)|^data\/|\.(?:db(?:-wal|-shm)?|sqlite3?|key|pfx|p12|enc)$/i.test(path));
  if (sensitive.length) { console.error('Tracked environment, database, key or backup file detected. Remove it from version control through an approved remediation.'); process.exitCode = 1; }
} catch { console.log('Git tracking check unavailable in this extracted source folder.'); }
