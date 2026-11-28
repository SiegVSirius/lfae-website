/**
 * Content Security Policy (DECISIONS §19), framework-free: used by astro.config.ts and by the
 * Angular post-build (scripts/ng-postbuild.ts), which add the hashes of each page's inline scripts.
 * Only these third parties are allowed: Cloudflare Turnstile (contact form, loaded on interaction),
 * Cloudflare Web Analytics (if its token is set) and the YouTube player (after a click). Styles
 * allow 'unsafe-inline' because the CSS-only filters generate a small per-page <style>.
 * frame-ancestors can't live in a <meta>: it is in public/_headers.
 */
export const cspDirectives = [
  "default-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  'frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com',
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
] as const;

export const cspScriptSources = [
  "'self'",
  'https://challenges.cloudflare.com',
  'https://static.cloudflareinsights.com',
] as const;

export const cspStyleSources = ["'self'", "'unsafe-inline'"] as const;
