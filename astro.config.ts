import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

/**
 * Production origin. Override with SITE_URL for previews (e.g. the *.pages.dev URL).
 * Canonical/hreflang/OG URLs are built from it.
 */
const site = process.env['SITE_URL'] ?? 'https://lifeforall-europe.org';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Routing and i18n are handled by src/i18n (localized slugs per locale), not Astro's i18n option.
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/?$/.test(page),
      // One sitemap per locale (DECISIONS §2): sitemap-pt-0.xml, sitemap-es-0.xml.
      chunks: {
        es: (item) => (new URL(item.url).pathname.startsWith('/es/') ? item : undefined),
        pt: (item) => (new URL(item.url).pathname.startsWith('/es/') ? undefined : item),
      },
    }),
  ],
});
