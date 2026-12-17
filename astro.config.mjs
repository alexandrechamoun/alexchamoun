import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://alexchamoun.netlify.app',
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
