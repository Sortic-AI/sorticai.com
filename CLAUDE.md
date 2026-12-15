# sorticai.com

Public marketing site of SorticAI. Static Astro build, hosted on GitHub Pages.

## This repository is public

GitHub Pages needs it to be public on our plan, so it stays public. Anyone can read every file, branch, commit message, pull request and CI log, and deleting a file later does not remove it from the history.

Never commit, and never write in a commit message, pull request or issue:

- secrets: API keys, tokens, passwords, `.env` files, private keys, database dumps
- customer or client data: documents, matters, findings, names, emails
- confidential business material: contracts, NDAs, investor and funding details, prices, unpublished plans, the brand book, internal emails or meeting notes
- unpublished security findings, infrastructure details, internal URLs
- local tool config and machine paths: `.impeccable/`, `.idea/`, `.claude/settings.local.json`, home directory paths
- working files: Word, Excel, PDF, exports, drafts

If you are not sure whether something may be public, do not commit it. Ask first. Internal notes belong in a private repository.

If a secret was pushed, rotate it right away. Removing the commit is not enough.

Before each commit, read `git status` and `git diff --staged`. Add files by name, not with `git add -A`.

## Only known files are deployed

- Astro publishes everything in `public/` as it is, including dot files. Put a file there only if the whole world may download it.
- `scripts/check-deploy-files.mjs` is the list of files that may be published. It runs on pull requests and before each deploy, and any other file stops the deploy.
- When it fails, remove the file. Add a pattern only for a file type the site really needs. Never loosen the list to get a build through.

## Deploy

- A push to `main` publishes the site. Work on a branch and open a pull request.
- `deploy.yml` builds with `PUBLIC_PREVIEW=0`, the indexable variant. The default build is a `noindex` preview.

## Checks

```bash
npm ci
npm run test:unit
npm run build && npm run check
npm run test:e2e
PUBLIC_PREVIEW=0 DIST_DIR=dist-live npm run build
node scripts/content-gate.mjs dist-live
node scripts/check-live-variant.mjs dist-live
node scripts/check-deploy-files.mjs dist-live
```

Page copy is in `src/data/`. `scripts/content-gate.mjs` blocks words and names that must not appear on the site. `llms.txt`, `agents.json`, `sitemap.xml`, `robots.txt` and `/md/` are generated from the same data by `scripts/finalize-dist.mjs`, so do not edit them by hand.
