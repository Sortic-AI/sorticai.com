import { readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

// Everything in public/ and everything the build writes is published as is.
// Only the files listed here may go out. A new kind of file needs a line here first.
const ALLOWED = [
  /^(?:404|index)\.html$/,
  /^(?:[a-z0-9-]+\/)+index\.html$/,
  /^_astro\/[\w.-]+\.(?:css|js|woff2?|png|jpe?g|webp|avif|svg)$/,
  /^fonts\/[\w-]+\.(?:ttf|woff2?)$/,
  /^media\/[\w.-]+\.(?:mp4|jpe?g)$/,
  /^md\/[a-z0-9-]+\.md$/,
  /^(?:agents\.json|favicon\.svg|llms\.txt|llms-full\.txt|logo\.png|logo-header\.png|og\.png|robots\.txt|sitemap\.xml)$/,
];

export function isAllowed(file) {
  const hidden = file.split('/').some((part) => part.startsWith('.'));
  return !hidden && ALLOWED.some((pattern) => pattern.test(file));
}

async function walk(root, directory = root) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(root, absolute)));
    else files.push({ name: path.relative(root, absolute).split(path.sep).join('/'), regular: entry.isFile() });
  }
  return files;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const files = await walk(path.resolve(process.argv[2] ?? 'dist'));
  const blocked = files.filter((file) => !file.regular || !isAllowed(file.name));
  if (!files.length) blocked.push({ name: '(the build is empty)' });
  if (blocked.length) {
    console.error(`These files may not be published:\n${blocked.map((file) => `  ${file.name}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`deploy file check passed (${files.length} files)`);
}
