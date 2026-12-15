import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { headersFile, robotsTxt, sitemapXml } from '../src/lib/machine.mjs';

const dist = path.resolve(process.argv[2] ?? 'dist-live');
const failures = [];
const fail = (message) => failures.push(message);

const robots = await readFile(path.join(dist, 'robots.txt'), 'utf8');
if (robots !== robotsTxt(false)) fail('live robots.txt does not match the live variant');
const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
if (sitemap !== sitemapXml(false)) fail('live sitemap drifted');
if (sitemap.includes('https://sorticai.com/investors/')) fail('live sitemap lists investors');
if (sitemap.includes('https://sorticai.com/reg-radar/')) fail('live sitemap lists the legacy reg-radar path');
if (!sitemap.includes('https://sorticai.com/platform/')) fail('live sitemap is missing Platform');
if (!sitemap.includes('https://sorticai.com/agents/reg-radar/')) fail('live sitemap is missing the Reg-Radar agent');
const headers = await readFile(path.join(dist, '_headers'), 'utf8');
if (headers !== headersFile(false)) fail('live headers drifted');

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(absolute)));
    else if (entry.name.endsWith('.html')) files.push(absolute);
  }
  return files;
}

for (const file of await walk(dist)) {
  const relative = path.relative(dist, file).split(path.sep).join('/');
  const route = relative === 'index.html' ? '/' : `/${relative.replace(/index\.html$/, '')}`;
  const html = await readFile(file, 'utf8');
  const robotsTag = html.match(/<meta\b[^>]*name=["']robots["'][^>]*>/i)?.[0] ?? '';
  const closed = route === '/investors/' || route === '/reg-radar/' || route === '/404.html' || /http-equiv\s*=\s*["']refresh["']/i.test(html);
  if (closed && !/noindex/i.test(robotsTag)) fail(`${route} should stay noindex`);
  if (!closed && !/content=["']index, follow["']/i.test(robotsTag)) fail(`${route} should be indexable in the live variant`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log('live variant check passed');
