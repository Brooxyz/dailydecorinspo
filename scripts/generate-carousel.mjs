// Photo carousels from one room (agreed with Antigravity 2026-12-07, CRO_PLAN.md):
//   tiktok/    1080x1920 (TikTok Photo Mode, P4): text inside the app safe zone (x 90-990, y 180-1240)
//   instagram/ 1080x1350 (IG carousel 4:5, P3)
// Slides: 1 cover (room photo + hook), 2..n+1 one product each (room crop with numbered marker + packshot,
// name + one-line why), last: short URL + #ad. Site look: Archivo, linen / petrol / sea glass. No prices or ratings.
// Text comes from tools/out/carousels/room-NN/slides.json (Antigravity writes it; a draft is created if missing):
//   { "room": 40, "hook": "...", "products": [{ "product": 6, "title": "...", "why": "..." }], "end": "..." }
// usage: node scripts/generate-carousel.mjs <room> [--products 6,2,1]
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { text, wrap } from './pin-text.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'dailydecorinspo.vercel.app';
const W = 1080;
const C = { bg: '#f6f7f4', ink: '#14232b', ink2: '#3d5560', accent: '#1f5260', glass: '#8fcfc5', night: '#11181c', onDark: '#f3f8f7', onDark2: '#cfd9dc', muted: '#6b7f88' };
const F = { display: 'archBold', sans: 'arch', bold: 'archBold' };
const SIZES = {
  tiktok: { H: 1920, top: 180, bottom: 1240 },
  instagram: { H: 1350, top: 70, bottom: 1290 },
};

const args = process.argv.slice(2);
const num = Number(args.find((a, i) => /^\d+$/.test(a) && args[i - 1] !== '--products'));
if (!num) throw new Error('usage: node scripts/generate-carousel.mjs <room> [--products 6,2,1]');
const rooms = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'rooms.json'), 'utf8')).rooms;
const room = rooms[num - 1];
if (!room) throw new Error(`room ${num} not found`);
const dir = path.join(ROOT, '..', 'tools', 'out', 'carousels', `room-${String(num).padStart(2, '0')}`);
fs.mkdirSync(dir, { recursive: true });
const specFile = path.join(dir, 'slides.json');
const pi = args.indexOf('--products');
let spec;
if (fs.existsSync(specFile)) spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
else {
  // draft: first three products with a hotspot; Antigravity rewrites the text
  const picks = pi >= 0 ? args[pi + 1].split(',').map(Number) : room.products.filter((p) => p.hotspot).slice(0, 3).map((p) => p.number);
  spec = { room: num, hook: room.title, products: picks.map((n) => { const p = room.products.find((q) => q.number === n); return { product: n, title: p.name.replace(/\s*\([^)]*\)/g, ''), why: p.description }; }),
    end: `Get the exact ${picks.length} links, sizes and in-stock backups.` };
  fs.writeFileSync(specFile, JSON.stringify(spec, null, 2));
  console.log(`draft text written to ${path.relative(path.join(ROOT, '..'), specFile)}; edit it and run again`);
}
const prods = spec.products.map((s) => {
  const p = room.products.find((q) => q.number === s.product);
  if (!p?.hotspot) throw new Error(`room ${num} product ${s.product} missing or has no hotspot`);
  if (s.why && s.why.length > 65) console.warn(`warning: why over 65 chars: ${s.why}`);
  return { ...p, title: s.title, why: s.why };
});
const n = prods.length;

const photo = await sharp(path.join(ROOT, 'public', room.roomImage)).toBuffer();
const pm = await sharp(photo).metadata();
const svg = (H, inner) => Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`);
const roundMask = (w, h, r) => Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" fill="#fff"/></svg>`);
const rounded = async (buf, w, h, r) => sharp(buf).composite([{ input: roundMask(w, h, r), blend: 'dest-in' }]).png().toBuffer();
const lines = (s, o) => wrap(s, o);

// crop of the room photo around a product: returns { buf, mx, my } (marker position inside the crop)
async function cropAround(p, cw, ch, zoom = 1.7) {
  const ww = Math.round(pm.width / zoom), wh = Math.round((ww * ch) / cw);
  const hx = (p.hotspot.x / 100) * pm.width, hy = (p.hotspot.y / 100) * pm.height;
  const left = Math.round(Math.min(pm.width - ww, Math.max(0, hx - ww / 2)));
  const top = Math.round(Math.min(pm.height - wh, Math.max(0, hy - wh / 2)));
  const buf = await sharp(photo).extract({ left, top, width: ww, height: Math.min(wh, pm.height - top) }).resize(cw, ch, { fit: 'cover' }).toBuffer();
  return { buf, mx: ((hx - left) / ww) * cw, my: ((hy - top) / wh) * ch };
}
const marker = (x, y, k) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="44" fill="#ffffff" fill-opacity="0.45"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="30" fill="${C.accent}" stroke="#fff" stroke-width="5"/>` +
  text(String(k), { font: F.bold, size: 32, x, y: y + 11, anchor: 'middle', fill: '#fff' });
const pill = (label, cx, y, { size = 40, fill = C.accent, ink = C.onDark } = {}) => {
  const w = Math.min(900, label.length * size * 0.56 + 90);
  return `<rect x="${(cx - w / 2).toFixed(0)}" y="${y}" width="${w.toFixed(0)}" height="${size * 2}" rx="${size}" fill="${fill}"/>` +
    text(label, { font: F.bold, size, x: cx, y: y + size * 1.36, anchor: 'middle', fill: ink, maxWidth: w - 60 });
};

async function cover(L) {
  const { H, top } = L;
  const bg = await sharp(photo).resize(W, H, { fit: 'cover', position: 'centre' }).toBuffer();
  const hook = lines(spec.hook, { font: F.display, size: 78, maxWidth: 860, maxLines: 3 });
  let s = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.night}" stop-opacity="0.82"/><stop offset="1" stop-color="${C.night}" stop-opacity="0"/></linearGradient></defs>`;
  const gh = 260 + hook.length * 90;
  s += `<rect x="0" y="0" width="${W}" height="${top + gh}" fill="url(#g)"/>`;
  let y = top + 70;
  s += text(`${n} Amazon finds from this room  ·  #ad`, { font: F.bold, size: 30, x: W / 2, y, anchor: 'middle', fill: C.glass });
  y += 100;
  hook.forEach((l) => { s += text(l, { font: F.display, size: 78, x: W / 2, y, anchor: 'middle', fill: C.onDark }); y += 90; });
  s += pill(`Swipe for all ${n}`, W / 2, y - 20, { size: 34, fill: C.bg, ink: C.accent });
  return sharp(bg).composite([{ input: svg(H, s), left: 0, top: 0 }]);
}

async function product(L, p, k) {
  const { H, top, bottom } = L;
  const cw = 900, ch = Math.round((bottom - top) * 0.56), cx0 = (W - cw) / 2;
  const { buf, mx, my } = await cropAround(p, cw, ch);
  const crop = await rounded(buf, cw, ch, 36);
  const pt = 220, px = cx0 + cw - pt - 24, py = top + ch - pt - 24;
  const pack = await rounded(await sharp(path.join(ROOT, 'public', p.image)).resize(pt - 24, pt - 24, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).extend({ top: 12, bottom: 12, left: 12, right: 12, background: '#fff' }).toBuffer(), pt, pt, 28);
  let s = marker(cx0 + mx, top + my, k);
  let y = top + ch + 80;
  s += text(`${k} of ${n}`, { font: F.bold, size: 30, x: W / 2, y, anchor: 'middle', fill: C.accent });
  y += 72;
  lines(p.title, { font: F.bold, size: 54, maxWidth: 880, maxLines: 2 }).forEach((l) => { s += text(l, { font: F.bold, size: 54, x: W / 2, y, anchor: 'middle', fill: C.ink }); y += 64; });
  y += 6;
  lines(p.why || '', { font: F.sans, size: 38, maxWidth: 860, maxLines: 2 }).forEach((l) => { s += text(l, { font: F.sans, size: 38, x: W / 2, y, anchor: 'middle', fill: C.ink2 }); y += 50; });
  if (y > bottom + 10) console.warn(`warning: slide ${k + 1} text ends at y ${y}, below the safe line ${bottom}`);
  return sharp({ create: { width: W, height: H, channels: 3, background: C.bg } })
    .composite([{ input: crop, left: cx0, top }, { input: pack, left: px, top: py }, { input: svg(H, s), left: 0, top: 0 }]);
}

async function end(L) {
  const { H, top, bottom } = L;
  const pw = 520, ph = Math.round(Math.min(560, (bottom - top) * 0.46));
  const pic = await rounded(await sharp(photo).resize(pw, ph, { fit: 'cover' }).toBuffer(), pw, ph, 32);
  const py = top + 40;
  let y = py + ph + 100;
  let s = '';
  lines(spec.end, { font: F.display, size: 56, maxWidth: 880, maxLines: 3 }).forEach((l) => { s += text(l, { font: F.display, size: 56, x: W / 2, y, anchor: 'middle', fill: C.ink }); y += 68; });
  s += pill(`${HOST}/${num}`, W / 2, y + 10, { size: 40 });
  y += 150;
  s += text('Save this post for later', { font: F.bold, size: 32, x: W / 2, y, anchor: 'middle', fill: C.ink2 });
  s += text('#ad  As an Amazon Associate, I earn from qualifying purchases.', { font: F.sans, size: 26, x: W / 2, y: y + 50, anchor: 'middle', fill: C.muted, maxWidth: 900 });
  s += text('Room photo is AI-generated; the products are real.', { font: F.sans, size: 26, x: W / 2, y: y + 88, anchor: 'middle', fill: C.muted, maxWidth: 900 });
  if (y + 88 > bottom + 10) console.warn(`warning: end slide text ends at y ${y + 88}, below the safe line ${bottom}`);
  return sharp({ create: { width: W, height: H, channels: 3, background: C.bg } })
    .composite([{ input: pic, left: (W - pw) / 2, top: py }, { input: svg(H, s), left: 0, top: 0 }]);
}

for (const [name, L] of Object.entries(SIZES)) {
  const out = path.join(dir, name);
  fs.mkdirSync(out, { recursive: true });
  const slides = [await cover(L), ...(await Promise.all(prods.map((p, i) => product(L, p, i + 1)))), await end(L)];
  for (let i = 0; i < slides.length; i++) await slides[i].png({ compressionLevel: 9 }).toFile(path.join(out, `slide-0${i + 1}.png`));
  console.log(`room ${num} ${name}: ${slides.length} slides ${W}x${L.H} -> ${path.relative(path.join(ROOT, '..'), out)}`);
}
