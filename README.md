# Aikra

A marketing site for managed AI engineering services. The homepage links to four service pages and a privacy notice. All example people, records and workflows are fictional. Jessica is a reception service concept. There is no active agent, calling, email, CRM connection or appointment scheduling here.

## Run locally

Use Node 24.13 or later in the Node 24 series. The web server uses Node built-ins.

    npm start
    npm test
    npm run security:check
    npm run build:vercel

Open http://127.0.0.1:3000. Use npm run dev to watch the server. The two build commands, npm run build and npm run build:vercel, produce the same static output in dist. The legacy shader is optional and unused by the website. Rebuilding it separately requires npm ci --include=dev --ignore-scripts and npm run build:gradient.

## Review and data boundaries

- Test with synthetic data locally. The server tests use a temporary database. Vercel function tests mock the upstream service. The production smoke test runs only on a main push to the existing repository.
- The preview uses the existing /api/demos route. A valid submission on Vercel reaches the real Railway request store. Do not submit preview tests there. Only name, email, team size and preferred date are accepted. Adding a service field requires a coordinated storage, admin, privacy and validation change on Railway first.
- Successful submission means the request was accepted for review. Email and date identify duplicates. The first request is kept. There is no automatic invitation or confirmed appointment. The operator can review or remove records with the existing protected tools.
- Keep secrets, encryption and administrator access on Railway. Vercel needs no application secrets. The per-instance proxy limit supplements upstream limits. Keep the public domain and existing project settings unchanged for review.
- Before launch, verify the public privacy contact and retention process with the operator. Check Safari, preview redirects, the social image and the production canonical URL. Preview builds specify noindex. The new share image will only be available at the canonical domain after an approved production release.

## Design and maintenance

Pages and metadata live in pages.js. The static illustrations in graphics.js use original SVG and HTML. The browser modules under public handle navigation, the consultation dialog and motion preferences. The server and vercel.json both map retired links to the relevant sections. Tests check the mappings together.

The original Aikra mark, Inter font (SIL OFL) and Lucide icons (ISC and included MIT attribution) remain. See licenses for notices. The terrain and social artwork were created for this redesign. No new packages, templates, external fonts or third-party scripts are loaded.

Design references included [Cosmoq](https://cosmoq.framer.website/) for section pacing, [Lindy](https://www.lindy.ai/) for role discovery, [Relevance AI](https://relevanceai.com/workforce) for workflow steps and [11x](https://www.11x.ai/) for use cases. The examples show deliverables with a human decision point.

Reviewed upstream implementations, all MIT licensed. No upstream component code was imported.

- [shadcn dialog](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/dialog.tsx) uses React and Radix. The existing native dialog handles focus and Escape without hydration.
- [Magic UI bento](https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/bento-grid.tsx) separates background and link layers. CSS Grid and a single semantic link per tile fit the server-rendered site.
- [Motion](https://github.com/motiondivision/motion/blob/main/packages/framer-motion/src/utils/reduced-motion/use-reduced-motion.ts) responds to system preferences. CSS and matchMedia cover this small set of transitions.
- [Liquid Glass](https://github.com/rdev/liquid-glass-react/blob/main/src/index.tsx) uses a shader displacement map. Its smaller maintenance history and uneven filter support favor CSS with an opaque fallback. Avoiding extra libraries keeps these visual effects independent of external release and security updates.

## Future client work

Keep each client implementation separate from this website. Isolate tenant knowledge, permissions and credentials. Agree on permitted tools, approvals and escalation rules before connecting a sandbox. Test idempotent queued actions, budget limits, failures and recovery with synthetic fixtures. Require approval before deployment and define audit, retention, monitoring and reporting responsibilities. Keep client calendars separate from consultation requests.

## Security hardening and lead administration

The application now defaults to loopback and supports a read-only administrator dashboard at `/admin` protected by a provisioned password and authenticator code. Run `npm.cmd run requests` on Windows or `npm run requests` on other shells for local CLI access. After reading the configuration guidance, use `npm run admin:provision` in a private terminal to enroll a new administrator. Production requires a canonical HTTPS origin, TLS, encrypted lead storage, administrator MFA and a verified disclosure contact. The existing local database is preserved; migrate a private copy before use with a new encryption key.

- [Security audit and threat model](security/AUDIT.md)
- [Deployment checklist, lead access, configuration and recovery](security/DEPLOYMENT.md)
- [Incident response, monitoring, privacy and disclosure policies](security/OPERATIONS.md)

Run `npm test` and `npm run security:check` for local regression checks. The dependency advisory service must be reachable for `npm audit --audit-level=high`. CI configurations and an SBOM are included. Live infrastructure and external alert routing require operator configuration.
