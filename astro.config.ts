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
  /**
   * Content Security Policy (DECISIONS §19), emitted by Astro as a <meta> tag with hashes of every
   * script it bundles. Only these third parties are allowed: Cloudflare Turnstile (contact form,
   * loaded on interaction), Cloudflare Web Analytics (if its token is set) and the YouTube player
   * (after a click). Styles allow 'unsafe-inline' because the CSS-only filters generate a small
   * per-page <style>. frame-ancestors can't live in a <meta>: it is in public/_headers.
   */
  // Content Markdown is rendered by src/lib/markdown.ts; no code blocks, so no Shiki (not CSP-safe).
  markdown: { syntaxHighlight: false },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://cloudflareinsights.com",
        'frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com',
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
      ],
      scriptDirective: {
        resources: [
          "'self'",
          'https://challenges.cloudflare.com',
          'https://static.cloudflareinsights.com',
        ],
      },
      styleDirective: { resources: ["'self'", "'unsafe-inline'"] },
    },
  },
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
