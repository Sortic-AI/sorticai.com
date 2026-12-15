import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  agentsDocument,
  headersFile,
  llmsFull,
  llmsTxt,
  markdownFor,
  publicMarkdownIds,
  robotsTxt,
  sitemapXml,
} from '../src/lib/machine.mjs';

const preview = process.env.PUBLIC_PREVIEW !== '0';
const dist = path.resolve(process.env.DIST_DIR || 'dist');

await writeFile(path.join(dist, 'robots.txt'), robotsTxt(preview));
await writeFile(path.join(dist, 'sitemap.xml'), sitemapXml(preview));
await writeFile(path.join(dist, 'llms.txt'), llmsTxt());
await writeFile(path.join(dist, 'llms-full.txt'), llmsFull());
await writeFile(path.join(dist, 'agents.json'), `${JSON.stringify(agentsDocument(), null, 2)}\n`);
await writeFile(path.join(dist, '_headers'), headersFile(preview));
await rm(path.join(dist, 'sitemap-index.xml'), { force: true });
await rm(path.join(dist, '.well-known', 'agent-card.json'), { force: true });

const mdDir = path.join(dist, 'md');
await mkdir(mdDir, { recursive: true });
for (const id of publicMarkdownIds()) {
  if (!id) continue;
  await writeFile(path.join(mdDir, `${id}.md`), markdownFor(id));
}
