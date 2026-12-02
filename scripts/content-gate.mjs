import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const root = path.resolve(process.argv[2] ?? 'dist');
const denylistPath = new URL('./name-denylist.txt', import.meta.url);

// Legacy output is preserved and is outside the web scaffold gate.
const EXCLUDE = new Set(['reg-radar/index.html']);

const bannedTerms = [
  'assur' + 'ance',
  'guar' + 'antee',
  'sa' + 'fe',
  'certi' + 'fied',
  'se' + 'cure',
  'compli' + 'ant',
];
const bannedPattern = new RegExp(`\\b(?:${bannedTerms.join('|')})\\b`, 'gi');
const digitPattern = /\d+/g;
const emDashPattern = /\u2014/g;

async function findHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await findHtmlFiles(absolute)));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(absolute);
    }
  }

  return files;
}

function decodeEntities(value) {
  const named = {
    amp: '&',
    apos: "'",
    gt: '>',
    lt: '<',
    mdash: '\u2014',
    nbsp: ' ',
    quot: '"',
  };

  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&#([0-9]+);?/g, (_, code) => String.fromCodePoint(Number.parseInt(code, 10)))
    .replace(/&([a-z]+);/gi, (entity, name) => named[name.toLowerCase()] ?? entity);
}

function stripMarkup(value) {
  return decodeEntities(value.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' '));
}

function attribute(tag, name) {
  const pattern = new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const match = tag.match(pattern);
  return match ? match[1] ?? match[2] ?? match[3] ?? '' : '';
}

function visibleText(html) {
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '';
  const descriptions = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .filter((match) => attribute(match[0], 'name').toLowerCase() === 'description')
    .map((match) => attribute(match[0], 'content'));
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? '';
  const bodyWithoutHiddenBlocks = body.replace(
    /<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,
    ' ',
  );

  return [stripMarkup(title), ...descriptions.map(decodeEntities), stripMarkup(bodyWithoutHiddenBlocks)]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function countMatches(text, pattern) {
  return [...text.matchAll(pattern)].length;
}

function escapePattern(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function scan(text, deniedNames) {
  const banned = countMatches(text, new RegExp(bannedPattern.source, bannedPattern.flags));
  const emDash = countMatches(text, new RegExp(emDashPattern.source, emDashPattern.flags));
  const digits = countMatches(text, new RegExp(digitPattern.source, digitPattern.flags));
  const denylist = deniedNames.reduce(
    (count, name) => count + countMatches(text, new RegExp(escapePattern(name), 'gi')),
    0,
  );

  return { banned, emDash, digits, denylist, total: banned + emDash + digits + denylist };
}

function report(label, counts) {
  return `${label}: banned=${counts.banned} em_dash=${counts.emDash} digits=${counts.digits} denylist=${counts.denylist} total=${counts.total}`;
}

const denylist = (await readFile(denylistPath, 'utf8'))
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));

const files = (await findHtmlFiles(root)).sort();
let failures = 0;

for (const file of files) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  const html = await readFile(file, 'utf8');
  const counts = scan(visibleText(html), denylist);

  if (EXCLUDE.has(relative)) {
    console.log(report(`INFO excluded ${relative}`, counts));
    continue;
  }

  console.log(report(relative, counts));
  failures += counts.total;
}

if (failures > 0) {
  console.error(`Content gate failed with ${failures} hit(s).`);
  process.exit(1);
}

console.log(`Content gate passed with zero hits across ${files.length - EXCLUDE.size} checked file(s).`);
