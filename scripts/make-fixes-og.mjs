// Share images (1200x630) for /fixes/ and each /fixes/<slug>/ list, from src/data/fixes.json packshots.
// Look: cool stone background, petrol-blue type (site palette), Archivo; no prices, no ratings; #ad on the image.
// usage: node scripts/make-fixes-og.mjs   ->  public/images/pins/fixes/<slug>.jpg + fixes.jpg
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { text, wrap } from './pin-text.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lists = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'fixes.json'), 'utf8'));
const OUT = path.join(ROOT, 'public', 'images', 'pins', 'fixes');
fs.mkdirSync(OUT, { recursive: true });
const W = 1200, H = 630;
const C = { bg: '#f6f7f4', ink: '#14232b', ink2: '#3d5560', accent: '#1f5260' };
const tile = (img, size) => sharp(path.join(ROOT, 'public', img)).resize(size, size, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).toBuffer();

async function make(name, kicker, title, images) {
  let s = `<rect width="${W}" height="${H}" fill="${C.bg}"/>`;
  s += text(kicker, { font: 'archBold', size: 28, x: 60, y: 110, fill: C.accent, maxWidth: 520 });
  const lines = wrap(title, { font: 'archBold', size: 58, maxWidth: 520, maxLines: 4 });
  lines.forEach((l, i) => { s += text(l, { font: 'archBold', size: 58, x: 60, y: 190 + i * 66, fill: C.ink }); });
  s += text('thedailydecorinspo.com/fixes', { font: 'archBold', size: 26, x: 60, y: 540, fill: C.accent });
  s += text('#ad Amazon finds we checked', { font: 'arch', size: 22, x: 60, y: 578, fill: C.ink2 });
  // 2x2 (or 2+1) product tiles on the right
  const ts = 250, gap = 20, x0 = 630, y0 = 55;
  const layers = [];
  const imgs = images.slice(0, 4);
  imgs.forEach((_, i) => {
    const x = x0 + (i % 2) * (ts + gap), y = y0 + Math.floor(i / 2) * (ts + gap);
    s += `<rect x="${x}" y="${y}" width="${ts}" height="${ts}" rx="24" fill="#ffffff"/>`;
  });
  for (let i = 0; i < imgs.length; i++) {
    const x = x0 + (i % 2) * (ts + gap), y = y0 + Math.floor(i / 2) * (ts + gap);
    layers.push({ input: await tile(imgs[i], ts - 40), left: x + 20, top: y + 20 });
  }
  const svg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`);
  await sharp(svg).composite(layers).jpeg({ quality: 86 }).toFile(path.join(OUT, `${name}.jpg`));
  console.log('wrote', `public/images/pins/fixes/${name}.jpg`);
}

for (const l of lists) await make(l.slug, l.kicker, l.title, l.items.map((p) => p.image));
await make('fixes', 'Small problems, simple fixes', 'Renter & Small-Space Fixes', lists.map((l) => l.items[0]?.image).filter(Boolean).concat(lists[0]?.items[1]?.image ? [lists[0].items[1].image] : []));

// The two problem pages (src/lib/fixes.ts FIX_PAGES)
const byAsin = Object.fromEntries(lists.flatMap((l) => l.items).map((p) => [p.asin, p.image]));
await make('ugly-things', 'Beige carpet, orange oak, boob lights', 'Start From the Ugly Thing', ['B0GHY1D4P1', 'B0D2GWCPBB', 'B0GZPBYN3H', 'B0B933YMLQ'].map((a) => byAsin[a]));
await make('move-out', 'For renters who want the deposit back', 'How Renter Fixes Come Off', ['B07ZPB382G', 'B0FHVXZRBT', 'B0H73QYD4P', 'B0C4DVXGH7'].map((a) => byAsin[a]));
