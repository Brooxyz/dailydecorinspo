// YouTube channel banner, 2560x1440 PNG: a row of room photos across the full width (seen on TV/desktop),
// the name card inside YouTube's 1546x423 safe area (the only part every device shows).
//
// usage: node scripts/make-youtube-banner.mjs [room numbers...]   -> social/youtube/banner.png (gitignored)
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { text } from './pin-text.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 2560, H = 1440, SAFE = { w: 1546, h: 423 };
const C = { linen: '#faf6f0', ink: '#2b1d14', ink2: '#5e4636', walnut: '#7a4a2b', night: '#1d1612' };

const args = process.argv.slice(2).map(Number).filter(Boolean);
const picks = args.length ? args : [3, 12, 19, 22, 14, 17, 10];
const rooms = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'rooms.json'), 'utf8')).rooms;

// equal vertical slices, each a centre crop of a room photo
const sliceW = Math.ceil(W / picks.length);
const slices = await Promise.all(picks.map(async (n, i) => ({
  input: await sharp(path.join(ROOT, 'public', rooms[n - 1].roomImage)).resize(sliceW, H, { fit: 'cover', position: 'attention' }).toBuffer(),
  left: i * sliceW, top: 0,
})));

const cx = W / 2, cy = H / 2;
const cardW = 1460, cardH = 380, cardX = cx - cardW / 2, cardY = cy - cardH / 2;
const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="${C.night}" fill-opacity="0.18"/>
  ${picks.slice(1).map((_, i) => `<rect x="${(i + 1) * sliceW - 3}" y="0" width="6" height="${H}" fill="${C.linen}"/>`).join('')}
  <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="40" fill="${C.linen}" fill-opacity="0.97"/>
  ${text('Daily Decor Inspo', { font: 'display', size: 132, x: cx, y: cardY + 175, anchor: 'middle', fill: C.ink })}
  <rect x="${cx - 60}" y="${cardY + 214}" width="120" height="4" rx="2" fill="${C.walnut}"/>
  ${text('Styled rooms you can shop piece by piece', { font: 'sans', size: 48, x: cx, y: cardY + 288, anchor: 'middle', fill: C.ink2 })}
  ${text('New room every week  ·  exact Amazon finds', { font: 'sansBold', size: 36, x: cx, y: cardY + 342, anchor: 'middle', fill: C.walnut })}
</svg>`;

const out = path.join(ROOT, 'social', 'youtube', 'banner.png');
fs.mkdirSync(path.dirname(out), { recursive: true });
await sharp({ create: { width: W, height: H, channels: 3, background: C.linen } })
  .composite([...slices, { input: Buffer.from(svg), top: 0, left: 0 }])
  .png({ compressionLevel: 9 })
  .toFile(out);
console.log(out, (fs.statSync(out).size / 1e6).toFixed(1) + ' MB', `safe area ${SAFE.w}x${SAFE.h}, card ${cardW}x${cardH}`);
