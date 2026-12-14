// Gift guide videos (TikTok / Reels / Shorts), 1080x1920: a title card, then every pick on its own card
// (white packshot on a cream tile, name, budget label), then an end card with where the links are.
// Uses only our packshots (no Amazon photos). No prices, no ratings (Associates rule), #ad on the end card.
//
// usage: node scripts/generate-gift-videos.mjs [slug ...] [--format social|bio|both]
//   social -> social/gifts/<slug>.mp4      (TikTok: "Every link in our profile")
//   bio    -> social/gifts-bio/<slug>.mp4  (Instagram Reels / YouTube Shorts: "Every link in bio")
// Output folders are gitignored (social/).
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import ffmpegPath from 'ffmpeg-static';
import { text, wrap } from './pin-text.mjs';
import { priceLabel } from './price-labels.mjs';
import { watchEndcards } from './endcard-check.mjs';
watchEndcards(); // end card centred within 4 px (tools/endcard_check.py), fails the run otherwise

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 1080, H = 1920, FPS = 30;
const C = { bg: '#f3ebe0', linen: '#faf6f0', tile: '#ffffff', ink: '#2b1d14', ink2: '#5e4636', muted: '#8a7261', walnut: '#7a4a2b', sage: '#5f7357', amber: '#e2aa6c', night: '#2b1d14' };
// UI safe zone shared with the tour videos (TikTok/Reels cover the top bar and the right/bottom edges)
const SAFE = { x0: 60, x1: 920, y0: 260, y1: 1450 };
const CX = W / 2; // true center of the frame; widths stay inside the safe zone width
const INTRO = 1.8, ITEM = 1.25, OUT = 2.6, XF = 0.28; // seconds; XF = crossfade between cards
const TILE = 680, TILE_Y = 440;
const INTRO_Y = 530; // top of the title block, so title + thumbnails sit in the middle of the safe zone

const FORMATS = {
  social: { dir: path.join(ROOT, 'social', 'gifts'), cta: 'dailydecorinspo.vercel.app' },
  bio: { dir: path.join(ROOT, 'social', 'gifts-bio'), cta: 'dailydecorinspo.vercel.app' },
};

const args = process.argv.slice(2);
const fi = args.indexOf('--format');
const fmtArg = fi >= 0 ? args[fi + 1] : 'both';
const formats = fmtArg === 'both' ? ['social', 'bio'] : [fmtArg];
const slugs = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--format');

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const shortName = (n) => n.replace(/\s*\([^)]*\)/g, '').trim();

const svgLayer = (inner) => Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`);

async function packshot(img, size) {
  return sharp(path.join(ROOT, 'public', img)).resize(size, size, { fit: 'contain', background: '#ffffff' }).flatten({ background: '#ffffff' }).toBuffer();
}

async function render(g, fmt) {
  const { dir, cta } = FORMATS[fmt];
  const items = g.items;
  const n = items.length;
  const DUR = INTRO + n * ITEM + OUT;
  const total = Math.round(DUR * FPS);

  // static pieces
  const bg = await sharp({ create: { width: W, height: H, channels: 3, background: C.bg } }).png().toBuffer();
  const tiles = await Promise.all(items.map((p) => packshot(p.image, TILE - 80)));
  const thumbs = await Promise.all(items.slice(0, 3).map((p) => packshot(p.image, 230)));
  const titleLines = wrap(g.title, { font: 'display', size: 84, maxWidth: SAFE.x1 - SAFE.x0, maxLines: 3 });

  const thumbY = INTRO_Y + 280 + titleLines.length * 94;
  const introSvg = (a, dy) => `<g opacity="${a}" transform="translate(0 ${dy})">
      <rect x="${CX - 230}" y="${INTRO_Y}" width="460" height="64" rx="32" fill="${C.walnut}"/>
      ${text('Christmas gift guide', { font: 'sansBold', size: 30, x: CX, y: INTRO_Y + 43, anchor: 'middle', fill: '#fff8f0' })}
      ${titleLines.map((l, i) => text(l, { font: 'display', size: 84, x: CX, y: INTRO_Y + 180 + i * 94, anchor: 'middle', fill: C.ink })).join('')}
      ${text(`${n} picks, every one linked`, { font: 'sansBold', size: 36, x: CX, y: INTRO_Y + 210 + titleLines.length * 94, anchor: 'middle', fill: C.sage })}
      ${[0, 1, 2].map((k) => `<rect x="${CX - 375 + k * 260}" y="${thumbY}" width="230" height="230" rx="28" fill="${C.tile}"/>`).join('')}
    </g>`;

  const itemSvg = (i, a, dy) => {
    const p = items[i];
    const lines = wrap(shortName(p.name), { font: 'sansBold', size: 46, maxWidth: SAFE.x1 - SAFE.x0, maxLines: 2 });
    const ty = TILE_Y + TILE + 90 + dy;
    return `<g opacity="${a}">
      ${text(`${i + 1} / ${n}`, { font: 'sansBold', size: 30, x: CX, y: TILE_Y - 40 + dy, anchor: 'middle', fill: C.muted })}
      <rect x="${CX - TILE / 2}" y="${TILE_Y + dy}" width="${TILE}" height="${TILE}" rx="44" fill="${C.tile}" stroke="#e6d8c6" stroke-width="3"/>
      ${lines.map((l, k) => text(l, { font: 'sansBold', size: 46, x: CX, y: ty + k * 58, anchor: 'middle', fill: C.ink })).join('')}
      ${text(priceLabel(p), { font: 'display', size: 46, x: CX, y: ty + lines.length * 58 + 40, anchor: 'middle', fill: C.walnut })}
    </g>`;
  };

  const EY = 700; // end card block, centered in the safe zone
  const endSvg = (a) => `<g opacity="${a}">
      <rect x="0" y="0" width="${W}" height="${H}" fill="${C.night}"/>
      ${text('Christmas gift guide', { font: 'sansBold', size: 32, x: CX, y: EY, anchor: 'middle', fill: C.amber })}
      ${titleLines.map((l, i) => text(l, { font: 'display', size: 78, x: CX, y: EY + 100 + i * 88, anchor: 'middle', fill: '#f6eee3' })).join('')}
      ${text(`${n} picks from Amazon`, { font: 'sans', size: 34, x: CX, y: EY + 150 + titleLines.length * 88, anchor: 'middle', fill: '#e9dccb' })}
      <rect x="${CX - 300}" y="${EY + 210 + titleLines.length * 88}" width="600" height="92" rx="46" fill="${C.linen}"/>
      ${text(cta, { font: 'sansBold', size: 36, x: CX, y: EY + 269 + titleLines.length * 88, anchor: 'middle', fill: C.walnut, maxWidth: 540 })}
      ${text('#ad  ·  Affiliate links. Product images are AI-made from the real items.', { font: 'sans', size: 24, x: CX, y: SAFE.y1 - 20, anchor: 'middle', fill: '#e9dccb', maxWidth: SAFE.x1 - SAFE.x0 })}
    </g>`;

  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${g.slug}.mp4`);
  const ff = spawn(ffmpegPath, ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
  const write = (buf) => new Promise((res) => (ff.stdin.write(buf) ? res() : ff.stdin.once('drain', res)));

  let cover = null;
  for (let f = 0; f < total; f++) {
    const t = f / FPS;
    const layers = [];
    let svg = '';

    // intro: title + three thumbnails rising in
    const ia = 1 - clamp01((t - (INTRO - XF)) / XF);
    if (ia > 0) {
      const rise = (1 - ease(t / 0.5)) * 40;
      svg += introSvg(ia.toFixed(3), rise.toFixed(1));
      const ty = Math.round(thumbY + rise);
      thumbs.forEach((b, k) => {
        const appear = ease((t - 0.25 - k * 0.12) / 0.35) * ia;
        if (appear <= 0.01) return;
        layers.push({ input: b, left: Math.round(CX - 375 + k * 260), top: ty, blend: 'multiply' });
        if (appear < 0.99) layers.push({ input: svgLayer(`<rect x="${CX - 375 + k * 260}" y="${ty}" width="230" height="230" rx="28" fill="${C.bg}" opacity="${(1 - appear).toFixed(3)}"/>`), left: 0, top: 0 });
      });
    }

    // item cards: crossfade, the packshot settles from 94% to 100%
    for (let i = 0; i < n; i++) {
      const start = INTRO + i * ITEM;
      const a = clamp01((t - (start - XF)) / XF) * (1 - clamp01((t - (start + ITEM - XF)) / XF));
      if (a <= 0.001) continue;
      const k = ease((t - (start - XF)) / 0.6);
      const dy = Math.round((1 - k) * 30); // a number: it is added to positions inside itemSvg
      svg += itemSvg(i, a.toFixed(3), dy);
      const s = Math.round((TILE - 80) * (0.94 + 0.06 * k));
      const img = await sharp(tiles[i]).resize(s, s).toBuffer();
      layers.push({ input: img, left: Math.round(CX - s / 2), top: Math.round(TILE_Y + dy + TILE / 2 - s / 2), blend: 'multiply' });
      if (a < 1) layers.push({ input: svgLayer(`<rect x="${CX - TILE / 2}" y="${TILE_Y + dy}" width="${TILE}" height="${TILE}" rx="44" fill="${C.bg}" opacity="${(1 - a).toFixed(3)}"/>`), left: 0, top: 0 });
    }

    const ea = clamp01((t - (INTRO + n * ITEM - XF)) / 0.45);
    const top = ea > 0 ? endSvg(ea.toFixed(3)) : '';

    // order: text/tiles, packshots on top of their tiles, end card over everything
    const frame = await sharp(bg)
      .composite([{ input: svgLayer(svg), left: 0, top: 0 }, ...layers, ...(top ? [{ input: svgLayer(top), left: 0, top: 0 }] : [])])
      .removeAlpha().raw().toBuffer();
    await write(frame);
    if (f === Math.round(FPS * (INTRO * 0.8))) cover = frame;
  }
  ff.stdin.end();
  await done;
  await sharp(cover, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 88 }).toFile(file.replace(/\.mp4$/, '-cover.jpg'));
  return [path.relative(ROOT, file), DUR.toFixed(1) + ' s', (fs.statSync(file).size / 1e6).toFixed(1) + ' MB'];
}

const gifts = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'gifts.json'), 'utf8'));
const list = slugs.length ? gifts.filter((g) => slugs.includes(g.slug)) : gifts;
for (const g of list) for (const fmt of formats) console.log('gift', fmt, ...(await render(g, fmt)));
