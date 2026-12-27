import { HttpError, limiter, validateDemo } from '../security.js';

const backend = 'https://aikra-production.up.railway.app';
const headers = { 'Cache-Control': 'no-store' };
const allow = limiter();
const fail = (status, error) => Response.json({ error }, { status, headers });
const limited = () => Response.json({ error: 'Please wait a minute before retrying.' },
  { status: 429, headers: { ...headers, 'Retry-After': '60' } });

/** @param {Request} request */
async function readBody(request) {
  const limit = 4096;
  if (Number(request.headers.get('content-length')) > limit) throw new HttpError(413, 'Request too large.');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'Missing request.');
  const body = new Uint8Array(limit);
  let length = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (length + value.byteLength > limit) {
      void reader.cancel().catch(() => {});
      throw new HttpError(413, 'Request too large.');
    }
    body.set(value, length);
    length += value.byteLength;
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body.subarray(0, length)));
}

/** @param {Request} request */
export async function POST(request) {
  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  if ((origin && origin !== new URL(request.url).origin) || (site && site !== 'same-origin')) {
    return fail(403, 'Invalid origin.');
  }
  // Vercel overwrites x-real-ip. This per-instance guard supplements the storage service limit.
  if (!allow(request.headers.get('x-real-ip') || 'unknown', 10, 60000)) return limited();
  const type = request.headers.get('content-type') || '';
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(type) || request.headers.has('content-encoding')) {
    return fail(415, 'Expected JSON.');
  }

  let fields;
  try {
    fields = validateDemo(await readBody(request));
  } catch (error) {
    return error instanceof HttpError ? fail(error.status, error.message) : fail(400, 'Invalid request.');
  }
  try {
    // Keep four-field requests compatible during a rolling Railway deployment.
    const { handoff, ...legacy } = fields;
    const result = await fetch(backend + '/api/demos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: backend },
      body: JSON.stringify(handoff ? fields : legacy),
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
    });
    if (result.status === 400 && (handoff || !fields.date)) {
      return fail(400, 'The booking service is updating. Please choose a date and leave the task blank, or try again shortly.');
    }
    if (result.status === 429) return limited();
    if (result.status === 200 && (await result.json())?.accepted === true) {
      return Response.json({ accepted: true }, { headers });
    }
  } catch {
    // Keep upstream details and personal data out of public responses.
  }
  return fail(502, 'Could not confirm your request. Please try again shortly.');
}
