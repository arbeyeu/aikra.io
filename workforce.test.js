import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { page } from './pages.js';
import { workforceAssets } from './assets.js';
import { makeServer } from './server.js';
import { validateDemo } from './security.js';
import { database, listRequests, storeRequest } from './db.js';

test('the workforce page exposes the full catalogue, examples and review boundaries', () => {
  const html = page('/');
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['dashboard', 'about', 'employees', 'platform', 'usage', 'technology', 'sources', 'solutions', 'process', 'security', 'stories', 'integrations', 'pricing', 'faq', 'contact']) {
    assert.ok(ids.includes(id), id);
  }
  assert.match(html, /Demo workspace/);
  assert.match(html, /role concepts/);
  assert.match(html, /Request deployment/);
  assert.match(html, /Fictional handoff notes/);
  assert.match(html, /data-pick="ORION"/);
  assert.match(html, /data-mode="Automatic"/);
  assert.match(html, /name="handoff"/);
  assert.equal(html.match(/class="advance"/g)?.length, 7);
  assert.doesNotMatch(html, /COSMOQ|AIKRAIO(?!\.vercel)|trial\/|<iframe/i);
  for (const [selector, count] of [
    [/id="kinetic"/g, 1],
    [/data-direction="-?1"/g, 2],
    [/class="motion-toggle"/g, 1],
    [/class="benefit surface"/g, 6],
    [/class="employee surface"/g, 9],
    [/class="stage"/g, 3],
    [/class="plan surface"/g, 3],
    [/aria-controls="solution-\d"/g, 7],
  ]) assert.equal(html.match(selector)?.length, count);
  assert.match(html, /class="water" aria-hidden="true"/);
  assert.match(html, /class="atmosphere" aria-hidden="true"/);
  for (const [, target] of html.matchAll(/aria-controls="([^"]+)"/g)) assert.ok(ids.includes(target));
});

test('the public server returns all new assets with correct MIME types', async t => {
  const server = makeServer(':memory:');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  for (const [file, mime] of Object.entries(workforceAssets)) {
    const response = await fetch(base + '/' + file);
    assert.equal(response.status, 200, file);
    assert.equal(response.headers.get('content-type').split(';')[0], mime, file);
    assert.ok((await response.arrayBuffer()).byteLength > 0);
  }
});

test('consultation notes are optional, validated and encrypted with the request', t => {
  const key = randomBytes(32).toString('hex');
  const db = database(':memory:', key);
  t.after(() => db.close());
  const contact = { name: 'Alex Example', email: 'alex@example.test', size: '1–5' };
  const legacy = validateDemo({ ...contact, date: '2099-01-02' });
  const handoff = 'NEXUS · Prepare weekly briefs';
  const request = validateDemo({ ...contact, handoff });
  assert.equal(legacy.handoff, '');
  assert.equal(request.date, '');
  assert.throws(() => validateDemo({ ...contact, handoff: 'x'.repeat(501) }));
  assert.throws(() => validateDemo({ ...contact, handoff: [] }));
  storeRequest(db, key, { ...request, id: 'first' });
  storeRequest(db, key, { ...request, id: 'second', handoff: 'Duplicate' });
  assert.notEqual(db.prepare('SELECT handoff FROM requests').get().handoff, handoff);
  const rows = listRequests(db, key);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].handoff, handoff);
});
