import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const root = path.resolve(process.argv[2] ?? 'dist');
const site = JSON.parse(await readFile(new URL('../src/data/site.json', import.meta.url), 'utf8'));
const denylistPath = new URL('./name-denylist.txt', import.meta.url);
const textExtensions = new Set(['.html', '.txt', '.json', '.xml', '.md']);
const hostExtensions = new Set(['.html', '.css', '.js']);
const bannedTerms = ['assur' + 'ance', 'guar' + 'antee', 'sa' + 'fe', 'certi' + 'fied', 'se' + 'cure', 'compli' + 'ant'];
const employerNames = [['P', 'w', 'C'].join(''), ['Price', 'waterhouse'].join('')];
const figurePatterns = [/paid\s+order/i, /man[-\s]?day/i, /\bARR\b/, /\$/, /€/, /needs Lorenc IP validation/i, /David L4/i];
const secretPatterns = [
  /AKIA[0-9A-Z]{16}/,
  /-----BEGIN [A-Z ]+PRIVATE KEY-----/,
  /\bsk-[A-Za-z0-9]{20,}/,
  /(api[_-]?key|secret|password)\s*[:=]\s*['"][^'"]{8,}/i,
];

const lorencPages = new Set([
  'investors/index.html',
  'platform/index.html',
  'contact/index.html',
  'privacy/index.html',
]);
const placeholderPatterns = [
  /\[(JAN|DAVID)-/,
  /to confirm/i,
  /still open/i,
  /\bdraft\b/i,
  /\bpreview\b/i,
  /\brepl(y|ies)\b/i,
  /\b(book|request) a demo\b/i,
  /\btodo\b/i,
];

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

function decodeEntities(value) {
  const named = { amp: '&', apos: "'", gt: '>', lt: '<', mdash: '\u2014', ndash: '\u2013', nbsp: ' ', quot: '"' };
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&#([0-9]+);?/g, (_, code) => String.fromCodePoint(Number.parseInt(code, 10)))
    .replace(/&([a-z]+);/gi, (entity, name) => named[name.toLowerCase()] ?? entity);
}

function visibleText(html) {
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '';
  const descriptions = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .filter((match) => /name\s*=\s*["']description["']/i.test(match[0]))
    .map((match) => match[0].match(/content\s*=\s*["']([^"']*)["']/i)?.[1] ?? '');
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? '';
  const stripped = body.replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ');
  return decodeEntities([title, ...descriptions, stripped].join(' ')).replace(/\s+/g, ' ').trim();
}

function residualDigits(value) {
  return value
    .replaceAll(site.updatedLabel, '')
    .replaceAll(site.updated, '')
    .replaceAll('2026', '')
    .replaceAll('<?xml version="1.0" encoding="UTF-8"?>', '')
    .replaceAll('http://www.sitemaps.org/schemas/sitemap/0.9', '')
    .match(/\d/g);
}

function scanCopy(label, text, { allowLorenc = false, allowDigits = false } = {}) {
  const lower = text.toLowerCase();
  for (const term of bannedTerms) {
    if (lower.includes(term)) fail(`${label} contains a banned word: ${term}`);
  }
  for (const name of employerNames) {
    if (lower.includes(name.toLowerCase())) fail(`${label} contains a blocked employer name`);
  }
  if (text.includes('\u2014') || text.includes('\u2013')) fail(`${label} contains a dash that is not a hyphen`);
  let digitText = text;
  if (label === 'investors/index.html') {
    for (const phrase of [
      site.investorsUpdatedLabel,
      'Watch 65-second overview',
      'SorticAI 65-second overview',
      'Download the 65-second overview (MP4, 3.2 MB)',
    ]) {
      digitText = digitText.replaceAll(phrase, '');
    }
  }
  const digits = allowDigits ? null : residualDigits(digitText);
  if (digits) fail(`${label} contains a digit other than the allowed date: ${digits.join('')}`);
  for (const pattern of figurePatterns) {
    if (pattern.test(text)) fail(`${label} contains a blocked figure phrase: ${pattern}`);
  }
  if (!allowLorenc && /lorenc/i.test(text)) fail(`${label} names Lorenc IP outside the pages that may name it`);
  for (const pattern of placeholderPatterns) {
    if (pattern.test(text)) fail(`${label} contains an unresolved placeholder or stale copy: ${pattern}`);
  }
  if (text.includes('/workspace/')) fail(`${label} contains an internal path`);
  for (const pattern of secretPatterns) {
    if (pattern.test(text)) fail(`${label} matches a secret pattern`);
  }
}

const denylist = (await readFile(denylistPath, 'utf8'))
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));

const files = await walk(root);
for (const file of files) {
  const extension = path.extname(file).toLowerCase();
  const relative = path.relative(root, file);
  if (hostExtensions.has(extension) || textExtensions.has(extension)) {
    const raw = await readFile(file, 'utf8');
    const fontHosts = ['fonts.' + 'googleapis.com', 'fonts.' + 'gstatic.com'];
    if (fontHosts.some((host) => raw.includes(host))) {
      fail(`${relative} loads a third-party font host`);
    }
  }
  if (!textExtensions.has(extension)) continue;
  const raw = await readFile(file, 'utf8');
  const text = extension === '.html' ? visibleText(raw) : raw;
  const allowLorenc = lorencPages.has(relative);
  const allowDigits = relative === 'privacy/index.html';
  scanCopy(relative, text, { allowLorenc, allowDigits });
  if (!allowLorenc && /lorenc/i.test(raw)) {
    fail(`${relative} names Lorenc IP in markup`);
  }
  const haystack = text.toLowerCase();
  for (const phrase of denylist) {
    if (haystack.includes(phrase.toLowerCase())) fail(`${relative} contains a blocked name: ${phrase}`);
  }
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`content gate passed for ${root}`);
