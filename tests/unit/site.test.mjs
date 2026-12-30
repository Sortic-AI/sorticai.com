import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  agentsDocument,
  llmsFull,
  llmsTxt,
  markdownFor,
  pageStrings,
  publicMarkdownIds,
  robotsAllows,
  robotsTxt,
  schemasFor,
  sitemapXml,
} from '../../src/lib/machine.mjs';
import { allPages, blocksFor, hreflangLinks, indexablePages } from '../../src/data/pages.mjs';
import { isAllowed } from '../../scripts/check-deploy-files.mjs';
import site from '../../src/data/site.json' with { type: 'json' };

const banned = ['assur' + 'ance', 'guar' + 'antee', 'sa' + 'fe', 'certi' + 'fied', 'se' + 'cure', 'compli' + 'ant'];
const hiddenNames = [['P', 'w', 'C'].join(''), ['Price', 'waterhouse'].join('')];

function words(value) {
  return value.trim().split(/\s+/).filter(Boolean);
}

function residualDigits(value) {
  return value.replaceAll(site.updated, '').replaceAll('2026', '').match(/\d/g);
}

test('titles and descriptions are unique and in range', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const page of allPages()) {
    assert.equal(titles.has(page.title), false, page.title);
    assert.equal(descriptions.has(page.description), false, page.description);
    titles.add(page.title);
    descriptions.add(page.description);
    assert.ok(page.title.length >= 50 && page.title.length <= 60, `${page.id} title ${page.title.length}: ${page.title}`);
    assert.ok(
      page.description.length >= 120 && page.description.length <= 160,
      `${page.id} description ${page.description.length}: ${page.description}`,
    );
    assert.equal(page.locale, 'en');
  }
});

test('primary keyword is in the title, h1 and first 100 words', () => {
  for (const page of allPages()) {
    if (!page.primary) continue;
    const primary = page.primary.toLowerCase();
    const body = pageStrings(page.id).join(' ');
    const first = words(body).slice(0, 100).join(' ').toLowerCase();
    assert.ok(page.title.toLowerCase().includes(primary), page.id);
    assert.ok(page.h1.toLowerCase().includes(primary), page.id);
    assert.ok(first.includes(primary), `${page.id} opening`);
    for (const phrase of page.secondary) {
      assert.ok(body.toLowerCase().includes(phrase.toLowerCase()), `${page.id} missing ${phrase}`);
    }
  }
});

test('faq answers are 40 to 80 words and copy stays inside the rules', () => {
  const blob = allPages()
    .map((page) => pageStrings(page.id).join('\n'))
    .join('\n');
  for (const word of banned) {
    assert.equal(blob.toLowerCase().includes(word), false, word);
  }
  for (const name of hiddenNames) {
    assert.equal(blob.toLowerCase().includes(name.toLowerCase()), false, name);
  }
  assert.equal(blob.includes('\u2014'), false);
  assert.equal(blob.includes('\u2013'), false);
  const blobWithoutPrivacy = allPages()
    .filter((page) => page.id !== 'privacy')
    .map((page) => {
      const text = pageStrings(page.id).join('\n');
      return page.id === 'investors' ? text.replaceAll('Watch 65-second overview', '') : text;
    })
    .join('\n');
  assert.equal(residualDigits(blobWithoutPrivacy), null);
  assert.match(blob, /AI agents prepare expert work\. The expert decides and signs\./);
  const faqs = allPages().flatMap((page) => blocksFor(page.id).flatMap((block) => block.faqs || []));
  assert.ok(faqs.length >= 6);
  for (const faq of faqs) {
    const count = words(faq.a).length;
    assert.ok(count >= 40 && count <= 80, `${faq.q} ${count}`);
    assert.match(faq.a, /\.$/);
  }
});

test('no unauthorized named individuals on any page', () => {
  for (const page of indexablePages()) {
    const text = pageStrings(page.id).join('\n');
    assert.doesNotMatch(text, /\bTony\b|\bTom\b|Luk[aá][sš]/, page.id);
    if (page.id === 'about') {
      assert.match(text, /David Velvéthy/);
    } else {
      const checked = page.id === 'privacy' ? text.replaceAll('Velvethy & Mikes Corporation s.r.o.', '') : text;
      assert.doesNotMatch(checked, /Velv[eé]thy/, page.id);
    }
  }
});

test('every /contact/ anchor CTA resolves to an id on /contact/', () => {
  const contactIds = new Set(
    blocksFor('contact')
      .flatMap((block) => block.cards || [])
      .map((card) => card.id)
      .filter(Boolean),
  );
  assert.ok(contactIds.has('walkthrough'), 'contact missing #walkthrough');
  assert.ok(contactIds.has('design-partner'), 'contact missing #design-partner');
  const seenAnchors = new Set();
  for (const page of allPages()) {
    for (const block of blocksFor(page.id)) {
      const ctas = [...(block.ctas || []), ...(block.cta ? [block.cta] : [])];
      for (const cta of ctas) {
        if (typeof cta.href !== 'string') continue;
        const match = cta.href.match(/^(?:\/contact\/)?#([a-z0-9-]+)$/);
        if (match && (cta.href.startsWith('/contact/#') || page.id === 'contact')) {
          seenAnchors.add(match[1]);
          assert.ok(contactIds.has(match[1]), `${page.id} links to missing contact anchor #${match[1]}`);
        }
      }
    }
  }
  assert.ok(seenAnchors.has('walkthrough'));
  assert.ok(seenAnchors.has('design-partner'));
});

test('Lorenc IP stays on the pages that may name it, and out of machine files', () => {
  const lorencPages = new Set(['investors', 'contact', 'privacy']);
  assert.match(pageStrings('investors').join('\n'), /Lorenc IP/);
  assert.doesNotMatch(pageStrings('platform').join('\n'), /Lorenc/i);
  assert.doesNotMatch(pageStrings('about').join('\n'), /Lorenc/i);
  assert.match(pageStrings('privacy').join('\n'), /LORENC IP/);
  for (const page of indexablePages()) {
    if (lorencPages.has(page.id)) continue;
    assert.equal(/lorenc/i.test(pageStrings(page.id).join('\n')), false, page.id);
  }
  for (const body of [llmsFull(), llmsTxt(), JSON.stringify(agentsDocument())]) {
    assert.equal(/lorenc/i.test(body), false);
  }
  for (const id of publicMarkdownIds()) {
    assert.equal(/lorenc/i.test(markdownFor(id)), false, id);
  }
  assert.equal(publicMarkdownIds().includes('privacy'), false);
  assert.equal(JSON.stringify(agentsDocument()).includes('/investors'), false);
});

test('hreflang renders only when a Czech page exists', () => {
  const home = allPages().find((page) => page.id === 'home');
  assert.deepEqual(hreflangLinks(home, allPages()), []);
  const catalog = [
    home,
    { ...home, locale: 'cs', path: '/cs/' },
  ];
  const links = hreflangLinks(home, catalog);
  assert.deepEqual(
    links.map((link) => link.hreflang),
    ['en', 'cs', 'x-default'],
  );
  assert.equal(links.find((link) => link.hreflang === 'x-default').href, links.find((link) => link.hreflang === 'en').href);
});

test('robots variants allow search crawlers and block training crawlers', () => {
  const preview = robotsTxt(true);
  const live = robotsTxt(false);
  const agents = [
    'OAI-SearchBot',
    'ChatGPT-User',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
    'Googlebot',
    'Bingbot',
    'GPTBot',
    'ClaudeBot',
    'Google-Extended',
  ];
  const paths = ['/', '/agents/us-trademark-filing/', '/investors/'];
  for (const agent of agents) {
    for (const path of paths) assert.equal(robotsAllows(preview, agent, path), false, `${agent} ${path}`);
  }
  for (const agent of ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Googlebot']) {
    assert.equal(robotsAllows(live, agent, '/'), true, agent);
    assert.equal(robotsAllows(live, agent, '/agents/us-trademark-filing/'), true, agent);
    assert.equal(robotsAllows(live, agent, '/investors/'), false, agent);
    assert.equal(robotsAllows(live, agent, '/api/health'), false, agent);
  }
  for (const agent of ['GPTBot', 'ClaudeBot', 'Google-Extended']) {
    assert.equal(robotsAllows(live, agent, '/'), false, agent);
    assert.equal(robotsAllows(live, agent, '/platform/'), false, agent);
  }
  assert.match(live, /Sitemap: https:\/\/sorticai.com\/sitemap.xml/);
  assert.equal(preview.includes('Sitemap:'), false);
});

test('machine files leave investors and the agent card out', () => {
  const full = llmsFull();
  const brief = llmsTxt();
  assert.ok(Buffer.byteLength(brief) < 10_000);
  assert.match(brief, /^# SorticAI\n\n> /);
  assert.match(brief, /Base URL: https:\/\/sorticai.com/);
  assert.match(brief, /https:\/\/sorticai.com\/agents.json/);
  assert.match(markdownFor('contact'), /Source: https:\/\/sorticai.com\/contact\//);
  assert.equal(brief.includes('/investors'), false);
  assert.equal(full.includes('/investors'), false);
  assert.match(full, new RegExp(site.description.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.ok(full.includes(site.updatedLabel));
  const doc = agentsDocument();
  const filing = doc.agents.find((agent) => agent.slug === 'us-trademark-filing');
  assert.equal(filing.status, 'Live since December 2026. Access by invitation.');
  assert.equal(doc.agents.length, 5);
  const sitemap = sitemapXml(true);
  assert.equal(sitemap.includes('<loc>'), false);
  const liveMap = sitemapXml(false);
  assert.match(liveMap, /https:\/\/sorticai.com\/platform\//);
  assert.equal(liveMap.includes('https://sorticai.com/investors/'), false);
  assert.equal(liveMap.includes('https://sorticai.com/reg-radar/'), false);
  assert.match(liveMap, /https:\/\/sorticai.com\/agents\/reg-radar\//);
  const schemas = JSON.stringify(schemasFor('home'));
  assert.match(schemas, /"@type":"Organization"/);
  assert.match(schemas, /"slogan":"AI agents prepare expert work\. The expert decides and signs\."/);
  assert.equal(schemas.includes('aggregateRating'), false);
  assert.equal(schemas.includes('offers'), false);
  const agentSchema = JSON.stringify(schemasFor('us-trademark-filing'));
  assert.match(agentSchema, /SoftwareApplication/);
  assert.match(agentSchema, /"operatingSystem":"Web"/);
  assert.equal(agentSchema.includes('offers'), false);
});

test('only known files may be published', () => {
  for (const file of ['index.html', 'agents/reg-radar/index.html', 'md/home.md', '_astro/about.x1.css', 'logo.png', 'llms.txt']) {
    assert.equal(isAllowed(file), true, file);
  }
  for (const file of [
    '.env', '.DS_Store', '.impeccable/config.json', '.git/config', 'agents/.hidden/index.html', '.well-known/index.html',
    'Content.docx', 'notes.pdf', 'demo.mp4', 'README.md', 'package.json', '_headers', 'dump.sql', '_astro/about.js.map', 'logo.png.bak',
  ]) {
    assert.equal(isAllowed(file), false, file);
  }
});
