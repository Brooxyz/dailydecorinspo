// Informational Pinterest pin for /guides/rug-size/: drawn here (exact, to-scale diagrams; no AI text),
// using the site's fonts via pin-text.mjs. Output: public/images/guides/rug-size-pin.jpg (1000x1500).
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { text } from './pin-text.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/images/guides/rug-size-pin.jpg');
const W = 1000, H = 1500;
const C = { bg: '#fbf7f1', panel: '#ffffff', line: '#e6d8c6', ink: '#2b1d14', ink2: '#5e4636', muted: '#8a7261',
  accent: '#7a4a2b', rug: '#e8d6bd', rugEdge: '#c9ab84', furn: '#8f6a4e', furnLight: '#b8957a', sage: '#5f7357' };
const FT = 24; // px per foot in the diagrams

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const rug = (x, y, w, h) =>
  rect(x, y, w, h, C.rug, `rx="4" stroke="${C.rugEdge}" stroke-width="3"`) +
  rect(x + 10, y + 10, w - 20, h - 20, 'none', `rx="2" stroke="${C.rugEdge}" stroke-width="1.5" stroke-dasharray="6 5"`);
const furn = (x, y, w, h, fill = C.furn) => rect(x, y, w, h, fill, 'rx="6" opacity="0.92"');
const dim = (x1, y1, x2, y2, label, lx, ly) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.accent}" stroke-width="2.5" marker-start="url(#a)" marker-end="url(#a)"/>` +
  text(label, { font: 'sansBold', size: 20, x: lx, y: ly, anchor: 'middle', fill: C.accent });

// Panel: diagram on the left (box 360x300), text on the right
function panel(y, title, size, lines, diagram) {
  const parts = [rect(50, y, 900, 340, C.panel, `rx="22" stroke="${C.line}" stroke-width="2"`)];
  parts.push(`<g transform="translate(70 ${y + 20})">${rect(0, 0, 360, 300, '#f6efe5', 'rx="14"')}${diagram}</g>`);
  parts.push(text(title, { font: 'sansBold', size: 26, x: 465, y: y + 72, fill: C.muted }));
  parts.push(text(size, { font: 'display', size: 64, x: 465, y: y + 150, fill: C.ink, maxWidth: 460 }));
  lines.forEach((l, i) => parts.push(text(l, { font: 'sans', size: 25, x: 465, y: y + 205 + i * 36, fill: C.ink2, maxWidth: 460 })));
  return parts.join('');
}

// Living room: 8'x10' rug, sofa and chairs with front legs on it
const RW = 10 * FT, RH = 8 * FT, RX = (360 - RW) / 2, RY = 44;
const living =
  rug(RX, RY, RW, RH) +
  furn(RX + (RW - 7 * FT) / 2, RY + RH - 1.2 * FT, 7 * FT, 3 * FT) + // sofa, front third on rug
  furn(RX - 1.1 * FT, RY + 1.6 * FT, 2.6 * FT, 2.6 * FT, C.furnLight) + // chair left
  furn(RX + RW - 1.5 * FT, RY + 1.6 * FT, 2.6 * FT, 2.6 * FT, C.furnLight) + // chair right
  rect(RX + (RW - 4 * FT) / 2, RY + 3 * FT, 4 * FT, 2 * FT, '#d8c0a2', 'rx="8" stroke="#b8957a" stroke-width="2"') + // coffee table
  dim(RX, RY - 22, RX + RW, RY - 22, "10'", 180, RY - 32);

// Bedroom: queen bed (5' x 6.7'), 8'x10' rug sideways under the lower two-thirds
const BX = (360 - 5 * FT) / 2, BY = 26, BRY = BY + 2.2 * FT, DY = BY + 5.2 * FT;
const bedroom =
  rug(RX, BRY, RW, RH) +
  furn(BX, BY, 5 * FT, 6.7 * FT, C.furnLight) +
  rect(BX + 8, BY + 8, 5 * FT - 16, 1.3 * FT, '#efe3d2', 'rx="6"') + // pillows
  rect(BX, BY - 6, 5 * FT, 10, C.furn, 'rx="3"') + // headboard
  furn(BX - 2.1 * FT, BY + 4, 1.8 * FT, 1.6 * FT) + // nightstands, off the rug
  furn(BX + 5 * FT + 0.3 * FT, BY + 4, 1.8 * FT, 1.6 * FT) +
  dim(RX + 4, DY, BX - 4, DY, '30"', (RX + BX) / 2, DY - 10) +
  dim(BX + 5 * FT + 4, DY, RX + RW - 4, DY, '30"', (BX + 5 * FT + RX + RW) / 2, DY - 10);

// Dining: 72" x 40" table, rug = table + 24" on every side (8'x10')
const TW = 6 * FT, TH = (40 / 12) * FT, TX = (360 - TW) / 2, TY = 64 + (RH - TH) / 2;
const chairs = [];
for (const i of [0, 1, 2]) {
  const cx = TX + 0.4 * FT + i * 1.9 * FT;
  chairs.push(furn(cx, TY - 1.6 * FT, 1.5 * FT, 1.4 * FT, C.furnLight), furn(cx, TY + TH + 0.2 * FT, 1.5 * FT, 1.4 * FT, C.furnLight));
}
const dining =
  rug(RX, 64, RW, RH) +
  chairs.join('') +
  furn(TX - 1.6 * FT, TY + (TH - 1.5 * FT) / 2, 1.4 * FT, 1.5 * FT, C.furnLight) +
  furn(TX + TW + 0.2 * FT, TY + (TH - 1.5 * FT) / 2, 1.4 * FT, 1.5 * FT, C.furnLight) +
  rect(TX, TY, TW, TH, '#d8c0a2', 'rx="6" stroke="#8f6a4e" stroke-width="2.5"') +
  dim(TX + TW, TY + TH - 8, RX + RW, TY + TH - 8, '', 0, 0) +
  text('24"+', { font: 'sansBold', size: 20, x: (TX + TW + RX + RW) / 2, y: TY + TH + 16, anchor: 'middle', fill: C.accent }) +
  dim(RX, 64 - 22, RX + RW, 64 - 22, "10'", 180, 64 - 32);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
<path d="M0 0 L10 5 L0 10 z" fill="${C.accent}"/></marker></defs>
${rect(0, 0, W, H, C.bg)}
${text('Rug size cheat sheet', { font: 'sansBold', size: 30, x: 500, y: 92, anchor: 'middle', fill: C.sage })}
${text('What Size Rug', { font: 'display', size: 92, x: 500, y: 200, anchor: 'middle', fill: C.ink })}
${text('Do I Need?', { font: 'display', size: 92, x: 500, y: 298, anchor: 'middle', fill: C.ink })}
${panel(350, 'Living room', "8' x 10'", ['Front legs of sofa and', 'chairs on the rug; 12-18"', 'of floor to the walls'], living)}
${panel(712, 'Queen bed', "8' x 10'", ['Sideways under the lower', 'two-thirds of the bed;', 'about 30" on each side'], bedroom)}
${panel(1074, 'Dining table', 'Table + 4 ft', ['24" on every side, so', 'chairs stay on the rug', 'when pulled out'], dining)}
${text('Calculator + full chart for every room:', { font: 'sans', size: 26, x: 500, y: 1452, anchor: 'middle', fill: C.ink2 })}
${text('dailydecorinspo.vercel.app/guides/rug-size', { font: 'sansBold', size: 28, x: 500, y: 1488, anchor: 'middle', fill: C.accent })}
</svg>`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toFile(OUT);
console.log('wrote', path.relative(ROOT, OUT));
