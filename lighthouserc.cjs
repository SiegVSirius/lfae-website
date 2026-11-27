/**
 * Lighthouse CI budget (CLAUDE.md "Performance"): performance ≥ 90, accessibility = 100.
 * Runs against the static build in dist/ (run `npm run build` first). One URL per template, PT + ES.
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
        'http://localhost/igrejas/exemplo-lisboa/',
        'http://localhost/eventos/',
        'http://localhost/es/eventos/',
        'http://localhost/eventos/exemplo-conferencia-europeia-2027/',
        'http://localhost/programas/ceape/',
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
