// Runs Lighthouse CI against dist/ using a Chromium started by Playwright.
// Why: on some Windows machines chrome-launcher can't spawn Chromium ("spawn UNKNOWN").
// chrome-launcher reuses an existing browser on the debugging port, so we start one first.
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const port = Number(process.env['LHCI_CHROME_PORT'] ?? 9222);
// Default Playwright launch (headless shell): the binary that starts reliably on Windows and CI.
const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`] });

const code = await new Promise((resolve) => {
  const child = spawn(
    `npx lhci autorun --config=lighthouserc.cjs --collect.settings.port=${port}`,
    {
      stdio: 'inherit',
      shell: true,
      // LHCI's healthcheck needs a Chrome path; the running browser on `port` is what's used.
      env: { ...process.env, CHROME_PATH: process.env['CHROME_PATH'] ?? chromium.executablePath() },
    },
  );
  child.on('exit', (c) => resolve(c ?? 1));
});

await browser.close();
process.exit(code);
