// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Static output — deploy-ready for Cloudflare Pages (itzsahed.cv).
export default defineConfig({
  site: 'https://itzsahed.cv',
  output: 'static',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
