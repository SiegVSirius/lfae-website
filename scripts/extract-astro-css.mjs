// Migration helper (DECISIONS §21): copies the scoped <style> block of an .astro component into a
// CSS file for its Angular component (default ViewEncapsulation.Emulated). Astro scopes every
// compound selector with `[data-astro-cid-…]`; Angular adds `[_ngcontent-…]` the same way, and
// Astro's `:global(x)` is Angular's `::ng-deep x`. With `--host`, every selector is wrapped in
// `:host(…)` (for attribute components whose host is the element itself, e.g. `<a lfae-button>`).
// Usage: node scripts/extract-astro-css.mjs <in.astro> <out.css> [--host]
import { readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

const [input, output, flag] = process.argv.slice(2);
if (!input || !output)
  throw new Error('Usage: extract-astro-css.mjs <in.astro> <out.css> [--host]');
const source = await readFile(input, 'utf8');
// The component's scoped style block: `<style>` without attributes (is:inline blocks are skipped).
const blocks = [...source.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1] ?? '');
if (blocks.length === 0) throw new Error(`${input}: no <style> block`);
/** `:global(x)` → `::ng-deep x`, with balanced parentheses inside x (e.g. `:not(:first-child)`). */
function unglobal(text) {
  let out = '';
  let i = 0;
  for (let at = text.indexOf(':global(', i); at >= 0; at = text.indexOf(':global(', i)) {
    let depth = 1;
    let j = at + ':global('.length;
    for (; j < text.length && depth > 0; j += 1) {
      if (text[j] === '(') depth += 1;
      else if (text[j] === ')') depth -= 1;
    }
    out += `${text.slice(i, at)}::ng-deep ${text.slice(at + ':global('.length, j - 1)}`;
    i = j;
  }
  return out + text.slice(i);
}

let css = unglobal(blocks.join('\n')).replace(/^ {2}/gm, '').trim();
if (flag === '--host') {
  // Selector lists before `{` (not @-rules): wrap each selector in :host(…).
  css = css.replace(/(^|[;{}]\s*)([^@;{}][^;{}]*?)\s*\{/g, (_, lead, selectors) => {
    const wrapped = selectors
      .split(',')
      .map((s) => `:host(${s.trim()})`)
      .join(',\n');
    return `${lead}${wrapped} {`;
  });
}
await writeFile(
  output,
  `/* From ${basename(input)} (scoped styles; :global(x) → ::ng-deep x${flag === '--host' ? '; selectors on the host element' : ''}). */\n${css}\n`,
);
console.warn(`extract-astro-css: ${input} → ${output}`);
