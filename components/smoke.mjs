import assert from 'node:assert/strict';
import { pagePaths } from '../pages.js';

const revision = process.env.GITHUB_SHA;
const request = (url, options) => fetch(url, { signal: AbortSignal.timeout(10000), redirect: 'manual', ...options });

export async function checkProduction(address) {
  const url = new URL(address);
  assert.equal(url.protocol, 'https:');
  const origin = url.origin;
  console.log('Checking deployment', origin);
  const home = await request(origin);
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /AIKRA — Managed AI employees/);
  const canonical = html.match(/<link rel="canonical" href="(https:\/\/[a-z0-9.-]+)\/">/i)?.[1];
  const live = canonical || origin;
  console.log('Checking production', live);
  assert.ok(new URL(live).hostname.endsWith('.vercel.app') || /^https:\/\/(www\.)?aikra\.io$/.test(live) || live === origin);
  if (revision) assert.ok(html.includes('name="revision" content="' + revision + '"'), 'Stale deployment');
  for (const path of pagePaths) {
    const page = await request(live + path);
    assert.equal(page.status, 200, path);
    assert.match(page.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);
    const markup = await page.text();
    assert.match(markup, /<title>.*AIKRA/);
    if (revision) assert.ok(markup.includes('name="revision" content="' + revision + '"'), 'Stale deployment at ' + path);
  }
  for (const path of ['/workforce.css', '/workspace.js', '/sculpture.js', '/intelligence.webp', '/sunrise.webp', '/style.css', '/app.js', '/motion.js', '/icons.svg', '/inter.woff2', '/terrain.webp', '/share.jpg', '/12.jpg', '/32.jpg', '/44.jpg']) {
    const file = await request(live + path, { method: 'HEAD' });
    assert.equal(file.status, 200, path);
    if (path.endsWith('.jpg')) assert.match(file.headers.get('content-type') || '', /^image\/jpeg\b/, path);
  }
  const admin = await request(live + '/admin');
  assert.equal(admin.headers.get('location'), 'https://aikra-production.up.railway.app/admin');
  const empty = await request(live + '/api/demos', {
    method: 'POST', headers: { 'content-type': 'application/json', origin: live }, body: '{}',
  });
  assert.equal(empty.status, 400);
  assert.equal((await empty.json()).error, 'Complete all fields.');
  const health = await request('https://aikra-production.up.railway.app/health');
  assert.equal(await health.text(), 'OK');
  console.log('Production smoke checks passed', live);
}

if (import.meta.main) await checkProduction(process.argv[2]);
