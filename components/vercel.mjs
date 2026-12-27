import { workforceAssets } from '../assets.js';
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { page, pagePaths, redirects, robots, sitemap } from '../pages.js';
const output = new URL('../dist/', import.meta.url);
await mkdir(output, { recursive: true });
// Remove retired outputs when rebuilding over a previous local release.
for (const path of redirects.keys()) {
  await rm(new URL(path.slice(1) + '.html', output), { force: true });
}
await writeFile(new URL('robots.txt', output), robots);
await writeFile(new URL('sitemap.xml', output), sitemap);
const revision = process.env.VERCEL_GIT_COMMIT_SHA;
for (const path of pagePaths) {
  const name = path === '/' ? 'index' : path.slice(1);
  let html = page(path);
  if (process.env.VERCEL_ENV === 'preview') {
    html = html.replace('</head>', '<meta name="robots" content="noindex"></head>');
  }
  if (revision && /^[a-f0-9]{40}$/.test(revision)) {
    html = html.replace('</head>', '<meta name="revision" content="' + revision + '"></head>');
  }
  await writeFile(new URL(name + '.html', output), html);
}

const assets = [
  ...Object.keys(workforceAssets),
  '12.jpg', '32.jpg', '44.jpg',
  'a.svg', 'a-dark.svg', 'icons.svg', 'inter.woff2',
  'app.js', 'shared.js', 'motion.js', 'style.css', 'motion.css', 'terrain.webp', 'share.jpg',
];
for (const name of assets) {
  await copyFile(new URL('../public/' + name, import.meta.url), new URL(name, output));
}
