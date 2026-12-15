# sorticai.com

Public site for SorticAI. The site is a static Astro build.

**This repository is public.** Never commit secrets, customer data or confidential material. The rules are in `CLAUDE.md`.

The default build is a preview and every page sends `noindex`. `deploy.yml` builds with `PUBLIC_PREVIEW=0`, which is the indexable live variant. `/investors` and `/reg-radar` stay `noindex` there too.

## Development

```bash
npm ci
npm run dev
```

## Checks

```bash
npm run test:unit
npm run build
npm run check
npm run test:e2e
```

`npm run check` fetches every external link. Run `npm run check -- --offline` (or set `CHECK_EXTERNAL_LINKS=0`) to skip that step offline. CI keeps it on.

A push to `main` publishes the site. Make changes through a pull request.

## What gets published

The build output and everything in `public/` go live as they are. `scripts/check-deploy-files.mjs` lists the files that may be published, and any other file (dot files, documents, source maps, config) stops the deploy.
