import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { page, pagePaths } from '../pages.js';
import { buildGradient } from './build.mjs';
import { fileURLToPath } from 'node:url';

const output = new URL('../dist/', import.meta.url);
await mkdir(output, { recursive: true });
await buildGradient(fileURLToPath(new URL('gradient.js', output)));
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const revision = process.env.VERCEL_GIT_COMMIT_SHA;
for (const path of pagePaths) {
  const name = path === '/' ? 'index' : path.slice(1);
  let html = page(path);
  if (domain && /^[a-z0-9.-]+$/i.test(domain)) {
    html = html.replace('</head>', '<link rel="canonical" href="https://' + domain + path + '"></head>');
  }
  if (revision && /^[a-f0-9]{40}$/.test(revision)) {
    html = html.replace('</head>', '<meta name="revision" content="' + revision + '"></head>');
  }
  await writeFile(new URL(name + '.html', output), html);
}

const assets = [
  '12.jpg', '32.jpg', '44.jpg',
  'a.svg', 'a-dark.svg', 'icons.svg', 'inter.woff2',
  'app.js', 'shared.js', 'motion.js', 'style.css', 'motion.css', 'city.hdr', 'night.webp',
];
for (const name of assets) {
  await copyFile(new URL('../public/' + name, import.meta.url), new URL(name, output));
}
