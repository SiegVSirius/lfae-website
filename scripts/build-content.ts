/**
 * Angular content build (DECISIONS §21): reads the YAML files in src/content/, validates them with
 * the same Zod schemas as Astro (src/lib/contentSchema.ts), checks images and church references,
 * drops sample entries (unless SHOW_SAMPLES=true) and writes angular/src/generated/content.json.
 * Only the build-time (prerender) code reads that file; nothing of it is shipped to browsers.
 * Run: node scripts/run-ts.mjs scripts/build-content.ts (part of `npm run ng:build`).
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { parseDocument } from 'yaml';
import { collectionNames, fileSchemas, type CollectionName } from '../src/lib/contentSchema';

const root = process.cwd();
const contentDir = join(root, 'src', 'content');
const outFile = join(root, 'angular', 'src', 'generated', 'content.json');
const showSamples = process.env['SHOW_SAMPLES'] === 'true';

/** Same parser options as Astro's YAML loader (@astrojs/internal-helpers/yaml). */
function parseYaml(source: string): unknown {
  const doc = parseDocument(source, { customTags: ['timestamp'], merge: true, schema: 'core' });
  if (doc.errors.length > 0) throw doc.errors[0];
  return doc.contents === null ? undefined : doc.toJS();
}

const toPosix = (path: string) => path.split('\\').join('/');

interface Entry {
  id: string;
  file: string;
  data: Record<string, unknown>;
}

const errors: string[] = [];
const collections = {} as Record<CollectionName, Entry[]>;

for (const name of collectionNames) {
  const dir = join(contentDir, name);
  const files = (await readdir(dir, { recursive: true }))
    .map(String)
    .filter((f) => /\.ya?ml$/.test(f))
    .sort();
  const entries: Entry[] = [];
  for (const file of files) {
    const full = join(dir, file);
    const id = toPosix(file).replace(/\.ya?ml$/, '');
    const rel = toPosix(relative(root, full));
    const parsed = fileSchemas[name].safeParse(parseYaml(await readFile(full, 'utf8')));
    if (!parsed.success) {
      for (const issue of parsed.error.issues)
        errors.push(`${rel}: ${issue.path.join('.') || '(root)'}: ${issue.message}`);
      continue;
    }
    const data = parsed.data as Record<string, unknown>;
    // Images are paths relative to the YAML file (as in Astro); store them relative to the repo.
    if (typeof data['image'] === 'string') {
      const image = resolve(dirname(full), data['image']);
      if (!existsSync(image)) errors.push(`${rel}: image not found: ${data['image']}`);
      data['image'] = toPosix(relative(root, image));
    }
    if (data['sample'] === true && !showSamples) continue;
    entries.push({ id, file: rel, data });
  }
  collections[name] = entries;
}

// References: an event's `church` must be an existing church entry (Astro's reference()).
const churchIds = new Set(collections.churches.map((c) => c.id));
for (const event of collections.events) {
  const church = event.data['church'];
  if (typeof church === 'string' && !churchIds.has(church))
    errors.push(`${event.file}: church: unknown church "${church}"`);
}

if (errors.length > 0) {
  console.error(`build-content: ${errors.length} problem(s)\n${errors.join('\n')}`);
  process.exit(1);
}

await mkdir(dirname(outFile), { recursive: true });
await writeFile(
  outFile,
  `${JSON.stringify({ generatedAt: new Date().toISOString(), showSamples, collections }, null, 2)}\n`,
);
const counts = collectionNames.map((n) => `${n} ${collections[n].length}`).join(', ');
console.warn(`build-content: ${counts} → ${toPosix(relative(root, outFile))}`);
