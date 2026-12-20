import { test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { checkProduction } from './components/smoke.mjs';

// Run after a push to production. Local and pull request tests stay offline.
const { GITHUB_EVENT_NAME, GITHUB_REF, GITHUB_REPOSITORY, GITHUB_SHA } = process.env;
const production = GITHUB_EVENT_NAME === 'push' && GITHUB_REF === 'refs/heads/main' &&
    GITHUB_REPOSITORY === 'arbeyeu/aikra.io' && GITHUB_SHA;

test('the public site serves this revision on Vercel', { timeout: 180000, skip: !production }, async t => {
  let identified = false;
  const origins = new Set(['https://aikra.vercel.app', 'https://aikraio.vercel.app']);
  const deployments = 'https://api.github.com/repos/arbeyeu/aikra.io/deployments';
  const get = url => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(6000) });
  // Check the alias and the production URL published by the Vercel GitHub app.
  for (let attempt = 0; attempt < 12; attempt++) {
    if (attempt % 3 === 0) {
      try {
        const list = await get(deployments + '?sha=' + GITHUB_SHA);
        const entry = list.ok && (await list.json()).find(d => d.creator?.login === 'vercel[bot]' && d.environment === 'Production');
        if (entry) {
          const statuses = await get(deployments + '/' + entry.id + '/statuses');
          const [latest] = statuses.ok ? await statuses.json() : [];
          if (latest?.environment_url && latest.state === 'success') {
            const url = new URL(latest.environment_url);
            if (url.protocol === 'https:' && url.hostname.endsWith('.vercel.app')) origins.add(url.origin);
          }
        }
      } catch { console.log('Deployment metadata unavailable, checking the alias.'); }
    }
    for (const origin of origins) {
      const page = await get(origin).catch(() => null);
      if (attempt % 3 === 0) console.log('Production candidate', origin, page?.status);
      if (!page?.ok) continue;
      const html = await page.text();
      if (html.includes('Aikra — AI dialer')) identified = true;
      if (html.includes('name="revision" content="' + GITHUB_SHA + '"')) {
        await checkProduction(origin);
        return;
      }
    }
    await wait(5000);
  }
  if (!identified) return t.skip('No accessible Aikra production URL. Run components/smoke.mjs with the Vercel domain.');
  throw new Error('The production domain is serving an older revision.');
});
