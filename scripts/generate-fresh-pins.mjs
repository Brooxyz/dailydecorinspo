// Fresh pin designs for repeat slots, so Pinterest sees a new pin instead of a near-copy of an old one.
//   finds: product-led grid of white packshots with a price label (no room photo)
//   split: a new crop of the room photo on top, look label and three products below
// Usage: node scripts/generate-fresh-pins.mjs <room> <finds|split> [...pairs]   e.g. 6 finds 2 split
// Output: public/images/pins/fresh/room-NN-<design>.jpg (1000x1500)
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { text, wrap } from './pin-text.mjs';
import { priceLabel, lookTier, aLook } from './price-labels.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const OUT = path.join(PUB, 'images/pins/fresh');
const W = 1000, H = 1500;
const C = { linen: '#faf6f0', oat: '#f3ebe0', ink: '#2b1d14', ink2: '#5e4636', muted: '#8a7261', line: '#e6d8c6', walnut: '#7a4a2b', sage: '#5f7357', white: '#ffffff' };
const rooms = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/rooms.json'), 'utf8')).rooms;
const roomNum = (r) => Number(r.slug.match(/(\d+)$/)[1]);
const shortName = (n) => n.replace(/\s*\([^)]*\)/g, '').replace(/,.*$/, '').trim();
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

async function tile(img, w, h) {
  return sharp(path.join(PUB, img)).resize(w, h, { fit: 'contain', background: '#ffffff' }).flatten({ background: '#ffffff' }).toBuffer();
}

function lines(str, opts, x, y, lh, extra = {}) {
  return wrap(str, opts).map((l, i) => text(l, { ...opts, ...extra, x, y: y + i * lh })).join('');
}

async function finds(room, opts = {}) {
  const items = room.products.slice(0, 8);
  const cols = 2, cw = 430, ch = items.length > 6 ? 228 : 300, gx = 40, gy = 22, x0 = (W - cols * cw - gx) / 2;
  const rows = Math.ceil(items.length / cols);
  const top = items.length > 6 ? 288 : 300;
  const parts = [rect(0, 0, W, H, C.linen)];
  parts.push(text(opts.kicker ?? `${room.products.length} Amazon finds for a`, { font: 'sansBold', size: 32, x: 500, y: 92, anchor: 'middle', fill: C.sage }));
  parts.push(lines(room.title, { font: 'display', size: 70, maxWidth: 880, maxLines: 2 }, 500, 180, 78, { anchor: 'middle', fill: C.ink }));
  const comps = [];
  for (const [i, p] of items.entries()) {
    const x = x0 + (i % cols) * (cw + gx), y = top + Math.floor(i / cols) * (ch + gy);
    parts.push(rect(x, y, cw, ch, C.white, `rx="20" stroke="${C.line}" stroke-width="2"`));
    const img = ch - 92;
    comps.push({ input: await tile(p.image, img, img), left: Math.round(x + 18), top: Math.round(y + 18) });
    const tx = x + img + 34, tw = cw - img - 50;
    parts.push(lines(shortName(p.name), { font: 'sansBold', size: 22, maxWidth: tw, maxLines: 4 }, tx, y + 50, 28, { fill: C.ink }));
    parts.push(text(priceLabel(p), { font: 'sansBold', size: 26, x: x + 18, y: y + ch - 28, fill: C.sage }));
  }
  const by = top + rows * (ch + gy) + 10;
  parts.push(rect(60, by, 880, 1440 - by, C.ink, 'rx="24"'));
  const mid = by + (1440 - by) / 2;
  parts.push(text(opts.bottom ?? lookTier(room.products), { font: 'display', size: 46, x: 500, y: mid - 4, anchor: 'middle', fill: '#fff8f0' }));
  parts.push(text('Tap the pin for every exact link', { font: 'sans', size: 26, x: 500, y: mid + 40, anchor: 'middle', fill: '#e2c9a8' }));
  return { svg: parts.join(''), under: [], comps };
}

async function split(room) {
  // New crop: the upper-middle of the room photo, enlarged 1.3x, so it does not repeat the full-frame pin
  const PH = 860;
  const meta = await sharp(path.join(PUB, room.roomImage)).metadata();
  const scale = 1.3, cw = Math.round(meta.width / scale), chh = Math.round((cw * PH) / W);
  const left = Math.round((meta.width - cw) / 2), topc = Math.round(Math.min(meta.height - chh, meta.height * 0.12));
  const photo = await sharp(path.join(PUB, room.roomImage)).extract({ left, top: topc, width: cw, height: chh }).resize(W, PH).toBuffer();
  const parts = [rect(0, PH, W, H - PH, C.linen)];
  const under = [{ input: photo, left: 0, top: 0 }];
  const comps = [];
  parts.push(rect(40, 40, 330, 58, C.ink, 'rx="29" opacity="0.88"'));
  parts.push(text(`${room.products.length} pieces · ${lookTier(room.products).replace(/ look$/, '')}`, { font: 'sansBold', size: 26, x: 205, y: 78, anchor: 'middle', fill: '#fff8f0', maxWidth: 300 }));
  parts.push(text('Get the whole look', { font: 'sansBold', size: 30, x: 60, y: PH + 70, fill: C.sage }));
  parts.push(lines(room.title, { font: 'display', size: 64, maxWidth: 880, maxLines: 2 }, 60, PH + 148, 70, { fill: C.ink }));
  const nameLines = wrap(room.title, { font: 'display', size: 64, maxWidth: 880, maxLines: 2 }).length;
  const ty = PH + 148 + nameLines * 70 - 20;
  const picks = [...room.products].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 3);
  const tw = 280, th = 1440 - ty;
  for (const [i, p] of picks.entries()) {
    const x = 60 + i * (tw + 20);
    parts.push(rect(x, ty, tw, th, C.white, `rx="18" stroke="${C.line}" stroke-width="2"`));
    const s = Math.min(th - 70, tw - 30);
    comps.push({ input: await tile(p.image, s, s), left: Math.round(x + (tw - s) / 2), top: Math.round(ty + 12) });
    parts.push(text(priceLabel(p), { font: 'sansBold', size: 24, x: x + tw / 2, y: ty + th - 20, anchor: 'middle', fill: C.ink }));
  }
  parts.push(text('Tap for every link', { font: 'sans', size: 24, x: 940, y: PH + 70, anchor: 'end', fill: C.muted }));
  return { svg: parts.join(''), under, comps };
}

// Budget roundups (src/data/roundups.json): same rules as src/lib/roundups.ts, top 8 for the pin
const maxPrice = (r) => { const n = String(r).match(/\d+(?:\.\d+)?/g); return n ? Number(n[n.length - 1]) : Infinity; };
function roundupRoom(r) {
  const seen = new Set(), items = [];
  for (const room of rooms) {
    if (!r.categories.includes(room.category)) continue;
    for (const p of room.products) {
      if (p.store === 'etsy' || maxPrice(p.priceRange) > r.max) continue;
      const key = p.asin || p.amazonUrl || p.name;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(p);
    }
  }
  items.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || maxPrice(a.priceRange) - maxPrice(b.priceRange));
  return { title: r.title.replace(/\s+Under \$\d+$/, ''), products: items.slice(0, 8), total: Math.min(items.length, 12) };
}
if (process.argv[2] === 'picks') {
  const ROUNDUPS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/roundups.json'), 'utf8'));
  const dir = path.join(PUB, 'images/pins/picks');
  fs.mkdirSync(dir, { recursive: true });
  for (const r of ROUNDUPS) {
    const room = roundupRoom(r);
    const { svg, under, comps } = await finds(room, { kicker: 'Small-budget Amazon finds', bottom: `See all ${room.total} picks` });
    const base = await sharp({ create: { width: W, height: H, channels: 3, background: C.linen } }).png().toBuffer();
    const layer = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${svg}</svg>`);
    const out = path.join(dir, `${r.slug}.jpg`);
    await sharp(base).composite([...under, { input: layer, left: 0, top: 0 }, ...comps]).jpeg({ quality: 86 }).toFile(out);
    console.log('wrote', path.relative(ROOT, out));
  }
  process.exit(0);
}

// Christmas gift guides (src/data/gifts.json): one product grid pin per guide
if (process.argv[2] === 'gifts') {
  const GIFTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/gifts.json'), 'utf8'));
  const dir = path.join(PUB, 'images/pins/gifts');
  fs.mkdirSync(dir, { recursive: true });
  for (const g of GIFTS) {
    // even number of tiles (max 8) so the 2-column grid has no empty slot; the button still says the full count
    const shown = Math.min(8, g.items.length - (g.items.length % 2));
    const room = { title: g.title, products: g.items.slice(0, shown) };
    const { svg, under, comps } = await finds(room, { kicker: g.kicker, bottom: `See all ${g.items.length} gift picks` });
    const base = await sharp({ create: { width: W, height: H, channels: 3, background: C.linen } }).png().toBuffer();
    const layer = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${svg}</svg>`);
    const out = path.join(dir, `${g.slug}.jpg`);
    await sharp(base).composite([...under, { input: layer, left: 0, top: 0 }, ...comps]).jpeg({ quality: 86 }).toFile(out);
    console.log('wrote', path.relative(ROOT, out));
  }
  process.exit(0);
}

const args = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
for (let i = 0; i < args.length; i += 2) {
  const n = Number(args[i]), design = args[i + 1];
  const room = rooms.find((r) => roomNum(r) === n);
  if (!room) throw new Error(`room ${n} not found`);
  const { svg, under, comps } = design === 'finds' ? await finds(room) : await split(room);
  const base = await sharp({ create: { width: W, height: H, channels: 3, background: C.linen } }).png().toBuffer();
  // photo (split) under the SVG layer; packshot tiles on top of their white cards
  const layer = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${svg}</svg>`);
  const out = path.join(OUT, `room-${String(n).padStart(2, '0')}-${design}.jpg`);
  await sharp(base).composite([...under, { input: layer, left: 0, top: 0 }, ...comps]).jpeg({ quality: 86 }).toFile(out);
  console.log('wrote', path.relative(ROOT, out));
}
