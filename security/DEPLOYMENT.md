# Production deployment and administration

## Local lead access

Existing local CLI: `npm.cmd run requests`. It reads `AIKRA_DB` and `AIKRA_DATA_KEY` when supplied. Browser lead access: `/admin`. Until administrator credentials are configured, sign-in fails closed. The original database is not modified by provisioning.

Run `npm.cmd run admin:provision` in a private terminal. It generates a strong random password and a manual authenticator enrollment key, plus `AIKRA_ADMIN_HASH` and `AIKRA_ADMIN_TOTP`. Store the password and authenticator setup independently, and inject the two environment values into the server process using your secret manager. Do not paste output into chat, source, logs or CI. Use a separate authenticator device or application. Sign in using the password and the current 6-digit code. Codes are single-use within a process. Restarting the application revokes all sessions; replacing the secret/hash and restarting is the operator-controlled recovery/reset procedure. Retain an offline secured recovery copy and require verified owner authorization before resetting credentials. Public registration and password-reset email are unnecessary for this single-administrator website.

## Configuration reference

### Railway deployment

The root Dockerfile runs the existing application behind a local reverse proxy. Railway terminates public HTTPS, and the application still enforces production startup requirements. Connect the GitHub repository, attach a persistent volume at `/data`, generate a public domain, and use one replica. The container uses Railway's provided `PORT`, `RAILWAY_PUBLIC_DOMAIN`, and `RAILWAY_VOLUME_MOUNT_PATH` variables. The database is stored at `/data/aikra/aikra.db`.

Configure `AIKRA_DATA_KEY`, `AIKRA_ADMIN_HASH`, `AIKRA_ADMIN_TOTP`, and `AIKRA_SECURITY_CONTACT` in the Railway service's Variables tab before deployment. Generate the administrator values with `npm.cmd run admin:provision` in a private local terminal and enroll the authenticator key. Generate the data key once with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and retain a secured recovery copy. Set the security contact to a verified security mailbox. Railway supplies the initial HTTPS origin automatically. Set `AIKRA_ORIGIN` to the exact HTTPS origin if changing the canonical domain. Keep keys out of GitHub. The Docker image does not include local database files. An existing database should be migrated privately as documented below before import.

Railway configuration references: [Public networking](https://docs.railway.com/networking/public-networking), [Volumes](https://docs.railway.com/volumes), [Variables](https://docs.railway.com/variables).

| Variable | Meaning |
|---|---|
| `NODE_ENV=production` | Enforce production startup guards |
| `AIKRA_ORIGIN` | Exact canonical HTTPS origin, no trailing slash |
| `HOST` / `PORT` | Listener bind (default 127.0.0.1:3000); loopback mandatory with proxy |
| `AIKRA_TLS_CERT` / `AIKRA_TLS_KEY` | PEM file paths when Node terminates TLS; minimum TLS 1.2 |
| `AIKRA_TRUST_PROXY=1` | Only for an HTTPS reverse proxy on the same host; proxy must overwrite Host with canonical host and X-Real-IP with verified client address. Firewall origin access. |
| `AIKRA_DB` | Private SQLite file path, outside the public directory |
| `AIKRA_DATA_KEY` | 32 random bytes, 64 hex characters; independent secret for encrypted fields and lookups |
| `AIKRA_BACKUP_KEY` | Independent 32-byte hex key for backup archives; inject only into the backup/recovery process |
| `AIKRA_ADMIN_HASH` / `AIKRA_ADMIN_TOTP` | Values from administrator provisioning |
| `AIKRA_SECURITY_CONTACT` | Verified security mailbox URI in `mailto:security@yourdomain` format; activates `/.well-known/security.txt` |

Do not set fake contact values. Generate keys in your secret manager or with a secure random generator, keep keys outside source and database, maintain offline recovery copies, use least-privilege service account and restricted key access. A key change is a migration operation, never replace a key blindly. No credentials were generated or rotated by the audit.

## Migrate and back up (authorized operator only)

1. Restrict the data directory to the service identity and authorized recovery operator. On Linux use owner-only directory/file permissions (0700/0600), on Windows apply equivalent NTFS ACLs. Use a private encrypted volume. Stop the existing service or prevent new writes during cutover. Keep the original intact.
2. Inject new `AIKRA_DATA_KEY` and separate `AIKRA_BACKUP_KEY`. With the old service stopped, run `node backup.js migrate data/aikra.db data/aikra-encrypted.db`. This creates a new destination from a consistent SQLite snapshot, encrypts fields and vacuums the copy. It refuses an existing output. The source is preserved. Treat intermediate snapshot, source, prior filesystem blocks, old journal files and volume backups as sensitive; application field encryption alone cannot erase historical plaintext copies.
3. Set `AIKRA_DB` to the new encrypted file and inspect `npm.cmd run requests` from a private terminal. Confirm count/sample against the source. Use browser sign-in after provisioning and verify leads. Keep original secured pending approved retention/disposal. No data deletion is part of migration.
4. Run `node backup.js create data/aikra-encrypted.db data/backup-YYYYMMDD.enc` with the correct environment keys. Copy only the authenticated encrypted archive to a separate restricted immutable backup store. The tool uses a temporary SQLite snapshot adjacent to the private source file. Never snapshot a production DB into a shared location. Use storage volume encryption as additional protection.
5. Run `node backup.js restore data/backup-YYYYMMDD.enc data/recovery-check.db` on an isolated private host with both keys. Destination must be new; tool checks integrity. Set `AIKRA_DB` to the restored copy and validate representative records and count. Test startup and administrator read against restored copy before cutover. Record elapsed time and record counts without PII. Synthetic local recovery tested; operator must verify actual recovery. Never overwrite original database directly.

## Deployment checklist (approval required for production changes)

- [ ] Identify hosting service, canonical DNS, owner and security contact; approve retention/privacy policy and asset rights.
- [ ] Use current patch release of Node 24 LTS (at least 24.13.0) and immutable build artifact. Run `npm ci --ignore-scripts`, `npm run security:check`, `npm test`, `npm audit --audit-level=high`, `npm run build`. Review CodeQL, SBOM and all licenses. Fail closed on audit failure or unresolved High/Critical issues.
- [ ] Require successful CI and review on protected default branch. Enable full-history secret scanning, dependency alerts and CodeQL if supported by repository plan. Review and pin remaining GitHub Actions to immutable reviewed commits. CI configured locally only.
- [ ] Deploy as dedicated unprivileged user with read-only code/assets, only private DB storage writable, protected secret files, no shell or network permissions beyond requirements. Check SQLite file owner, ACLs, backup store, encryption and logging permissions. Restrict shell access to recovery operators (MFA).
- [ ] Complete non-destructive database migration and tested encrypted recovery, prepare offsite immutable copies and backup schedule. Verify keys recoverable independently. Choose documented RPO/RTO and exercise actual restore.
- [ ] Configure production environment values, provision administrator, verify HTTPS login and Secure, HttpOnly, SameSite cookie, logout and expired session, unchanged marketing page and booking form. Force HTTP-to-HTTPS at edge, test certificate renewal, TLS versions, HSTS and canonical origin behavior. Keep direct app port private. Avoid permissive CORS.
- [ ] Review DNS registrar MFA, least-privilege DNS API, DNSSEC where available, TLS certificate monitoring and correct public DNS. Restrict SSH/admin access and enforce host updates.
- [ ] Evaluate host/CDN WAF in logging mode first, tune OWASP managed rules for `/api/demos`, enforce request size and method restrictions. Use edge IP/global limits, IPv6 and distributed bot accounting, upstream DDoS mitigation and accessibility-friendly challenges as needed. Do not rely on in-process counters for multi-instance deployment. Keep proxy headers rewritten and never forward spoofed client headers.
- [ ] Deliver stdout JSON to access-controlled off-host log storage. Run `npm run security:monitor` with structured logs as input, route stderr alerts to on-call, monitor signal delivery and service outages externally. Ensure no proxy body/query/cookie logging and minimize access to IP-bearing edge logs. Monitor errors, rejected traffic, lead access and integrity. Exercise alert delivery.
- [ ] Run approved staging security tests, browser visual/booking regression, network TLS scan and independent ASVS review. Verify recovery and incident exercise on staging before accepting live PII. Reassess when auth, mail, calendar, calling or other backend features are introduced.

## Single-process limitations

Rate limits, sessions, MFA replay state and pseudonymous actors are process-local and reset on restart. Scale-out requires shared atomic rate limits and sessions or an externally managed MFA-enabled identity provider; the current implementation is for one process with private SQLite. Public registration is not exposed. The existing operator CLI has database deletion permission by design and is restricted by filesystem access. Encrypted fields and blind index hide lead contents from offline database readers who lack keys, but timestamps, references, record count and backup metadata remain observable. Application compromise with the active key can reveal data. No deployment, external integration, paid service, credential rotation or data retention deletion was performed.

An illustrative single-host reverse proxy configuration is provided at nginx.example.conf. It requires replacing the example origin and certificate paths, reviewing the network trust boundary, validating syntax, and receiving owner approval before deployment.
