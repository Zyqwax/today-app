import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://today.zyqwax.com',
  output: 'server',
  adapter: cloudflare({
    imageService: 'passthrough',
  }),
  server: {
    port: 4000,
    host: true,
  },
});
