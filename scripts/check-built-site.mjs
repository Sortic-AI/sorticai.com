import { createHash } from 'node:crypto';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { agentsDocument, llmsFull, llmsTxt, robotsTxt, sitemapXml } from '../src/lib/machine.mjs';
import site from '../src/data/site.json' with { type: 'json' };

const args = process.argv.slice(2);
const dist = path.resolve(args.find((arg) => !arg.startsWith('--')) ?? 'dist');
const offline = args.includes('--offline') || process.env.CHECK_EXTERNAL_LINKS === '0';
const origin = site.origin;
const failures = [];

function fail(message) {
  failures.push(message);
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(absolute)));
    else if (entry.isFile()) files.push(absolute);
  }
  return files;
}

function attribute(tag, name) {
  const match = tag.match(new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? '';
}

function strip(value) {
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function routeFromFile(file) {
  const relative = path.relative(dist, file).split(path.sep).join('/');
  if (relative === 'index.html') return '/';
  if (relative.endsWith('/index.html')) return `/${relative.slice(0, -'index.html'.length)}`;
  return `/${relative}`;
}

function isRedirect(html) {
  return /http-equiv\s*=\s*["']refresh["']/i.test(html);
}

function headings(html) {
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? '';
  const withoutScripts = body.replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  return [...withoutScripts.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((match) => ({
    level: Number(match[1]),
    text: strip(match[2]),
  }));
}

function jsonLd(html) {
  return [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((match) => {
    try {
      return JSON.parse(match[1]);
    } catch (error) {
      fail(`Invalid JSON-LD: ${error.message}`);
      return null;
    }
  }).filter(Boolean);
}

const htmlFiles = (await walk(dist)).filter((file) => file.endsWith('.html'));
const pages = [];

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const route = routeFromFile(file);
  const redirect = isRedirect(html);
  pages.push({ file, html, route, redirect });
  const robots = [...html.matchAll(/<meta\b[^>]*>/gi)].find((match) => attribute(match[0], 'name')?.toLowerCase() === 'robots');
  const robotsContent = robots ? attribute(robots[0], 'content') : '';
  if (!/noindex/i.test(robotsContent)) fail(`${route} is missing noindex`);
  if (redirect) {
    if (!/\/skill\/?/.test(html)) fail(`${route} redirect does not point at /skill/`);
    continue;
  }

  const found = headings(html);
  if (found.filter((heading) => heading.level === 1).length !== 1) fail(`${route} should have one h1`);
  let previous = 0;
  for (const heading of found) {
    if (heading.level > previous + 1) fail(`${route} skips a heading before ${heading.text}`);
    previous = heading.level;
  }
  if (!/<header\b/i.test(html) || !/<main\b[^>]*id=["']main-content["']/i.test(html) || !/<footer\b/i.test(html)) {
    fail(`${route} is missing a landmark`);
  }
  if (!html.includes(site.disclaimer)) fail(`${route} is missing the disclaimer`);
  if (!html.includes('class="cta') && !html.includes("class='cta")) fail(`${route} is missing a CTA`);
  const cspTag = [...html.matchAll(/<meta\b[^>]*>/gi)].find((match) => attribute(match[0], 'http-equiv')?.toLowerCase() === 'content-security-policy');
  const cspContent = cspTag ? attribute(cspTag[0], 'content') ?? '' : '';
  if (!cspContent) {
    fail(`${route} is missing meta Content-Security-Policy`);
  } else {
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/type\s*=\s*["']application\/ld\+json["']/i.test(m[1]) || /\bsrc\s*=/i.test(m[1])) continue;
      const hash = `'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`;
      if (!cspContent.includes(hash)) fail(`${route} inline script hash ${hash} missing from meta CSP`);
    }
    for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      const hash = `'sha256-${createHash('sha256').update(m[1], 'utf8').digest('base64')}'`;
      if (!cspContent.includes(hash)) fail(`${route} inline style hash ${hash} missing from meta CSP`);
    }
  }
  const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0] ?? '';
  const canonicalHref = attribute(canonical, 'href');
  if (canonicalHref !== `${origin}${route}`) fail(`${route} canonical is ${canonicalHref}`);
  if (!/og:image/.test(html) || !html.includes('summary_large_image')) fail(`${route} is missing social tags`);
  if (!html.includes(`${origin}/og.png`)) fail(`${route} is missing the social image`);
  if (!html.includes('content="1200"') || !html.includes('content="630"')) fail(`${route} social image size is missing`);
  const dateUpdated = route === '/investors/' ? site.investorsUpdated : site.updated;
  const dateLabel = route === '/investors/' ? site.investorsUpdatedLabel : site.updatedLabel;
  if (!html.includes(`datetime="${dateUpdated}"`) || !html.includes(dateLabel)) fail(`${route} date is missing`);
  if (!html.includes(site.description) || !html.includes(site.lockedLine)) fail(`${route} entity text is missing`);
  if (!html.includes('href="/about/"') || !html.includes('href="/contact/"')) fail(`${route} footer links are missing`);

  for (const tag of html.matchAll(/<img\b[^>]*>/gi)) {
    const image = tag[0];
    if (attribute(image, 'alt') === null) fail(`${route} image is missing alt`);
    if (!attribute(image, 'width') || !attribute(image, 'height')) fail(`${route} image is missing dimensions`);
  }

  const hidden = [...html.matchAll(/<(\w+)\b[^>]*\shidden(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?\s*[^>]*>/gi)];
  for (const match of hidden) {
    const tag = match[0];
    const allowed = /form-error/.test(tag) || /id=["']form-success["']/.test(tag);
    if (!allowed) fail(`${route} has hidden text`);
  }

  const schemas = jsonLd(html);
  const blob = JSON.stringify(schemas);
  if (blob.includes('aggregateRating') || blob.includes('"offers"')) fail(`${route} schema offers a rating or a price`);
  for (const schema of schemas) {
    if (schema.dateModified && schema.dateModified !== dateUpdated) fail(`${route} dateModified drifted`);
    if (schema['@type'] === 'FAQPage') {
      for (const entity of schema.mainEntity) {
        if (!html.includes(`<h3>${entity.name}</h3>`)) fail(`${route} FAQ question is not visible: ${entity.name}`);
        if (!html.includes(`<p class="faq-answer">${entity.acceptedAnswer.text}</p>`)) {
          fail(`${route} FAQ answer is not visible: ${entity.name}`);
        }
      }
    }
    if (schema['@type'] === 'BreadcrumbList') {
      const crumbHtml = html.match(/<nav\b[^>]*class="breadcrumb"[\s\S]*?<\/nav>/i)?.[0] ?? '';
      for (const item of schema.itemListElement) {
        const pattern = new RegExp(`>\\s*${item.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*</a>`);
        if (!pattern.test(crumbHtml)) fail(`${route} breadcrumb name is not visible: ${item.name}`);
      }
    }
    if (schema['@type'] === 'SoftwareApplication' && schema.operatingSystem !== 'Web') {
      fail(`${route} software schema is missing operatingSystem Web`);
    }
  }

  const livePills = [...html.matchAll(/<p\b([^>]*)class="([^"]*\bstatus-pill\b[^"]*)"([^>]*)>([\s\S]*?)<\/p>/gi)];
  for (const pill of livePills) {
    const classes = pill[2];
    const text = strip(pill[4]);
    const live = /^Live\b/.test(text);
    if (live !== classes.split(/\s+/).includes('is-live')) fail(`${route} pill class does not match ${text}`);
  }
}

const fullPages = pages.filter((page) => !page.redirect);
const byRoute = new Map(fullPages.map((page) => [page.route, page]));

function linksIn(html, route) {
  const found = [];
  for (const match of html.matchAll(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const href = match[1] ?? match[2] ?? '';
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
    let url;
    try {
      url = new URL(href, `${origin}${route}`);
    } catch {
      fail(`${route} has an invalid href ${href}`);
      continue;
    }
    if (url.origin === origin) found.push({ path: url.pathname, hash: url.hash.replace(/^#/, ''), href });
    else found.push({ external: url.href });
  }
  return found;
}

function fileFor(pathname) {
  if (pathname.endsWith('/')) return path.join(dist, pathname, 'index.html');
  return path.join(dist, pathname);
}

const graph = new Map();
const external = new Set();
for (const page of fullPages) {
  const links = linksIn(page.html, page.route);
  const internal = [];
  for (const link of links) {
    if (link.external) {
      external.add(link.external);
      continue;
    }
    internal.push(link.path);
    const target = fileFor(link.path);
    try {
      await access(target);
    } catch {
      fail(`${page.route} links to missing ${link.path}`);
      continue;
    }
    if (link.hash) {
      const targetHtml = link.path === page.route ? page.html : await readFile(target, 'utf8');
      if (!targetHtml.includes(`id="${link.hash}"`) && !targetHtml.includes(`id='${link.hash}'`)) {
        fail(`${page.route} links to missing #${link.hash} on ${link.path}`);
      }
    }
  }
  graph.set(page.route, [...new Set(internal)]);
}

const seen = new Map([['/', 0]]);
const queue = ['/'];
while (queue.length) {
  const current = queue.shift();
  const depth = seen.get(current);
  for (const next of graph.get(current) ?? []) {
    if (!byRoute.has(next) || seen.has(next)) continue;
    seen.set(next, depth + 1);
    queue.push(next);
  }
}
for (const page of fullPages) {
  // 404 and the unlinked noindex homepage comparison are not meant to be reachable from Home.
  if (page.route === '/404.html' || page.route === '/preview-home/') continue;
  if (!seen.has(page.route)) fail(`${page.route} is not reachable from Home`);
  else if (seen.get(page.route) > 3) fail(`${page.route} is more than 3 clicks from Home`);
}

const home = byRoute.get('/');
for (const href of ['/platform/', '/agents/', '/fields/', '/skill/']) {
  if (!home?.html.includes(`href="${href}"`)) fail(`Home does not link to ${href}`);
}
const agentsPage = byRoute.get('/agents/');
for (const href of ['/agents/us-trademark-filing/', '/agents/trademark-intake/', '/agents/reg-radar/', '/agents/ai-use-case-health-check/', '/skill/', '/fields/']) {
  if (!agentsPage?.html.includes(`href="${href}"`)) fail(`Agents index does not link to ${href}`);
}
for (const route of ['/agents/us-trademark-filing/', '/agents/trademark-intake/', '/agents/reg-radar/', '/agents/ai-use-case-health-check/']) {
  const html = byRoute.get(route)?.html ?? '';
  for (const href of ['/agents/', '/fields/#intellectual-property', '/contact/']) {
    if (!html.includes(`href="${href}"`)) fail(`${route} does not link to ${href}`);
  }
}
if (!byRoute.get('/skill/')?.html.includes('href="/platform/"')) fail('Skill does not link to Platform');

const robots = await readFile(path.join(dist, 'robots.txt'), 'utf8');
if (robots !== robotsTxt(true)) fail('preview robots.txt does not match the preview variant');
const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
if (sitemap !== sitemapXml(true)) fail('preview sitemap is not an empty urlset');
if (sitemap.includes('<loc>')) fail('preview sitemap lists a URL');
const brief = await readFile(path.join(dist, 'llms.txt'), 'utf8');
const full = await readFile(path.join(dist, 'llms-full.txt'), 'utf8');
if (brief !== llmsTxt()) fail('llms.txt drifted from the page source');
if (full !== llmsFull()) fail('llms-full.txt drifted from the page source');
if (Buffer.byteLength(brief) >= 10_000) fail('llms.txt is 10 KB or larger');
const agentsBody = await readFile(path.join(dist, 'agents.json'), 'utf8');
const document = agentsDocument();
if (agentsBody !== `${JSON.stringify(document, null, 2)}\n`) fail('agents.json drifted from the page source');
const filing = document.agents.find((agent) => agent.slug === 'us-trademark-filing');
if (filing?.status !== 'Live since December 2026. Access by invitation.') fail('US trademark status text drifted');
if (document.agents.length !== 5) fail('agents.json does not list five agents');
const sentinel = document.agents.find((agent) => agent.slug === 'free-ip-sentinel');
if (sentinel?.url !== `${origin}/skill/`) fail('Free IP Sentinel URL is not /skill/');
for (const body of [brief, full, agentsBody, sitemap]) {
  if (body.includes('/investors')) fail('a machine file mentions /investors');
  if (/lorenc/i.test(body)) fail('a machine file names Lorenc');
}
try {
  await access(path.join(dist, '.well-known', 'agent-card.json'));
  fail('agent card was published');
} catch {
  // Deferred on purpose.
}

const og = await readFile(path.join(dist, 'og.png'));
if (og.readUInt32BE(16) !== 1200 || og.readUInt32BE(20) !== 630) fail('og.png is not 1200 by 630');

const browserUa = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
if (offline) console.warn(`external link check skipped (offline), ${external.size} links not fetched`);
for (const href of offline ? [] : external) {
  try {
    const response = await fetch(href, { headers: { 'user-agent': browserUa }, redirect: 'follow' });
    if (response.status !== 200) fail(`${href} returned ${response.status}`);
  } catch (error) {
    fail(`${href} failed: ${error.message}`);
  }
}

const aboutHtml = byRoute.get('/about/')?.html ?? '';
const aboutMain = aboutHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '';
const davidMatches = aboutMain.match(/David Velv(?:é|&#xE9;|&eacute;)thy/g) ?? [];
if (davidMatches.length !== 1) fail(`/about/ main should contain David Velvéthy once (found ${davidMatches.length})`);
const ceoMatches = aboutMain.match(/CEO &amp; Co-Founder of SorticAI/g) ?? [];
if (ceoMatches.length !== 1) fail(`/about/ main should contain CEO &amp; Co-Founder once (found ${ceoMatches.length})`);
const contactHtml = byRoute.get('/contact/')?.html ?? '';
if (!/id=["']walkthrough["']/.test(contactHtml)) fail('/contact/ is missing id="walkthrough"');
if (!/id=["']design-partner["']/.test(contactHtml)) fail('/contact/ is missing id="design-partner"');

if (!byRoute.get('/investors/')?.html.includes('Lorenc IP')) fail('investors page does not name Lorenc IP');
const lorencRoutes = new Set(['/investors/', '/platform/', '/contact/', '/privacy/']);
for (const page of fullPages) {
  if (!lorencRoutes.has(page.route) && /lorenc/i.test(page.html)) fail(`${page.route} names Lorenc IP`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`built site check passed (${fullPages.length} pages, ${external.size} external links)`);
