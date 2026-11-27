/**
 * Builds one static street map per church (DECISIONS §3, §19) from OpenStreetMap tiles and saves
 * it to src/assets/maps/<church-id>.webp, which is committed. Run by hand, NOT on every build:
 *
 *   node scripts/fetch-maps.mjs            # only churches without a map yet
 *   node scripts/fetch-maps.mjs --force    # redo all (e.g. after an address change)
 *
 * About a dozen 256px tiles per church, fetched slowly with an identifying User-Agent, as the OSM
 * tile usage policy asks. The page shows «© OpenStreetMap contributors» (ODbL attribution).
 * The church marker is drawn by the page (HTML/CSS), not baked into the image.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const ZOOM = 16;
const WIDTH = 640;
const HEIGHT = 480;
const TILE = 256;
const TILE_URL = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
const USER_AGENT = 'lfae-website static map builder (one-off, ~12 tiles per map)';

const churchesDir = 'src/content/churches';
const outDir = 'src/assets/maps';
const force = process.argv.includes('--force');
mkdirSync(outDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Web Mercator: degrees → global pixel coordinates at ZOOM. */
function toPixels(lat, lng) {
  const scale = TILE * 2 ** ZOOM;
  const sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

async function buildMap(id, lat, lng) {
  const center = toPixels(lat, lng);
  const left = Math.round(center.x - WIDTH / 2);
  const top = Math.round(center.y - HEIGHT / 2);
  const tx0 = Math.floor(left / TILE);
  const ty0 = Math.floor(top / TILE);
  const tx1 = Math.floor((left + WIDTH - 1) / TILE);
  const ty1 = Math.floor((top + HEIGHT - 1) / TILE);

  const tiles = [];
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      const res = await fetch(TILE_URL(ZOOM, tx, ty), { headers: { 'User-Agent': USER_AGENT } });
      if (!res.ok) throw new Error(`${id}: tile ${tx},${ty} → HTTP ${res.status}`);
      tiles.push({
        input: Buffer.from(await res.arrayBuffer()),
        left: (tx - tx0) * TILE,
        top: (ty - ty0) * TILE,
      });
      await sleep(300);
    }
  }

  const canvas = sharp({
    create: {
      width: (tx1 - tx0 + 1) * TILE,
      height: (ty1 - ty0 + 1) * TILE,
      channels: 3,
      background: '#ffffff',
    },
  }).composite(tiles);
  const file = join(outDir, `${id}.webp`);
  await sharp(await canvas.png().toBuffer())
    .extract({ left: left - tx0 * TILE, top: top - ty0 * TILE, width: WIDTH, height: HEIGHT })
    .modulate({ saturation: 0.55 })
    .webp({ quality: 82 })
    .toFile(file);
  console.warn(`map: ${file} (${tiles.length} tiles)`);
}

for (const name of readdirSync(churchesDir).filter((f) => f.endsWith('.yaml'))) {
  const id = name.replace(/\.yaml$/, '');
  if (!force && existsSync(join(outDir, `${id}.webp`))) continue;
  const yaml = readFileSync(join(churchesDir, name), 'utf8');
  const lat = Number(/^\s+lat:\s*(-?[\d.]+)/m.exec(yaml)?.[1]);
  const lng = Number(/^\s+lng:\s*(-?[\d.]+)/m.exec(yaml)?.[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    console.warn(`map: ${id} has no coordinates, skipped`);
    continue;
  }
  await buildMap(id, lat, lng);
}
