// P1 / P2 / P2b Pinterest image pins (1000x1500), agreed with Antigravity 2026-12-07 (CRO_PLAN.md):
//   P1  problem -> fix: keyword kicker + short teaser title, room photo with numbered markers, 3 product tiles -> room page
//   P2  gift by person: 2x2 product grid with short labels -> that gift guide (variant B = dark look)
//   P2b gift quiz: collage of picks from several guides -> /gift-quiz
// Teaser on the image (<= 8 words), never prices or ratings; #ad on the image and in every description.
// spec: scripts/p-pins.json. Output: public/images/pins/p/<id>.jpg (deploy before upload) and
// ../pinterest-uploads/p-pins.csv (bulk-create columns; add it with tools/pin_queue.py or upload directly).
// usage: node scripts/make-p-pins.mjs [id ...]
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { text, wrap } from './pin-text.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dailydecorinspo.vercel.app';
const HOST = 'dailydecorinspo.vercel.app';
const W = 1000, H = 1500, CX = W / 2;
const AD = '#ad As an Amazon Associate, I earn from qualifying purchases.';
const LIGHT = { bg: '#f6f7f4', ink: '#14232b', ink2: '#3d5560', accent: '#1f5260', soft: '#e4ebe8', pillInk: '#f3f8f7', muted: '#6b7f88' };
const DARK = { bg: '#11181c', ink: '#f3f8f7', ink2: '#cfd9dc', accent: '#8fcfc5', soft: '#1d2a30', pillInk: '#11181c', muted: '#9fb3ba' };
const F = { display: 'archBold', sans: 'arch', bold: 'archBold' };

const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'p-pins.json'), 'utf8'));
const rooms = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'rooms.json'), 'utf8')).rooms;
const gifts = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'gifts.json'), 'utf8'));
const cats = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'categories.json'), 'utf8'));
const only = process.argv.slice(2);
const OUT = path.join(ROOT, 'public', 'images', 'pins', 'p');
fs.mkdirSync(OUT, { recursive: true });

const giftItem = (asin) => {
  for (const g of gifts) { const it = g.items.find((x) => x.asin === asin); if (it) return it; }
  throw new Error(`asin ${asin} is in no gift guide`);
};
const tile = (img, size) => sharp(path.join(ROOT, 'public', img)).resize(size, size, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).toBuffer();
const badge = (x, y, n, c) => `<circle cx="${x}" cy="${y}" r="28" fill="${c.accent}" stroke="#ffffff" stroke-width="4"/>` +
  text(String(n), { font: F.bold, size: 30, x, y: y + 11, anchor: 'middle', fill: c === DARK ? DARK.bg : '#ffffff' });

// kicker + title block; returns [svg, bottom y]
function head(p, c, y0 = 110) {
  const words = p.onImage.trim().split(/\s+/).length;
  if (words > 8) console.warn(`warning ${p.id}: on-image title has ${words} words (max 8)`);
  let s = text(p.kicker, { font: F.bold, size: 32, x: CX, y: y0, anchor: 'middle', fill: c.accent, maxWidth: 900 });
  const lines = wrap(p.onImage, { font: F.display, size: 76, maxWidth: 880, maxLines: 3 });
  let y = y0 + 92;
  lines.forEach((l) => { s += text(l, { font: F.display, size: 76, x: CX, y, anchor: 'middle', fill: c.ink }); y += 86; });
  return [s, y - 86];
}
// URL pill + #ad line at the bottom
function foot(url, c, y = 1380) {
  const label = HOST + url;
  const w = Math.min(900, label.length * 19 + 90);
  return `<rect x="${CX - w / 2}" y="${y}" width="${w}" height="72" rx="36" fill="${c.accent}"/>` +
    text(label, { font: F.bold, size: 34, x: CX, y: y + 48, anchor: 'middle', fill: c.pillInk, maxWidth: w - 60 }) +
    text('#ad  ·  Affiliate links', { font: F.sans, size: 24, x: CX, y: y + 108, anchor: 'middle', fill: c.muted });
}

async function p1(p) {
  const c = LIGHT, room = rooms[p.room - 1];
  const prods = p.products.map(([n, label]) => {
    const x = room.products.find((q) => q.number === n);
    if (!x?.hotspot) throw new Error(`${p.id}: room ${p.room} product ${n} missing or has no hotspot`);
    return { ...x, label };
  });
  const [hs, hy] = head(p, c);
  // room photo band: full width, height 640, window placed around the products
  const photo = await sharp(path.join(ROOT, 'public', room.roomImage)).toBuffer();
  const m = await sharp(photo).metadata();
  const bandY = hy + 40, bandH = 640;
  const winW = m.width, winH = Math.round(m.width * bandH / W);
  const ys = prods.map((q) => (q.hotspot.y / 100) * m.height);
  const top = Math.round(Math.min(m.height - winH, Math.max(0, (Math.min(...ys) + Math.max(...ys)) / 2 - winH / 2)));
  const band = await sharp(photo).extract({ left: 0, top, width: winW, height: winH }).resize(W, bandH).toBuffer();
  let s = `<rect width="${W}" height="${H}" fill="${c.bg}"/>` + hs;
  let over = '';
  prods.forEach((q, i) => {
    const x = (q.hotspot.x / 100) * W, y = bandY + (((q.hotspot.y / 100) * m.height - top) / winH) * bandH;
    over += badge(Math.round(x), Math.round(Math.min(bandY + bandH - 34, Math.max(bandY + 34, y))), i + 1, c);
  });
  // product tiles
  const ty = bandY + bandH + 30, tw = 280, gap = 30, x0 = CX - (tw * 3 + gap * 2) / 2;
  const tiles = [];
  for (let i = 0; i < 3; i++) {
    const x = x0 + i * (tw + gap);
    s += `<rect x="${x}" y="${ty}" width="${tw}" height="${tw}" rx="28" fill="#ffffff"/>`;
    tiles.push({ input: await tile(prods[i].image, tw - 40), left: Math.round(x + 20), top: ty + 20 });
    over += badge(x + 34, ty + 34, i + 1, c);
    over += text(prods[i].label, { font: F.bold, size: 30, x: x + tw / 2, y: ty + tw + 44, anchor: 'middle', fill: c.ink, maxWidth: tw });
  }
  const url = `/${p.room}`;
  over += foot(url, c, Math.max(ty + tw + 80, 1340));
  return { layers: [{ input: Buffer.from(svgDoc(s)), left: 0, top: 0 }, { input: band, left: 0, top: bandY }, ...tiles, { input: Buffer.from(svgDoc(over)), left: 0, top: 0 }],
    link: `/room/${room.slug}/`, board: cats[room.category]?.board };
}

async function p2(p) {
  const c = p.variant === 'B' ? DARK : LIGHT;
  const guide = gifts.find((g) => g.slug === p.guide);
  if (!guide) throw new Error(`${p.id}: guide ${p.guide} not found`);
  const items = p.items.map(([asin, label]) => {
    const it = guide.items.find((x) => x.asin === asin);
    if (!it) throw new Error(`${p.id}: ${asin} not in ${p.guide}`);
    return { ...it, label };
  });
  const [hs, hy] = head(p, c);
  let s = `<rect width="${W}" height="${H}" fill="${c.bg}"/>` + hs;
  let over = '';
  const tw = 430, th = 470, gap = 30, gx = CX - tw - gap / 2, gy = hy + 50;
  const layers = [];
  for (let i = 0; i < 4; i++) {
    const x = gx + (i % 2) * (tw + gap), y = gy + Math.floor(i / 2) * (th + gap);
    s += `<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="30" fill="#ffffff"/>`;
    layers.push({ input: await tile(items[i].image, 360), left: x + 35, top: y + 22 });
    over += badge(x + 36, y + 36, i + 1, c);
    over += text(items[i].label, { font: F.bold, size: 30, x: x + tw / 2, y: y + th - 26, anchor: 'middle', fill: LIGHT.ink, maxWidth: tw - 40 });
  }
  over += foot('/gifts', c, Math.max(gy + 2 * th + gap + 40, 1340));
  return { layers: [{ input: Buffer.from(svgDoc(s)), left: 0, top: 0 }, ...layers, { input: Buffer.from(svgDoc(over)), left: 0, top: 0 }],
    link: `/gifts/${guide.slug}/`, board: guide.board };
}

async function p2b(p) {
  const c = p.variant === 'B' ? LIGHT : DARK;
  const [hs, hy] = head(p, c, 200);
  let s = `<rect width="${W}" height="${H}" fill="${c.bg}"/>` + hs;
  s += text(p.sub, { font: F.sans, size: 40, x: CX, y: hy + 80, anchor: 'middle', fill: c.ink2 });
  const tw = 280, gap = 24, gx = CX - (tw * 3 + gap * 2) / 2, gy = hy + 140;
  const layers = [];
  for (let i = 0; i < 6; i++) {
    const x = gx + (i % 3) * (tw + gap), y = gy + Math.floor(i / 3) * (tw + gap);
    s += `<rect x="${x}" y="${y}" width="${tw}" height="${tw}" rx="28" fill="#ffffff"/>`;
    layers.push({ input: await tile(giftItem(p.collage[i]).image, tw - 40), left: x + 20, top: y + 20 });
  }
  const by = gy + 2 * tw + gap + 60;
  let over = `<rect x="${CX - 230}" y="${by}" width="460" height="92" rx="46" fill="${c.accent}"/>` +
    text('Find their gift', { font: F.bold, size: 42, x: CX, y: by + 61, anchor: 'middle', fill: c.pillInk });
  over += text(HOST + '/gift-quiz', { font: F.bold, size: 32, x: CX, y: by + 160, anchor: 'middle', fill: c.ink2 });
  over += text('#ad  ·  Affiliate links', { font: F.sans, size: 24, x: CX, y: by + 210, anchor: 'middle', fill: c.muted });
  return { layers: [{ input: Buffer.from(svgDoc(s)), left: 0, top: 0 }, ...layers, { input: Buffer.from(svgDoc(over)), left: 0, top: 0 }],
    link: '/gift-quiz/', board: 'Christmas Gift Ideas' };
}

const svgDoc = (inner) => `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const publish = (p) => {
  const [hm, plus] = spec.slots[p.slot].split('+');
  const d = new Date(`${p.date}T${hm}:00Z`);
  if (plus) d.setUTCDate(d.getUTCDate() + Number(plus));
  return d.toISOString().slice(0, 19);
};

const rows = [];
for (const p of spec.pins.filter((x) => !only.length || only.includes(x.id))) {
  const r = await (p.type === 'P1' ? p1(p) : p.type === 'P2' ? p2(p) : p2b(p));
  if (!r.board) throw new Error(`${p.id}: no board`);
  const file = path.join(OUT, `${p.id}.jpg`);
  await sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } }).composite(r.layers).jpeg({ quality: 88 }).toFile(file);
  if (p.title.length > 100) throw new Error(`${p.id}: title over 100 chars`);
  const desc = `${p.description}\n\n${p.hashtags}\n\n${AD}`;
  if (desc.length > 500) throw new Error(`${p.id}: description over 500 chars (${desc.length})`);
  rows.push({ Title: p.title, 'Media URL': `${SITE}/images/pins/p/${p.id}.jpg?v=1`, 'Pinterest board': r.board, Thumbnail: '',
    Description: desc, Link: `${SITE}${r.link}?utm_source=pinterest&utm_medium=social&utm_campaign=${p.type.toLowerCase()}&utm_content=${p.id}`,
    'Publish date': publish(p), Keywords: p.keywords });
  console.log(p.id.padEnd(22), publish(p), r.board);
}
const HEAD = ['Title', 'Media URL', 'Pinterest board', 'Thumbnail', 'Description', 'Link', 'Publish date', 'Keywords'];
const q = (v) => (/[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v);
const csvFile = path.join(ROOT, '..', 'pinterest-uploads', 'p-pins.csv');
fs.writeFileSync(csvFile, [HEAD.join(','), ...rows.map((r) => HEAD.map((h) => q(r[h] ?? '')).join(','))].join('\n') + '\n');
console.log(`${rows.length} pins -> public/images/pins/p/, ${path.relative(path.join(ROOT, '..'), csvFile)}`);
