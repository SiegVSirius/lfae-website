// Migration helper (DECISIONS §21): copies the scoped <style> block of an .astro component into a
// CSS file for its Angular component (ViewEncapsulation.None). Astro scopes selectors with
// `:where([data-astro-cid-…])`, which adds no specificity, so the plain selectors behave the same;
// `:global(x)` becomes `x`. Usage: node scripts/extract-astro-css.mjs <in.astro> <out.css>
import { readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error('Usage: extract-astro-css.mjs <in.astro> <out.css>');
const source = await readFile(input, 'utf8');
// The component's scoped style block: `<style>` without attributes (is:inline blocks are skipped).
const blocks = [...source.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1] ?? '');
if (blocks.length === 0) throw new Error(`${input}: no <style> block`);
const css = blocks
  .join('\n')
  .replace(/:global\(([^()]*)\)/g, '$1')
  .replace(/^ {2}/gm, '')
  .trim();
await writeFile(
  output,
  `/* From src/components/…/${basename(input)} (scoped styles; :global() removed). */\n${css}\n`,
);
console.warn(`extract-astro-css: ${input} → ${output}`);
