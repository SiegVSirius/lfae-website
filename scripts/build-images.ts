/**
 * Angular image build (DECISIONS §21): makes the responsive files the Astro <Picture> component
 * makes today — AVIF + WebP at the preset widths (never wider than the source) and a fallback in
 * the source format (JPEG → JPEG, other → PNG) at the same widths plus full size — with
 * content-hashed names under /_assets/. Writes:
 *   .angular/images/_assets/*            image files (kept between builds as a cache)
 *   angular/src/generated/images.json   manifest: source path → preset → ProcessedImage
 * Images: content images from content.json, default event pictures, church street maps.
 * Run after scripts/build-content.ts: node scripts/run-ts.mjs scripts/build-images.ts
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';
import {
  fallbackFormat,
  imageFormats,
  imagePresets,
  type ImageCandidate,
  type ImageManifest,
  type ImagePreset,
  type ProcessedImage,
} from '../src/lib/imagePresets';
import { eventArtCity, type EventArtCity } from '../src/lib/eventArtCity';

const root = process.cwd();
const outDir = join(root, '.angular', 'images', '_assets');
const manifestFile = join(root, 'angular', 'src', 'generated', 'images.json');

/** Source path (repo-relative, posix) → presets it is used with. */
const jobs = new Map<string, Set<ImagePreset>>();
const want = (source: string, preset: ImagePreset) =>
  jobs.set(source, (jobs.get(source) ?? new Set()).add(preset));

interface Data {
  image?: string;
  artwork?: EventArtCity;
  church?: string;
}
const content = JSON.parse(
  await readFile(join(root, 'angular', 'src', 'generated', 'content.json'), 'utf8'),
) as { collections: Record<string, { data: Data }[]> };
for (const [name, entries] of Object.entries(content.collections))
  for (const { data } of entries) {
    if (!data.image) continue;
    want(data.image, 'photo');
    if (name === 'programs') want(data.image, 'card');
  }

// Default event pictures: only the cities of events without their own image (as Astro, which
// only processes the pictures a page uses). Cities without a file (e.g. `code`) are skipped.
for (const { data } of content.collections['events'] ?? []) {
  const city = data.image ? undefined : eventArtCity(data.artwork, data.church);
  const file = `src/assets/images/events/${city}.jpg`;
  if (city && existsSync(join(root, file))) want(file, 'photo');
}
for (const file of await readdir(join(root, 'src', 'assets', 'maps')))
  if (file.endsWith('.webp')) want(`src/assets/maps/${file}`, 'map');

await mkdir(outDir, { recursive: true });

let written = 0;
async function emit(
  input: Buffer,
  name: string,
  hash: string,
  format: string,
  width: number | undefined,
): Promise<string> {
  const file = `${name}.${hash}${width ? `.${width}` : ''}.${format}`;
  const target = join(outDir, file);
  if (!existsSync(target)) {
    let pipeline = sharp(input).rotate();
    if (width) pipeline = pipeline.resize({ width, withoutEnlargement: true });
    if (format === 'avif') pipeline = pipeline.avif();
    else if (format === 'webp') pipeline = pipeline.webp();
    else if (format === 'jpg') pipeline = pipeline.jpeg({ mozjpeg: true });
    else pipeline = pipeline.png();
    await pipeline.toFile(target);
    written += 1;
  }
  return `/_assets/${file}`;
}

const manifest: ImageManifest = {};
for (const [source, presets] of [...jobs].sort(([a], [b]) => a.localeCompare(b))) {
  const input = await readFile(join(root, source));
  const meta = await sharp(input).metadata();
  const width = meta.autoOrient?.width ?? meta.width;
  const height = meta.autoOrient?.height ?? meta.height;
  if (!width || !height) throw new Error(`build-images: cannot read size of ${source}`);
  const hash = createHash('sha256').update(input).digest('base64url').slice(0, 10);
  const name = basename(source, extname(source));
  const fallback = fallbackFormat(source);
  const variants: Partial<Record<ImagePreset, ProcessedImage>> = {};
  for (const preset of [...presets].sort()) {
    const widths = imagePresets[preset].widths.filter((w) => w <= width);
    // A fallback candidate at the source width is the full-size fallback file itself (as Astro).
    const candidates = async (format: string): Promise<ImageCandidate[]> =>
      Promise.all(
        widths.map(async (w) => ({
          src: await emit(
            input,
            name,
            hash,
            format,
            format === fallback && w === width ? undefined : w,
          ),
          width: w,
        })),
      );
    variants[preset] = {
      width,
      height,
      sources: await Promise.all(
        imageFormats.map(async (f) => ({ type: `image/${f}`, srcset: await candidates(f) })),
      ),
      fallback: {
        src: await emit(input, name, hash, fallback, undefined),
        srcset: await candidates(fallback),
      },
    };
  }
  manifest[source] = variants;
}

await writeFile(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
console.warn(
  `build-images: ${Object.keys(manifest).length} images, ${written} new files → .angular/images/_assets`,
);
