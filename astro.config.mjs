// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Assumes a user site repo named Vishnuuu27.github.io. For a project repo, also set base: '/repo-name'.
// For a project site (username.github.io/repo) also set base: '/repo'.
export default defineConfig({
  site: 'https://vishnuuu27.github.io',
  integrations: [sitemap()],
});
