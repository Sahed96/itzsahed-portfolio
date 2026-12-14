// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';

// Static output — deploy-ready for Cloudflare Pages (itzsahed.cv).
export default defineConfig({
  site: 'https://itzsahed.cv',
  output: 'static',
  integrations: [sitemap(), react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
