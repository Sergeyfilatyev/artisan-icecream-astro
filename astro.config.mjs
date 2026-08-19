import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: cloudflare({
    platformProxy: {
      enabled: true,
      configPath: './wrangler.json',
    },
  }),
  integrations: [react()],
  i18n: {
    defaultLocale: 'ru',
    locales: ['ru', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    esbuild: {
      banner: 'if (typeof MessageChannel === "undefined") { globalThis.MessageChannel = class MessageChannel { constructor() { this.port1 = { onmessage: null, postMessage: () => {}, close: () => {} }; this.port2 = { onmessage: null, postMessage: () => {}, close: () => {} }; } }; }',
    },
  },
});
