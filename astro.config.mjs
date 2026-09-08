// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sokolbno.cz',
  trailingSlash: 'always',
  output: 'static',
  integrations: [sitemap()],
});
