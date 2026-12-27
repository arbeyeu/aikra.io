import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POST } from './api/demos.js';
import { page, pagePaths } from './pages.js';
import { redirects, sitemap } from './pages.js';
import { readFileSync } from 'node:fs';

const origin = 'https://example.test';
const demo = { name: ' Person Example ', email: 'TEST@example.com', size: '1–5', date: '2099-02-28' };
const send = (body, headers = {}) => POST(new Request(origin + '/api/demos', {
  method: 'POST', body, headers: { 'content-type': 'application/json', origin, ...headers },
}));

test('Vercel rejects malformed or cross-site requests before forwarding', async t => {
  const upstream = t.mock.method(globalThis, 'fetch', () => { throw Error('Unexpected fetch'); });
  for (const [body, headers, status] of [
    ['{}', { origin: 'https://other.test' }, 403],
    ['{}', { 'sec-fetch-site': 'cross-site' }, 403],
    ['{}', { 'content-type': 'text/plain' }, 415],
    ['{}', { 'content-encoding': 'gzip' }, 415],
    ['{}', { 'content-length': '4097' }, 413],
    ['é'.repeat(2049), {}, 413],
    ['{', {}, 400],
    [JSON.stringify({ ...demo, date: '2099-02-29' }), {}, 400],
    [JSON.stringify({ ...demo, extra: 'x' }), {}, 400],
    [JSON.stringify({ ...demo, handoff: 'x'.repeat(501) }), {}, 400],
    [JSON.stringify({ ...demo, email: 'bad.@example.com' }), {}, 400],
  ]) assert.equal((await send(body, headers)).status, status);
  assert.equal(upstream.mock.callCount(), 0);
});

test('a rolling backend update never silently drops a task or resubmits a rejected request', async t => {
  const upstream = t.mock.method(globalThis, 'fetch', async () => Response.json({}, { status: 400 }));
  const response = await send(JSON.stringify({ ...demo, date: '', handoff: 'Prepare the report' }));
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /choose a date/);
  assert.equal(upstream.mock.callCount(), 1);
  assert.equal(JSON.parse(upstream.mock.calls[0].arguments[1].body).handoff, 'Prepare the report');
});

test('Vercel only forwards validated fields and requires an explicit acceptance', async t => {
  const results = [
    Response.json({ accepted: true, private: 'filtered' }),
    Response.json({ error: 'filtered' }),
    new Response('offline', { status: 503 }),
    Response.json({}, { status: 429 }),
  ];
  const upstream = t.mock.method(globalThis, 'fetch', async () => results.shift());
  const book = () => send(JSON.stringify(demo), { 'x-real-ip': '192.0.2.1', cookie: 'example=test' });
  const answer = await book();
  assert.equal(answer.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await answer.json(), { accepted: true });
  const [url, options] = upstream.mock.calls[0].arguments;
  assert.equal(url, 'https://aikra-production.up.railway.app/api/demos');
  assert.equal(options.redirect, 'error');
  assert.deepEqual(Object.keys(options.headers), ['Content-Type', 'Origin']);
  assert.deepEqual(JSON.parse(options.body), { ...demo, name: 'Person Example', email: 'test@example.com' });
  for (const status of [502, 502, 429, 502]) {
    const response = await book();
    assert.equal(response.status, status);
    assert.doesNotMatch(await response.text(), /filtered|offline/);
  }
});

test('Vercel limits bursts per client', async () => {
  const attempt = ip => send('{}', { 'x-real-ip': ip });
  for (let i = 0; i < 10; i++) assert.equal((await attempt('192.0.2.2')).status, 400);
  const response = await attempt('192.0.2.2');
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('retry-after'), '60');
  assert.equal((await attempt('192.0.2.3')).status, 400);
});

test('all public routes, icons and service links resolve', () => {
  const icons = readFileSync('public/icons.svg', 'utf8');
  const routes = JSON.parse(readFileSync('vercel.json', 'utf8')).redirects;
  assert.ok(pagePaths.includes('/services'));
  assert.equal(page('/pricing'), null);
  assert.ok(!routes.some(route => route.source === '/pricing'));
  for (const slug of ['receptionist','lead-generation','email-automation','operations-management']) {
    assert.ok(page('/services').includes('href="/' + slug + '"'));
    assert.ok(page('/' + slug).includes('href="/services"'));
  }
  for (const [source, destination] of redirects) {
    assert.ok(routes.some(r => r.source === source && r.destination === destination && r.permanent));
    const [path, hash] = destination.split('#');
    assert.ok(page(path));
    if (hash) assert.ok(page(path).includes('id="' + hash + '"'));
  }
  for (const path of pagePaths) {
    const html = page(path);
    assert.ok(sitemap.includes('<loc>https://aikraio.vercel.app' + path + '</loc>'));
    assert.ok(html.includes('rel="canonical" href="https://aikraio.vercel.app' + path + '"'));
    assert.doesNotMatch(html, /dialer|copilot|calling seats|data-action=|<iframe/i);
    assert.equal(html.match(/<h1>/g)?.length, 1);
    const profiles = new Set(['https://x.com/aikraao', 'https://www.linkedin.com/in/aikra-io-807863457/']);
    for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
      const url = new URL(href, origin + path);
      if (profiles.delete(href)) continue;
      if (url.href === 'https://aikraio.vercel.app/.well-known/security.txt') continue;
      assert.equal(url.origin, origin);
      assert.ok(pagePaths.includes(url.pathname), href);
      if (url.hash) assert.ok(page(url.pathname).includes('id="' + url.hash.slice(1) + '"'), href);
    }
    assert.equal(profiles.size, 0, 'Missing social profile on ' + path);
    for (const [, icon] of html.matchAll(/icons\.svg#([^"]+)"/g)) assert.ok(icons.includes('id="' + icon + '"'), icon);
    assert.match(html, /<form method="post" action="\/api\/demos">/);
  }
});
