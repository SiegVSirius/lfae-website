/**
 * Lighthouse CI budget (CLAUDE.md "Performance"): performance ≥ 90, accessibility = 100.
 * Runs against the static build in dist/ (run `npm run build` first): one URL per template, PT + ES.
 * Event detail pages expire after the event, so the first upcoming one is discovered from the
 * built sitemap instead of being hard-coded.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- lhci only loads CommonJS config
const { existsSync, readFileSync } = require('node:fs');

const base = 'http://localhost';
const templates = [
  '/',
  '/es/',
  '/igrejas/',
  '/igrejas/lisboa/',
  '/eventos/',
  '/ferramentas/',
  '/ferramentas/ceape/',
  '/ferramentas/imersao/',
  '/recursos/',
  '/es/recursos/',
  '/ofertar/',
  '/contacto/',
  '/sobre-nos/',
  '/sobre-nos/cremos/',
  '/politica-de-privacidade/',
  '/404.html',
];

const sitemap = './dist/sitemap-pt-0.xml';
if (existsSync(sitemap)) {
  const event = [...readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => new URL(m[1]).pathname)
    .find((p) => /^\/eventos\/.+\//.test(p));
  if (event) templates.push(event);
}

module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url: templates.map((p) => base + p),
      numberOfRuns: 1,
      settings: {
        // Mobile emulation + simulated throttling (Lighthouse defaults).
        chromeFlags: '--headless=new --no-sandbox',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
      },
    },
    upload: { target: 'filesystem', outputDir: './.lighthouseci' },
  },
};
