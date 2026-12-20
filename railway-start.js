import { createServer, request } from 'node:http';
import { chmodSync, chownSync, lstatSync, mkdirSync } from 'node:fs';
import { isIP } from 'node:net';
import { isAbsolute, join } from 'node:path';
import { config } from './security.js';
import { makeServer } from './server.js';

const publicDomain = process.env.RAILWAY_PUBLIC_DOMAIN;
const port = Number(process.env.PORT || 8080);
const volume = process.env.RAILWAY_VOLUME_MOUNT_PATH;

if (!volume || !isAbsolute(volume) || !lstatSync(volume).isDirectory()) {
  throw new Error('Attach a Railway persistent volume at /data before deployment');
}
const dbDirectory = join(volume, 'aikra');
const dbFile = join(dbDirectory, 'aikra.db');
if (process.env.AIKRA_DB && process.env.AIKRA_DB !== dbFile) throw new Error('Database path must be on the persistent volume');
if (!process.env.AIKRA_ORIGIN && !publicDomain) {
  throw new Error('Generate a Railway public domain before deployment');
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Invalid Railway PORT');
}

const cfg = config({
  ...process.env,
  NODE_ENV: 'production',
  AIKRA_ORIGIN: process.env.AIKRA_ORIGIN || `https://${publicDomain}`,
  AIKRA_TRUST_PROXY: '1',
  HOST: '127.0.0.1',
});
if (cfg.tls) throw new Error('Railway terminates public HTTPS');

process.umask(0o077);
mkdirSync(dbDirectory, { mode: 0o700, recursive: true });
if (!lstatSync(dbDirectory).isDirectory()) throw new Error('Invalid private data directory');
if (process.getuid?.() === 0) {
  chownSync(dbDirectory, 1000, 1000);
  process.setgroups([]);
  process.setgid(1000);
  process.setuid(1000);
}
chmodSync(dbDirectory, 0o700);

const app = makeServer(dbFile, cfg);
app.listen(0, '127.0.0.1', () => {
  const address = app.address();
  if (!address || typeof address === 'string') throw new Error('Loopback listener unavailable');
  const appPort = address.port;
  const edge = createServer({ maxHeaderSize: 8192, requestTimeout: 15000, headersTimeout: 10000 }, (req, res) => {
    const host = req.headers.host;
    if (req.method === 'GET' && req.url === '/health' && (host === 'healthcheck.railway.app' || host === cfg.origin.host)) {
      res.writeHead(200, { 'Cache-Control': 'no-store' });
      res.end('OK');
      return;
    }
    const client = req.headers['x-real-ip'];
    if (host !== cfg.origin.host || req.headers['x-forwarded-proto'] !== 'https' || typeof client !== 'string' || !isIP(client) || !/^\/[\x21-\x7E]*$/.test(req.url)) {
      res.writeHead(400);
      res.end('Invalid request.');
      return;
    }

    // Preserve only the headers the application uses, and pass the Railway edge's client IP to the loopback listener.
    const headers = { host: cfg.origin.host, 'x-real-ip': client };
    for (const name of ['content-type', 'content-length', 'content-encoding', 'origin', 'sec-fetch-site', 'cookie']) {
      if (req.headers[name] !== undefined) headers[name] = req.headers[name];
    }
    const upstream = request({ hostname: '127.0.0.1', port: appPort, method: req.method, path: req.url, headers }, response => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
      response.on('error', () => res.destroy());
    });
    upstream.on('error', () => {
      if (res.headersSent) res.destroy();
      else { res.writeHead(502); res.end('Service unavailable.'); }
    });
    req.on('aborted', () => upstream.destroy());
    res.on('close', () => { if (!res.writableFinished) upstream.destroy(); });
    req.pipe(upstream);
  });
  edge.listen(port, '0.0.0.0', () => console.log('Aikra Railway service ready'));
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, () => edge.close(() => app.close(() => process.exit(0))));
  }
});
