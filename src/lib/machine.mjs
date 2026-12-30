import agents from '../data/agents.json' with { type: 'json' };
import site from '../data/site.json' with { type: 'json' };
import {
  allPages,
  blocksFor,
  byId,
  crumbsFor,
  fields,
  formCopy,
  hreflangLinks,
  indexablePages,
} from '../data/pages.mjs';

export { hreflangLinks, site, agents };

const SEARCH_AGENTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
];
const TRAINING_AGENTS = ['GPTBot', 'ClaudeBot', 'Google-Extended'];

export function absolute(path) {
  return new URL(path, site.origin).href;
}

export function flatten(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map((part) => (typeof part === 'string' ? part : part.t)).join('');
  return '';
}

function pushAgent(out, slug) {
  const agent = agents.find((entry) => entry.slug === slug);
  if (!agent) return;
  out.push(agent.name, agent.field, agent.status, agent.decidingExpert);
}

export function stringsFromBlocks(blocks) {
  const out = [];
  for (const block of blocks) {
    if (block.h1) out.push(block.h1);
    if (block.h2) out.push(block.h2);
    if (block.note) out.push(block.note);
    for (const paragraph of block.paragraphs || []) out.push(flatten(paragraph));
    for (const point of block.points || []) out.push(point);
    for (const step of block.steps || []) out.push(step.h, step.p);
    for (const card of block.cards || []) out.push(card.h, card.p, card.link || '');
    for (const item of block.items || []) out.push(item.title, item.status);
    for (const faq of block.faqs || []) out.push(faq.q, faq.a);
    for (const person of block.people || []) out.push(person.name, person.role, person.p, ...(person.points || []));
    for (const diagram of block.diagrams || []) out.push(diagram.title, diagram.caption, diagram.link || '');
    for (const aspect of block.aspects || []) out.push(aspect.h, aspect.p);
    for (const link of block.links || []) out.push(link.t);
    for (const cta of block.ctas || []) out.push(cta.label);
    if (block.heroMeta?.slug) {
      pushAgent(out, block.heroMeta.slug);
    }
    if (block.kind === 'leadership' && block.leader) {
      out.push(block.leader.name, block.leader.role, ...(block.leader.paragraphs || []));
    }
    if (block.kind === 'dossier') {
      const agent = agents.find((entry) => entry.slug === block.slug);
      if (agent) {
        pushAgent(out, agent.slug);
        out.push(agent.oneLine, agent.inputs, agent.prepares, agent.never, agent.demo, ...(agent.legal || []));
        for (const source of agent.sources || []) out.push(source.t);
      }
      if (block.cta?.label) out.push(block.cta.label);
    }
    if (block.kind === 'status' || block.kind === 'spotlight') {
      pushAgent(out, block.slug);
      if (block.prepares) out.push(block.prepares);
      if (block.decides) out.push(block.decides);
      if (block.never) out.push(block.never);
      if (block.ctaLabel) out.push(block.ctaLabel);
    }
    if (block.kind === 'catalogue') {
      for (const agent of agents) {
        pushAgent(out, agent.slug);
        out.push(agent.oneLine, agent.prepares);
      }
      out.push('Explore all fields');
    }
    if (block.kind === 'fields') {
      for (const field of fields) out.push(field.name, field.status, field.expert, field.text);
    }
    if (block.kind === 'form') {
      out.push(
        ...formCopy.labels,
        ...formCopy.options,
        formCopy.submit,
        formCopy.success,
        formCopy.held,
        formCopy.privacy,
        formCopy.investor,
        formCopy.investorLink,
        formCopy.error,
      );
    }
  }
  return out.filter((value) => typeof value === 'string' && value.length > 0);
}

export function pageStrings(id) {
  return stringsFromBlocks(blocksFor(id));
}

export function sharedStrings() {
  return [site.description, site.lockedLine, site.disclaimer, site.updatedLabel, site.ownerLabel, site.skip];
}

function markdownFromId(id) {
  const page = byId(id);
  const lines = [`# ${page.h1}`, '', `Source: ${absolute(page.path)}`, ''];
  for (const block of blocksFor(id)) {
    if (block.h2) lines.push(`## ${block.h2}`, '');
    for (const value of stringsFromBlocks([block])) {
      if (value === block.h1 || value === block.h2) continue;
      if (/lorenc/i.test(value)) continue;
      lines.push(value, '');
    }
  }
  return `${lines.join('\n').trim()}\n`;
}

export function markdownFor(markdownId) {
  const page = allPages().find((entry) => entry.markdown === markdownId);
  if (!page) return '';
  return markdownFromId(page.id);
}

export function publicMarkdownIds() {
  return machinePages().map((page) => page.markdown);
}

const machineExcluded = new Set(['privacy']);

function machinePages() {
  return indexablePages().filter((page) => !machineExcluded.has(page.id));
}

export function llmsTxt() {
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `Base URL: ${site.origin}`,
    '',
    '## Pages',
    '',
  ];
  for (const page of machinePages()) {
    const blurb = pageStrings(page.id).find((value) => value !== page.h1 && value.length <= 180 && !/lorenc/i.test(value)) || page.h1;
    lines.push(`- [${page.h1}](${absolute(`/md/${page.markdown}.md`)}): ${blurb}`);
  }
  lines.push(
    '',
    '## Data',
    '',
    `- [Agent catalog](${absolute('/agents.json')}): Every agent with its field, status and deciding expert, as JSON.`,
    `- [Full text](${absolute('/llms-full.txt')}): All public pages in one Markdown file.`,
    '',
  );
  return `${lines.join('\n')}`;
}

export function llmsFull() {
  const parts = [
    `# ${site.name}`,
    '',
    site.updatedLabel,
    '',
    site.ownerLabel,
    '',
    site.description,
    '',
    site.lockedLine,
    '',
    site.disclaimer,
    '',
  ];
  for (const page of machinePages()) {
    parts.push(markdownFromId(page.id).trim(), '');
  }
  return `${parts.join('\n').trim()}\n`;
}

export function agentsDocument() {
  return {
    lastUpdated: site.updated,
    agents: agents.map((agent) => ({
      slug: agent.slug,
      name: agent.name,
      field: agent.field,
      status: agent.status,
      decidingExpert: agent.decidingExpert,
      url: absolute(agent.path),
      lastUpdated: site.updated,
    })),
  };
}

export function robotsTxt(preview) {
  if (preview) {
    return 'User-agent: *\nDisallow: /\n';
  }
  const search = SEARCH_AGENTS.map(
    (agent) => `User-agent: ${agent}\nAllow: /\nDisallow: /investors/\nDisallow: /api/\n`,
  ).join('\n');
  const training = TRAINING_AGENTS.map((agent) => `User-agent: ${agent}\nDisallow: /\n`).join('\n');
  return [
    '# Search and answer crawlers may fetch public pages.',
    '# Training crawlers are blocked.',
    '# The investors path and any API path stay closed.',
    '',
    training.trimEnd(),
    '',
    search.trimEnd(),
    '',
    'User-agent: *',
    'Allow: /',
    'Disallow: /investors/',
    'Disallow: /api/',
    '',
    `Sitemap: ${site.origin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function parseRobots(text) {
  const groups = [];
  let current = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) {
      current = null;
      continue;
    }
    const match = line.match(/^([^:]+):\s*(.*)$/);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === 'user-agent') {
      if (!current || current.rules.length) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value);
    } else if (key === 'allow' || key === 'disallow') {
      if (!current) {
        current = { agents: ['*'], rules: [] };
        groups.push(current);
      }
      current.rules.push({ allow: key === 'allow', path: value || '/' });
    }
  }
  return groups;
}

function ruleMatches(rulePath, path) {
  if (rulePath === '') return false;
  return path.startsWith(rulePath);
}

export function robotsAllows(text, userAgent, path) {
  const groups = parseRobots(text);
  const specific = groups.filter((group) =>
    group.agents.some((agent) => agent !== '*' && agent.toLowerCase() === userAgent.toLowerCase()),
  );
  const chosen = specific.length ? specific : groups.filter((group) => group.agents.includes('*'));
  let winner = null;
  for (const group of chosen) {
    for (const rule of group.rules) {
      if (!ruleMatches(rule.path, path)) continue;
      if (!winner || rule.path.length > winner.path.length || (rule.path.length === winner.path.length && rule.allow)) {
        winner = rule;
      }
    }
  }
  if (!winner) return true;
  return winner.allow;
}

export function sitemapXml(preview) {
  const urls = preview ? [] : indexablePages().map((page) => absolute(page.path));
  const body = urls
    .map((url) => `  <url><loc>${url}</loc><lastmod>${site.updated}</lastmod></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}${body ? '\n' : ''}</urlset>\n`;
}

function faqEntities(id) {
  const faqs = blocksFor(id).flatMap((block) => block.faqs || []);
  if (!faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };
}

function breadcrumbSchema(id) {
  const crumbs = crumbsFor(id);
  if (!crumbs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  };
}

export function schemasFor(id) {
  const page = byId(id);
  const url = absolute(page.path);
  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.description,
    url,
    inLanguage: 'en',
    dateModified: id === 'investors' ? site.investorsUpdated : site.updated,
    isPartOf: { '@type': 'WebSite', name: site.name, url: absolute('/') },
  };
  const schemas = [webPage];
  if (id === 'about') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: site.name,
      url: absolute('/'),
      logo: absolute('/logo.png'),
      description: site.description,
      founder: {
        '@type': 'Person',
        name: 'David Velvéthy',
        jobTitle: 'CEO & Co-Founder',
      },
    });
  }
  if (id === 'home') {
    schemas.unshift(
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: site.name,
        url: absolute('/'),
        logo: absolute('/logo.png'),
        description: site.description,
        slogan: site.lockedLine,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: site.name,
        url: absolute('/'),
        description: site.description,
      },
    );
  }
  const crumb = breadcrumbSchema(id);
  if (crumb) schemas.push(crumb);
  const faq = faqEntities(id);
  if (faq) schemas.push(faq);
  const agent =
    agents.find((entry) => entry.slug === id) ||
    (id === 'skill' ? agents.find((entry) => entry.slug === 'free-ip-sentinel') : null);
  if (agent) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: agent.name,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description: `${agent.oneLine} Status: ${agent.status}`,
      url: absolute(agent.path),
    });
  }
  return schemas;
}

export function jsonLd(schema) {
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}
