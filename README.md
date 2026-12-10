# sorticai.com

Public site for SorticAI. The site is a static Astro build.

The default build is a preview. Every page sends `noindex`. Indexing stays off until one `PUBLIC_PREVIEW` change. `/investors` and `/reg-radar` stay `noindex` after that change.

## Development

```bash
npm install
npm run dev
```

## Checks

```bash
npm run test:unit
npm run build
npm run check
npm run test:e2e
```

Do not merge this branch to `main`. A push to `main` publishes the site.
