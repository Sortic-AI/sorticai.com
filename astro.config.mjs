import { defineConfig } from 'astro/config';
import icon from 'astro-icon';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Canonical origin — drives per-page canonical URLs, og:url and the sitemap.
  site: 'https://sorticai.com',
  output: 'static',
  integrations: [icon(), sitemap()],
});
