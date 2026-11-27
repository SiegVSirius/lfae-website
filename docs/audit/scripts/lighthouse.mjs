// Phase 4 - Lighthouse for the homepage + one page per template (mobile and desktop).
// Usage (from site-audit/):  tools\node\node.exe scripts\lighthouse.mjs
// Env CHROME_PATH may point to a Chromium binary (defaults to Playwright's).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const OUT = path.join(ROOT, 'lighthouse');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH ||
  path.join(os.homedir(), 'AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe');

const BASE = 'https://lifeforall-europe.org';
const TARGETS = [
  ['home', '/'], ['es', '/es/'], ['about-us', '/about-us/'], ['events', '/events/'], ['churches', '/churches/'],
  ['ceape', '/ceape/'], ['offers', '/offers/'], ['resources', '/resources/'], ['photo-gallery', '/photo-gallery/'],
  ['privacy-policy', '/privacy-policy/'],
];
const sleep = ms => new Promise(r => setTimeout(r, ms));

const summary = [];
for (const formFactor of ['mobile', 'desktop']) {
  for (const [slug, p] of TARGETS) {
    if (formFactor === 'desktop' && !['home', 'events', 'photo-gallery'].includes(slug)) continue;
    // If LH_PORT is set, attach to an already running Chromium (--remote-debugging-port) instead of launching one
    // (workaround for environments where Node cannot spawn the browser: "spawn UNKNOWN").
    const chrome = process.env.LH_PORT ? { port: +process.env.LH_PORT, kill: async () => {} }
      : await chromeLauncher.launch({ chromePath: CHROME, chromeFlags: ['--headless=new', '--no-sandbox'] });
    try {
      const flags = { port: chrome.port, output: ['json', 'html'], logLevel: 'error' };
      const config = formFactor === 'desktop'
        ? { extends: 'lighthouse:default', settings: { formFactor: 'desktop', screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } } }
        : undefined;
      const res = await lighthouse(BASE + p, flags, config);
      const [json, html] = res.report;
      fs.writeFileSync(path.join(OUT, `${slug}-${formFactor}.json`), json);
      fs.writeFileSync(path.join(OUT, `${slug}-${formFactor}.html`), html);
      const lhr = res.lhr, a = lhr.audits;
      const score = k => Math.round((lhr.categories[k]?.score ?? 0) * 100);
      const failing = Object.values(a).filter(x => x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== 'informative' && x.scoreDisplayMode !== 'notApplicable' && x.scoreDisplayMode !== 'manual')
        .sort((x, y) => (y.details?.overallSavingsMs || 0) - (x.details?.overallSavingsMs || 0))
        .map(x => ({ id: x.id, title: x.title, score: x.score, display: x.displayValue || null, savingsMs: x.details?.overallSavingsMs || null, savingsBytes: x.details?.overallSavingsBytes || null }));
      const row = {
        slug, url: BASE + p, formFactor,
        performance: score('performance'), accessibility: score('accessibility'), bestPractices: score('best-practices'), seo: score('seo'),
        LCP: a['largest-contentful-paint']?.displayValue, FCP: a['first-contentful-paint']?.displayValue, CLS: a['cumulative-layout-shift']?.displayValue,
        TBT: a['total-blocking-time']?.displayValue, SI: a['speed-index']?.displayValue, TTFB: a['server-response-time']?.displayValue,
        totalBytes: a['total-byte-weight']?.numericValue, requests: a['network-requests']?.details?.items?.length,
        lcpElement: a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet || null,
        failing,
      };
      summary.push(row);
      console.log(`${formFactor.padEnd(7)} ${slug.padEnd(16)} P${row.performance} A${row.accessibility} BP${row.bestPractices} SEO${row.seo} LCP=${row.LCP} CLS=${row.CLS} TBT=${row.TBT} ${Math.round(row.totalBytes / 1024)}KB`);
    } catch (e) {
      console.log(`ERR ${formFactor} ${slug}: ${e.message}`);
      summary.push({ slug, formFactor, error: e.message });
    } finally {
      await chrome.kill();
    }
    await sleep(2000);
  }
}
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
