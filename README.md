# sorticai.com

Public site for SorticAI. The site is a static Astro build.

The default build is a preview. Every page sends `noindex`. Indexing stays off until one `PUBLIC_PREVIEW` change. `/investors` and `/reg-radar` stay `noindex` after that change.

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

Do not merge this branch to `main`. A push to `main` publishes the site.
