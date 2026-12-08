import { defineConfig } from 'astro/config';
import icon from 'astro-icon';

export default defineConfig({
  site: 'https://sorticai.com',
  output: 'static',
  outDir: process.env.DIST_DIR || './dist',
  trailingSlash: 'always',
  integrations: [icon()],
  redirects: {
    '/agents/free-ip-sentinel': '/skill/',
  },
});
