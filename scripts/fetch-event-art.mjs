/**
 * Downloads the default event pictures (one per city, DECISIONS §20) from Wikimedia Commons at
 * 1600px and records their licence and author in src/assets/images/events/credits.json, which the
 * site shows next to the picture. Run by hand when the list changes:
 *
 *   node scripts/fetch-event-art.mjs
 *
 * Only freely licensed photos without identifiable people (DECISIONS open question 4).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const FILES = {
  valencia: 'File:Ciudad de las Artes y las Ciencias, Valencia, España, 2014-06-29, DD 39.JPG',
  barcelona: 'File:Sagrada Familia - Exterior - 004.jpg',
  madrid: 'File:Edificio Metrópolis, calle de Alcalá, Madrid, España, 2017-05-18, DD 08.jpg',
  porto: 'File:Vista de Oporto desde Vila Nova de Gaia, Portugal, 2019-06-02, DD 08-28 HDR PAN.jpg',
  vaihingen: 'File:Landappbw 235133 1818 Schloss Kaltenstein Vaihingen an der Enz.jpg',
};
const UA = 'lfae-website event art builder (one-off download of 5 images)';
const outDir = 'src/assets/images/events';
mkdirSync(outDir, { recursive: true });

const strip = (html = '') =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const credits = {};
for (const [city, title] of Object.entries(FILES)) {
  const api =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo' +
    '&iiprop=url|extmetadata&iiurlwidth=1600&titles=' +
    encodeURIComponent(title);
  const page = Object.values(
    (await (await fetch(api, { headers: { 'User-Agent': UA } })).json()).query.pages,
  )[0];
  const info = page.imageinfo[0];
  const meta = info.extmetadata;
  const res = await fetch(info.thumburl, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${city}: HTTP ${res.status}`);
  // Longest side 1600px, JPEG q82: keeps each source well under 1 MB.
  await sharp(Buffer.from(await res.arrayBuffer()))
    .rotate()
    .resize(1600, 1600, { fit: 'inside' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(outDir, `${city}.jpg`));
  credits[city] = {
    author: strip(meta.Artist?.value),
    license: meta.LicenseShortName?.value ?? '',
    licenseUrl: meta.LicenseUrl?.value ?? '',
    source: info.descriptionurl,
  };
  console.warn(`event art: ${city} ← ${title} (${credits[city].license}, ${credits[city].author})`);
  await new Promise((r) => setTimeout(r, 500));
}
writeFileSync(join(outDir, 'credits.json'), `${JSON.stringify(credits, null, 2)}\n`);
