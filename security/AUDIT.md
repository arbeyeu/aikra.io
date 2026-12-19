# Aikra security audit and threat model

Audit date: 2026-12-19. Scope: local Aikra.io source, included browser assets and dependencies, SQLite, the HTTP service, proposed administrative interface and local test instances. No public host or third-party system was tested. This is an engineering assessment, not an independent penetration-test certification or an assertion of ASVS compliance.

## Architecture and trust boundaries

- Anonymous browser -> same-origin Node HTTP(S) process -> SQLite `requests` table. The public form collects name, work email, seat range and preferred demo date. The simulated dialer runs in the browser with fictional data. No live phone, mail, AI or calendar integration exists.
- Administrator browser -> password and time-based authenticator login -> opaque session -> read-only, paginated leads endpoint. Role is assigned server-side. No public account enrollment, arbitrary account ID or password-reset endpoint is required for the existing marketing site. The administrator is provisioned locally by the operator.
- Operator -> CLI -> private local SQLite and encrypted snapshot tools. The operating-system account is a privileged boundary, including the existing deletion command. SQLite has no network listener or independent DB roles.
- Build pipeline -> npm lockfile -> bundled React/Three/ShaderGradient assets -> public browser. The bundle is browser-executed code, even though packages appear under devDependencies. The process serves an explicit asset list. Source, data, logs, environment and backups are outside that list.
- Production edge -> TLS reverse proxy on the same host or Node TLS -> process; secrets and data paths supplied out-of-band. No hosting, DNS, CI or cloud configuration was present in the supplied folder.

Threat actors include anonymous form spammers, malicious websites, compromised administrator credentials or browsers, hostile dependencies, privileged insiders and attackers with filesystem or deployment access. Assets include lead PII, admin credentials, encryption keys, session tokens, integrity of code and availability of the booking service. STRIDE threats are impersonation (MFA, sessions), tampering (parameterization, AEAD, integrity checks), repudiation (structured security events), disclosure (authorization, encryption, headers), denial of service (bounded rates, bodies and timeouts), and elevation of privilege (server-side role, no public enrollment). Edge-level flooding and compromised host administrators remain outside application controls.

## Findings and disposition

Severity is qualitative, based on exploitability and business impact in the intended deployment. Status refers to the local implementation and test evidence.

| ID | Severity | Original finding and evidence | Remediation / residual status |
|---|---|---|---|
| F01 | High | SQLite stored lead PII in plaintext; no encryption or backup tooling. | AES-256-GCM authenticated field encryption and HMAC lookup implemented. Existing plaintext database preserved; migrate a copy with operator-supplied key before production. Encrypted backup and recovery tested on synthetic data. **Production activation pending.** |
| F02 | High | Bare HTTP service defaulted to all interfaces; no production TLS guard or HSTS. | Loopback by default, TLS 1.2+ or explicit loopback proxy, production startup fails on missing HTTPS configuration, HSTS. Actual certificate, edge and DNS pending. |
| F03 | High | Public write API used one 60/min counter shared by all clients; no external bot mitigation. A single client could exhaust it. | Per-client bounded buckets, global admission bounds, timeouts, byte caps and alert rules; edge distributed limits and bot mitigation pending. Global limits can still deny service under high traffic. |
| F04 | Medium | Repeated email/date returned the original reference, permitting knowledge of prior submissions. | Same generic acceptance response for first and repeat; deduplication retained. Admin can view stored references. Tests confirm identical public responses. |
| F05 | Medium | No clickjacking header or frame-ancestors; permissive default CSP for unused resource classes. | Explicit restrictive CSP, frame-ancestors none, X-Frame-Options, CORP, COOP, Permissions-Policy, no-store. Header tests passed; visual browser test could not complete. |
| F06 | Medium | Untrusted JSON allowed extra fields, string-length rather than byte limit, arbitrary email characters and no strict Origin comparison. | Exact fields, format and UTF-8 validation, byte cap, per-route methods, same-origin checks. Tests cover malformed data, injection strings, extra properties, cross-origin and size. |
| F07 | Medium | Static assets were selected from all names present at startup; future inadvertent secret copy could become public. | Explicit type/asset map, regular-file checks, cached bytes, no arbitrary paths. Traversal, source and DB exposure tests pass. |
| F08 | Medium | No security telemetry or deployment integrity detection. | Structured privacy-safe events, bounded logs, runtime hash baseline and SQLite quick_check; executable alert rule processor. External log forwarding, retention and paging remain pending. |
| F09 | Medium | No safe administrative browser workflow. Existing CLI filesystem access was the only privileged route. | Read-only `/admin`, Argon2id, mandatory TOTP, rate limiting, hashed opaque session storage, idle/absolute expiry, logout, same-origin guard and authorization. No real credentials provisioned. |
| F10 | High (unverified) | No dependency advisory scan or CI gate; compiled dependencies are an attack surface. Advisory endpoint unavailable during audit. | CI test, lockfile/secrets checks, dependency audit, build, CycloneDX SBOM and CodeQL config added. **Known-CVE status unresolved** until connected CI/audit succeeds; source folder has no Git metadata/branch protection. |
| F11 | Medium | No retention, disclosure and incident response procedures. | Draft policies and recovery instructions supplied. Owner contact, retention approval, activation, operational exercise and review pending. |
| F12 | Low | Generic 500 responses existed but lacked security event recording and public API cache controls. | No-store, fixed public messages, categorized events. |

No confirmed Critical findings were identified in local scope. High risks remain pending where actual infrastructure, keys or advisory connectivity are required. No claim is made that all vulnerabilities have been found.

## OWASP Top 10 (2025) review

| Category | Assessment |
|---|---|
| A01 Broken Access Control | Protected lead reads and logout require admin session; origin constraints, explicit routes and asset deny tests. No public object lookup or user-supplied outbound URL. |
| A02 Security Misconfiguration | Headers and startup guards implemented; edge TLS, file permissions, secret scope and proxy settings require deployment validation. |
| A03 Software Supply Chain Failures | Lockfile integrity, registry checks, license inventory, SBOM, CI audit and CodeQL configured. Advisory network unavailable; branch policies and upstream review pending. |
| A04 Cryptographic Failures | Argon2id, random tokens, AES-GCM PII fields and backup archives, keyed deduplication, TLS guard. Existing plaintext, key lifecycle and filesystem encryption need deployment. |
| A05 Injection | Prepared queries, exact JSON object, no user-controlled shell or URL, textContent for leads; preview innerHTML interpolates bundled constants/state. CSP blocks inline scripts. |
| A06 Insecure Design | Trust boundaries, minimum role, no public account creation, limited booking flow. Anti-bot and distributed availability require edge. |
| A07 Authentication Failures | Admin password + TOTP, bounded attempts, single-use code within process, session expiration/revocation; production secret enrollment and recovery remain operator controls. |
| A08 Software or Data Integrity Failures | Runtime source/asset hashes, GCM integrity, lockfile/SBOM; trusted artifact signing and immutable deployment pending. |
| A09 Security Logging and Alerting Failures | Fixed event classifications, pseudonymous per-process actor, no submitted content, monitoring thresholds; off-host delivery pending. |
| A10 Mishandling Exceptional Conditions | Method checks, capped bytes, safe JSON errors, fail-closed production config, tested restore errors. Resource contention remains under load. |

## OWASP API Security Top 10 (2023)

API1 object access / API3 properties / API5 function authorization: public writes accept only four string fields; no public lead read or arbitrary ID route, admin role required for bounded lead listing. API2 authentication: admin MFA/session controls. API4 resources and API6 sensitive business flows: per-IP and aggregate caps, JSON limits, socket/header timeouts; edge controls pending. API7 SSRF: no inbound URL-triggered server HTTP client. API8 misconfiguration: same-origin, headers, TLS guard. API9 inventory: three admin API routes and one public API route explicitly documented. API10 unsafe API consumption: no backend external API integration. Frontend third-party code is bundled and addressed by supply chain review.

## Applicable ASVS 5.0 control families (selected verification)

| Control family | Evidence | Coverage limits |
|---|---|---|
| Encoding and sanitization, validation and business logic | Exact JSON types, validated calendar dates, prepared SQL, safe admin text rendering | Browser dynamic WebGL bundle review incomplete |
| Web frontend security | CSP, frame protections, same-origin, no client secrets | Browser full UI regression unverified |
| API and web service | Restriction by route/method, size/rate limits, generic error | Edge load, HTTP/2 and proxy malformed-input tests pending |
| Authentication, sessions, authorization | Argon2id, TOTP, role check, random hashed cookie tokens, logout | Single administrator, process-local sessions, operator recovery, no external IdP |
| Self-contained tokens / OAuth | Not applicable; server-side opaque sessions | Future SSO would require fresh review |
| Cryptography, secure communication, data protection | GCM, blind index, encrypted backup tested, TLS guard | Key custody, volume ACLs, TLS proxy/cert and real migration not verified |
| Configuration, secure architecture, logging and error handling | Startup guards, tested access failure, runtime integrity and logging | CI enforcement, alert routing, production runtime checks outstanding |

This review maps relevant requirements by control family; an exhaustive requirement-by-requirement ASVS level assessment and independent audit remain outstanding.

## Controlled testing and evidence

- Baseline `npm.cmd test`: 1 original suite/test passed against isolated temporary SQLite.
- Remediated `npm.cmd test`: 6 tests passed, covering seven marketing routes/assets, demo validation and deduplication, private file denial, CSP headers, same-origin, unauthorized lead access, wrong password, mandatory MFA and replay, session logout, Secure cookie attributes and idle expiry, byte limits, rate limit, denied administrative SQL, encrypted storage, migration and backup recovery, insecure production config rejection.
- `npm.cmd run security:check`: passed. Pattern-based source secret scan and lockfile checks only; no matching high-confidence secrets in scanned source. It cannot prove absence of secrets or discover historical commits; there is no Git history locally.
- `npm.cmd sbom --sbom-format cyclonedx --package-lock-only`: generated 46 components, including optional build-platform packages. Lockfile licenses are MIT/BSD-3-Clause. Existing notices cover Inter, Lucide, React, React DOM, Scheduler, Three and tslib; avatar/HDR asset permissions and complete bundled third-party notice review remain pending.
- `npm.cmd audit --json --fetch-retries=0 --fetch-timeout=10000`: failed to reach npm advisory endpoint. No zero-vulnerability claim. CI must block release on scan failure or High/Critical advisories.
- Headless Chrome and Edge launches failed in the local environment; no browser render result asserted. HTTP/functional tests ran successfully. No stress test, brute-force volume test, third-party or production penetration testing performed.

References: [OWASP Top 10 2025](https://owasp.org/projects/top-ten/), [OWASP API Security Top 10 2023](https://owasp.org/www-project-api-security/), [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/).

- Build: npm run build succeeded and regenerated the gradient bundle. The monitor emitted a Critical alert for a synthetic integrity_changed event. Verified original local SQLite still contains one lead using a read-only count.
