# Aikra.io • Phase 1

Open the extracted **aikra.io** folder directly in Antigravity. Select the folder that contains package.json. Use Node.js 24 LTS (24.13.0 or later). No package installs or API keys are needed.

    npm test
    npm start

Visit http://localhost:3000. Use npm run dev for server watch mode. Set HOST=127.0.0.1 for loopback-only access. PORT defaults to 3000.

## Vercel

Run `npm ci --include=dev --ignore-scripts` then `npm run build:vercel` on Node 24. The production build compiles the shader, renders seven routes and copies public assets to dist. Vercel serves the pages and runs api/demos.js. The function validates submissions and forwards only four fields to the existing Railway service. Its in-memory throttle is per instance. Railway also enforces its own limits and may see several users sharing one egress IP.

Keep the encryption key, MFA credentials, database and session management on Railway. The /admin link redirects there. Vercel needs no application secrets. Test using synthetic details only. Neither the dialer nor the form places calls, books appointments or sends email.

After publishing, run `node components/smoke.mjs https://YOUR-PRODUCTION-DOMAIN` with the canonical HTTPS URL from the Vercel project. This checks the seven routes, static assets, admin redirect, Railway health and form validation with an empty payload that cannot save a request.

## Explore the preview

Open Try the dialer, choose a mode and start a sample call. Pick an objection, end the call and save a result. Analytics reflects the current tab's session. Try a Do not call result and return to the dialer to see the suppression. Reset demo clears the session. None of this uses real phone numbers, AI, contact uploads, microphone access or messaging.

The demo request API accepts sample data. It stores the first submission per email and preferred date in data/aikra.db. No outbound emails or calendar invites. Run npm run requests to list records locally or npm run requests -- delete REQUEST_ID to remove one. Never commit the database. Use sample data only.

## Source map

- pages.js renders the seven marketing routes including pricing and privacy.
- public/app.js runs the simulated workspace and form.
- public/style.css contains responsive layout and motion.
- public/a.svg and public/a-dark.svg are the original A symbol for dark and light backgrounds.
- server.js handles static assets, routing and the demo API. db.js manages SQLite.
- server.test.js exercises the service against a temporary database.

The layout takes inspiration from the public Arion Framer template. The background uses ShaderGradient’s waterPlane preset. Inter and Lucide licenses are included. Fictional contacts use initials.

## Before production

Decide the legal entity, domain, market, contact channel, approved product claims and pricing. Replace preview language. Configure TLS, persistent private storage, encrypted backups, retention, access controls, per-user throttling, privacy and abuse review, calendar integration and transactional email. The server applies per-client and global limits and a UTC date floor. Review provider terms and jurisdiction-specific calling rules before live calling. No live compliance checks are implemented.

## Motion and illustrations

The hero and closing banner use the supplied waterPlane settings in components/background.js. ShaderGradient, Three.js, React and React Three Fiber are bundled in public/gradient.js. City lighting is local in public/city.hdr from https://ruucm.github.io/shadergradient/ui@0.0.0/assets/hdr/city.hdr.

Playback uses the 10 fps preset while the section is visible. Both the shader and its local fallback drift and respond to pointer movement. The hero control pauses both sections. On software-rendered or WebGL2-disabled devices, a local frame of the preset moves using CSS. The background respects reduced motion by default. The pause preference is saved locally. The project includes the compiled bundle. To rebuild after editing the component, run npm ci then npm run build.

## Security hardening and lead administration

The application now defaults to loopback and supports a read-only administrator dashboard at `/admin` protected by a provisioned password and authenticator code. Run `npm.cmd run requests` on Windows or `npm run requests` on other shells for local CLI access. After reading the configuration guidance, use `npm run admin:provision` in a private terminal to enroll a new administrator. Production requires a canonical HTTPS origin, TLS, encrypted lead storage, administrator MFA and a verified disclosure contact. The existing local database is preserved; migrate a private copy before use with a new encryption key.

- [Security audit and threat model](security/AUDIT.md)
- [Deployment checklist, lead access, configuration and recovery](security/DEPLOYMENT.md)
- [Incident response, monitoring, privacy and disclosure policies](security/OPERATIONS.md)

Run `npm test` and `npm run security:check` for local regression checks. The dependency advisory service must be reachable for `npm audit --audit-level=high`. CI configurations and an SBOM are included. Live infrastructure and external alert routing require operator configuration.
