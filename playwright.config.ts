import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;
/** Set to test a deployed site instead of the local build, e.g. the workers.dev URL. */
const remote = process.env['PLAYWRIGHT_BASE_URL'];

/**
 * E2E + accessibility smoke tests against the production build (`dist/`), served by
 * `astro preview`. Run `npm run build` first (CI does both). The route list always comes from
 * the local `dist/` sitemaps, so build the same commit you test remotely.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: remote ?? `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // Static checks (axe contrast, layout) run on the final state, not mid-animation. Motion is
    // CSS-only and off under reduced motion anyway (src/styles/base.css).
    reducedMotion: 'reduce',
  },
  ...(remote
    ? {}
    : {
        webServer: {
          command: `npx astro preview --port ${PORT}`,
          url: `http://localhost:${PORT}/`,
          reuseExistingServer: !process.env['CI'],
          timeout: 60_000,
        },
      }),
  projects: [
    { name: 'unit', testMatch: /unit\/.*\.spec\.ts/ },
    {
      name: 'desktop',
      testMatch: /e2e\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      testMatch: /e2e\/(menu|a11y)\.spec\.ts/,
      use: { ...devices['Pixel 7'] },
    },
  ],
});
