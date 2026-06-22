// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  output: 'server',

  site: 'https://rcalendar.adesigns7.workers.dev',

  integrations: [react()],

  // El adaptador (v14, sobre @cloudflare/vite-plugin) emula el runtime de
  // Cloudflare en `astro dev` y carga `.dev.vars` automáticamente.
  adapter: cloudflare(),

  vite: {
    plugins: [tailwindcss()],
  },
});
