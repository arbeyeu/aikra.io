# AIKRA

The public site presents a managed AI employee service. The existing Node server renders the marketing pages, accepts consultation requests and protects an administrator inbox. The Vercel build exports the same pages and proxies the consultation endpoint to Railway.

## Start a local review

Use Node 24.13 or later in the Node 24 series. Run these commands in the directory containing package.json.

    npm run preview

On Windows PowerShell, use `npm.cmd run preview` if script execution is restricted. Open http://127.0.0.1:4173. The review server binds to the loopback address and keeps synthetic requests only in memory. Stop it with Ctrl+C. Set REVIEW_PORT to choose another port.

The graphite review uses http://127.0.0.1:4175/ so the previous demo can stay open. To restart it from PowerShell, run the following from this folder.

  $env:REVIEW_PORT = '4175'
  npm.cmd run preview

Use the arrows beside the sculpture in AI Employees to cycle through nine employee concepts. The play and pause control respects the system motion setting at first load and lets visitors opt in for the current visit. A manual pause is saved in local storage. On slower devices the animation switches from redrawing individual surfaces to rotating the rendered sculpture. The same controls work with motion off.

## Development and production builds

    npm ci --include=dev --ignore-scripts
    npm run dev
    npm test
    npm run security:check
    npm run build

The web server and static exporter use Node built-ins. The browser dependencies are checked in, so a preview and build also work without installing the optional shader toolchain. `npm start` starts the regular server on port 3000 with local SQLite storage by default. The watch command uses the same storage. Use only test data for development.

Both build scripts produce the seven public pages, assets, sitemap and robots file in `dist`. Vercel also needs the repository's `api/demos.js` and `vercel.json`. Serving dist alone will not provide the request API. Dockerfile and railway-start.js provide the separate backend entry point. No deployment is part of local review.

## Product boundaries

- The workforce dashboard, role profiles, workflow previews, account setup and deployment simulations use fictional examples. Only the consultation form sends information. No customer sign-in, agent execution or external app authorization occurs on the marketing pages.
- The catalogue offers reception, lead research, email assistance and operations as custom services. The nine named employees describe possible roles. Pricing examples require quotes.
- The sample carousel uses labeled fictional handoff notes. The testimonials collection in workforce.js is empty. Add only reviewed, permissioned quotes and attribution as trusted editorial content.
- The integrations panel distinguishes the form and admin inbox from potential external connections. The private receptionist trial is outside the public application.

## Files and assets

| Files | Responsibility |
| --- | --- |
| pages.js, workforce.js | Public routes, metadata, shared navigation, consultation form, reusable marketing sections and demo content |
| public/app.js, public/workspace.js | Mobile menu, tabs, form state, dashboard charts, sample browser and local workflow interactions |
| public/style.css, public/workforce.css | Responsive layouts, black space, white stars and silver horizon, desktop glass and water reflections |
| public/motion.js, public/motion.css | GSAP, ScrollTrigger, native scrolling, pointer tilt, scroll reveals, SVG motion, pause and reduced motion |
| public/sculpture.js | Nine procedural 3D paths, projection, role transitions and adaptive rendering |
| graphics.js, public/admin.css | Service artwork and admin styling |
| public/sunrise.webp, public/intelligence.webp, public/share.jpg | Original generated artwork, optimized WebP sources and a social preview composed from the website |
| public/control.svg, public/flexibility.svg, public/intelligence.svg, public/velocity.svg | Editable illustrations adapted from AIKRA-source.zip, animated via CSS |
| assets.js, server.js, components/vercel.mjs, Dockerfile | Shared asset allowlist, static export and backend packaging |
| db.js, security.js, public/admin.js, server.js | Existing optional consultation notes, encryption, access control and protected request review |
| components/review.mjs, package.json | Isolated local review command |
| workforce.test.js, vercel.test.js, components/smoke.mjs | Marketing, request, asset and release checks |

## Browser dependencies

The site uses local files with the existing same-origin content security policy. No external scripts or fonts are needed. The ZIP provided the layout concept, four SVGs, sample content and animation patterns. The 20-page visual brief informed a second design pass. The page implements original motion and graphics without embedding reference screenshots.

- Bootstrap Grid 5.3.3 in public/bootstrap-grid.min.css from [twbs/bootstrap](https://github.com/twbs/bootstrap/tree/v5.3.3). See licenses/bootstrap.txt.
- GSAP and ScrollTrigger 3.13.0 in public/gsap.min.js and public/ScrollTrigger.min.js from [GreenSock](https://github.com/greensock/GSAP/tree/3.13.0/dist). Keep the distribution notices and review the [GSAP Standard License](https://gsap.com/standard-license/).
- Lenis 1.3.23 is retained in public/lenis.min.js from the npm distribution. The page now uses native scrolling and does not load it. See licenses/lenis.txt and [Lenis](https://github.com/darkroomengineering/lenis).
- The original AIKRA mark, Inter and Lucide sprite remain in public. See licenses/inter.txt and licenses/lucide-static.txt.
- The optional Three.js shader toolchain stays separate. `npm run build:gradient` rebuilds that legacy experiment. The production UI uses CSS, Canvas and SVG without a WebGL requirement.

## Review and data boundaries

- Test with synthetic data locally. The server tests use a temporary database. Vercel function tests mock the upstream service. The production smoke test runs only on a main push to the existing repository.
- The preview uses the existing /api/demos route. A valid submission on Vercel reaches the real Railway request store. Do not submit preview tests there. During a rolling deployment the proxy supports older four-field requests. A rejection of an optional task or missing date prompts the visitor to retry, preserving the form. The storage service adds a nullable handoff column on startup, encrypts new notes with the other request fields, and accepts both the older payload and the new optional date and handoff.
- Successful submission means the request was accepted for review. Email and date identify duplicates, including repeated requests without a date. The first request is kept. There is no automatic invitation or confirmed appointment. The operator can review or remove records with the existing protected tools.
- Keep secrets, encryption and administrator access on Railway. Vercel needs no application secrets. The per-instance proxy limit supplements upstream limits. Keep the public domain and existing project settings unchanged for review.
- Before launch, verify the public privacy contact and retention process with the operator. Check Safari, preview redirects, the social image and the production canonical URL. Preview builds specify noindex. The new share image will only be available at the canonical domain after an approved production release.

## Future client work

Keep each client implementation separate from this website. Isolate tenant knowledge, permissions and credentials. Agree on permitted tools, approvals and escalation rules before connecting a sandbox. Test idempotent queued actions, budget limits, failures and recovery with synthetic fixtures. Require approval before deployment and define audit, retention, monitoring and reporting responsibilities. Keep client calendars separate from consultation requests.

## Security hardening and lead administration

The application now defaults to loopback and supports a read-only administrator dashboard at `/admin` protected by a provisioned password and authenticator code. Run `npm.cmd run requests` on Windows or `npm run requests` on other shells for local CLI access. After reading the configuration guidance, use `npm run admin:provision` in a private terminal to enroll a new administrator. Production requires a canonical HTTPS origin, TLS, encrypted lead storage, administrator MFA and a verified disclosure contact. The existing local database is preserved; migrate a private copy before use with a new encryption key.

- [Security audit and threat model](security/AUDIT.md)
- [Deployment checklist, lead access, configuration and recovery](security/DEPLOYMENT.md)
- [Incident response, monitoring, privacy and disclosure policies](security/OPERATIONS.md)

Run `npm test` and `npm run security:check` for local regression checks. The dependency advisory service must be reachable for `npm audit --audit-level=high`. CI configurations and an SBOM are included. Live infrastructure and external alert routing require operator configuration.
