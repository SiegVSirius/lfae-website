// Generates site assets from the owner-supplied brand kit (`brand/`) and font packages.
// Runs automatically before `dev` and `build` (see package.json). Outputs are git-ignored:
// `brand/` is the single source of truth.
//
//   src/assets/brand/   logo + crown SVGs imported by components (inlined at build time)
//   public/             favicon.svg/.ico, favicon-32/192/512.png, apple-touch-icon.png,
//                       site.webmanifest, og-default.png
//   public/fonts/       self-hosted WOFF2 (Latin + Latin-Ext subsets)
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const brand = join(root, 'brand');
const srcAssets = join(root, 'src', 'assets', 'brand');
const pub = join(root, 'public');
const fontsOut = join(pub, 'fonts');

// Brand colours (DECISIONS.md §14). Kept here only for raster generation; CSS uses tokens.css.
const NAVY = '#153240';
const NAVY_700 = '#1D4152';

await Promise.all([srcAssets, pub, fontsOut].map((d) => mkdir(d, { recursive: true })));

// 1. Logo + crown SVGs for components (unchanged copies of the brand masters).
const svgCopies = {
  'lfae-horizontal-reversed.svg': 'Logos/SVG/lfae-horizontal-reversed.svg',
  'lfae-horizontal-navy.svg': 'Logos/SVG/lfae-horizontal-navy.svg',
  'lfae-stacked-reversed.svg': 'Logos/SVG/lfae-stacked-reversed.svg',
  'crown-white.svg': 'Crown/SVG/crown-white.svg',
};
for (const [out, src] of Object.entries(svgCopies)) {
  await copyFile(join(brand, src), join(srcAssets, out));
}

// 2. Watermark crown: the guide specifies "a very large crown in Navy 700 on Navy".
//    Same master path as crown-navy.svg, only the fill changes to Navy 700.
const crownNavy = await readFile(join(brand, 'Crown/SVG/crown-navy.svg'), 'utf8');
await writeFile(
  join(srcAssets, 'crown-watermark.svg'),
  crownNavy.replaceAll(`fill="${NAVY}"`, `fill="${NAVY_700}"`),
);

// 3. Favicons (favicon.svg / .ico are used as supplied; PNG sizes exported from the SVG masters).
await copyFile(join(brand, 'Icons/favicon.svg'), join(pub, 'favicon.svg'));
await copyFile(join(brand, 'Icons/favicon.ico'), join(pub, 'favicon.ico'));
const faviconSvg = await readFile(join(brand, 'Icons/favicon.svg'));
const appIconSvg = await readFile(join(brand, 'Icons/app-icon.svg'));
await sharp(faviconSvg, { density: 384 }).resize(32, 32).png().toFile(join(pub, 'favicon-32.png'));
for (const size of [192, 512]) {
  await sharp(appIconSvg, { density: 300 })
    .resize(size, size)
    .png()
    .toFile(join(pub, `favicon-${size}.png`));
}
// iOS masks the corners itself and shows transparency as black: flatten onto Navy.
await sharp(appIconSvg, { density: 300 })
  .resize(180, 180)
  .flatten({ background: NAVY })
  .png()
  .toFile(join(pub, 'apple-touch-icon.png'));

await writeFile(
  join(pub, 'site.webmanifest'),
  JSON.stringify(
    {
      name: 'Life for All Europe',
      short_name: 'LFAE',
      icons: [
        { src: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/favicon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: NAVY,
      background_color: NAVY,
      display: 'browser',
    },
    null,
    2,
  ) + '\n',
);

// 4. Default social share image (1200×630): reversed horizontal logo centred on Navy.
//    The logo file already contains its own clear space and navy background.
const logo = await sharp(await readFile(join(brand, 'Logos/SVG/lfae-horizontal-reversed.svg')), {
  density: 300,
})
  .resize({ width: 900 })
  .png()
  .toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: NAVY } })
  .composite([{ input: logo, gravity: 'center' }])
  .png()
  .toFile(join(pub, 'og-default.png'));

// 5. Fonts (SIL OFL, same families as brand/Fonts) — WOFF2, Latin + Latin-Ext only.
const fontFiles = {
  '@fontsource-variable/outfit/files': [
    'outfit-latin-wght-normal.woff2',
    'outfit-latin-ext-wght-normal.woff2',
  ],
  '@fontsource-variable/source-sans-3/files': [
    'source-sans-3-latin-wght-normal.woff2',
    'source-sans-3-latin-ext-wght-normal.woff2',
    'source-sans-3-latin-wght-italic.woff2',
    'source-sans-3-latin-ext-wght-italic.woff2',
  ],
  '@fontsource/caveat-brush/files': [
    'caveat-brush-latin-400-normal.woff2',
    'caveat-brush-latin-ext-400-normal.woff2',
  ],
};
for (const [dir, files] of Object.entries(fontFiles)) {
  for (const f of files) await copyFile(join(root, 'node_modules', dir, f), join(fontsOut, f));
}
for (const f of ['Outfit-OFL.txt', 'SourceSans3-OFL.txt', 'CaveatBrush-OFL.txt']) {
  await copyFile(join(brand, 'Fonts', f), join(fontsOut, f));
}

console.warn('build-assets: brand assets, favicons, OG image and fonts generated.');
