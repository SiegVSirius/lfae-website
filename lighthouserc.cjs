/**
 * Lighthouse CI budget (CLAUDE.md "Performance"): performance ≥ 90, accessibility = 100.
 * Runs against the static build in dist/ (run `npm run build` first). One URL per template, PT + ES.
 * Only permanent URLs: event detail pages expire after the event, so none is listed here.
 */
module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url: [
        'http://localhost/',
        'http://localhost/es/',
        'http://localhost/sobre-nos/',
        'http://localhost/igrejas/',
        'http://localhost/igrejas/torres-vedras/',
        'http://localhost/eventos/',
        'http://localhost/es/eventos/',
        'http://localhost/programas/ceape/',
        'http://localhost/sobre-nos/cremos/',
        'http://localhost/politica-de-privacidade/',
        'http://localhost/recursos/',
        'http://localhost/doar/',
        'http://localhost/contacto/',
        'http://localhost/404.html',
      ],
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
