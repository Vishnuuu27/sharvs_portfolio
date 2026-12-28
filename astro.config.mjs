// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// For a project site (username.github.io/repo) also set base: '/repo'.
export default defineConfig({
  site: 'https://vishnuuu27.github.io',
  base: '/sharvs_portfolio',
  integrations: [sitemap()],
});
