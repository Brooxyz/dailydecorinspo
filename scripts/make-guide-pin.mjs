// Informational Pinterest pins for /guides/*: drawn here (exact diagrams; no AI text), using the site's fonts
// via pin-text.mjs. Output: public/images/guides/<slug>-pin.jpg (1000x1500). Usage: node make-guide-pin.mjs [slug]
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { text } from './pin-text.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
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

// ─── Shared side-view pieces (wall box is 360 x 300; floor at y=290, ceiling at y=14) ───
const FLOOR = 290, CEIL = 14;
const wallLines = () =>
  `<line x1="0" y1="${CEIL}" x2="360" y2="${CEIL}" stroke="${C.furn}" stroke-width="4"/>` +
  `<line x1="0" y1="${FLOOR}" x2="360" y2="${FLOOR}" stroke="${C.furn}" stroke-width="4"/>`;
const windowAt = (x, y, w, h) =>
  rect(x, y, w, h, '#dfe9ee', `stroke="${C.furn}" stroke-width="4"`) +
  `<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="${C.furn}" stroke-width="3"/>` +
  `<line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="${C.furn}" stroke-width="3"/>`;
const curtain = (x, y, w, bottom) => {
  let s = rect(x, y, w, bottom - y, '#efe2cf', `stroke="${C.rugEdge}" stroke-width="2"`);
  for (let fx = x + w / 4; fx < x + w - 2; fx += w / 4)
    s += `<line x1="${fx}" y1="${y + 4}" x2="${fx}" y2="${bottom - 2}" stroke="${C.rugEdge}" stroke-width="1.5" opacity="0.7"/>`;
  return s;
};
const rod = (x1, x2, y) =>
  `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` +
  `<circle cx="${x1}" cy="${y}" r="6" fill="${C.ink}"/><circle cx="${x2}" cy="${y}" r="6" fill="${C.ink}"/>`;
const label = (s, x, y, anchor = 'middle', fill = C.accent, size = 20) => text(s, { font: 'sansBold', size, x, y, anchor, fill });
const sofa = (x, y, w) =>
  furn(x, y, w, 46, C.furnLight) + furn(x - 10, y + 16, 22, 50) + furn(x + w - 12, y + 16, 22, 50) + furn(x + 6, y + 40, w - 12, 30) +
  rect(x + 6, y + 70, 8, 10, C.furn) + rect(x + w - 14, y + 70, 8, 10, C.furn);
const frame = (x, y, w, h) => rect(x, y, w, h, '#f4ead9', `stroke="${C.furn}" stroke-width="5"`) + rect(x + 10, y + 10, w - 20, h - 20, '#d9c4a5');

// ─── Curtains ───
const curtHeight =
  wallLines() + windowAt(130, 110, 100, 150) +
  rod(88, 272, 34) + curtain(88, 38, 40, FLOOR - 2) + curtain(232, 38, 40, FLOOR - 2) +
  dim(300, 110, 300, 40, '', 0, 0) + label('high', 308, 82, 'start');
const curtWidth =
  wallLines() + windowAt(130, 110, 100, 150) +
  rod(70, 290, 60) + curtain(70, 64, 58, FLOOR - 2) + curtain(232, 64, 58, FLOOR - 2) +
  dim(232, 278, 290, 278, '', 0, 0) + dim(70, 278, 128, 278, '', 0, 0) +
  label('8-12"', 99, 270) + label('8-12"', 261, 270);
const curtLength =
  `<line x1="0" y1="${FLOOR}" x2="360" y2="${FLOOR}" stroke="${C.furn}" stroke-width="4"/>` +
  curtain(30, 40, 70, 230) + curtain(145, 40, 70, FLOOR - 3) +
  `<path d="M260 40 H330 V${FLOOR} Q 345 ${FLOOR + 2} 336 ${FLOOR - 4} H254 Q 246 ${FLOOR} 260 ${FLOOR - 10} Z" fill="#efe2cf" stroke="${C.rugEdge}" stroke-width="2"/>` +
  label('Too short', 65, 30, 'middle', C.muted, 18) + label('Kiss: best', 180, 30, 'middle', C.sage, 18) + label('Break', 295, 30, 'middle', C.muted, 18);

// ─── Art ───
const artEye =
  `<line x1="0" y1="${FLOOR}" x2="360" y2="${FLOOR}" stroke="${C.furn}" stroke-width="4"/>` +
  frame(120, 50, 120, 150) + `<circle cx="180" cy="125" r="7" fill="${C.accent}"/>` +
  `<line x1="180" y1="125" x2="292" y2="125" stroke="${C.accent}" stroke-width="2" stroke-dasharray="5 4"/>` +
  dim(292, 125, 292, FLOOR - 2, '', 0, 0) + label('57-60"', 300, 215, 'start');
const artSofa =
  `<line x1="0" y1="${FLOOR}" x2="360" y2="${FLOOR}" stroke="${C.furn}" stroke-width="4"/>` +
  frame(95, 52, 170, 110) + sofa(55, 200, 250) +
  dim(180, 164, 180, 198, '', 0, 0) + label('8"', 196, 188, 'start') +
  dim(95, 34, 265, 34, '', 0, 0) + label('2/3 of the sofa', 180, 26);
const artGallery = (() => {
  const f = [[40, 40, 90, 120], [148, 40, 120, 80], [286, 40, 50, 70], [148, 138, 56, 70], [222, 138, 46, 70], [286, 128, 50, 80], [40, 178, 90, 60]];
  return f.map(([x, y, w, h]) => frame(x, y, w, h)).join('') +
    dim(130, 100, 148, 100, '', 0, 0) + dim(204, 172, 222, 172, '', 0, 0) +
    label('2-3" gaps, all the same', 180, 280, 'middle', C.accent, 20);
})();

// ─── Lighting ───
const chandelier = (cx, y, w) =>
  `<line x1="${cx}" y1="${CEIL}" x2="${cx}" y2="${y}" stroke="${C.ink}" stroke-width="2.5"/>` +
  `<path d="M${cx - w / 2} ${y + 40} Q ${cx} ${y - 14} ${cx + w / 2} ${y + 40} Z" fill="${C.furn}"/>` +
  `<ellipse cx="${cx}" cy="${y + 42}" rx="${w / 2 - 6}" ry="5" fill="#f6d79c"/>`;
const tableSide = (x, y, w) => rect(x, y, w, 12, C.furn, 'rx="3"') + rect(x + 14, y + 12, 10, FLOOR - y - 12, C.furn) + rect(x + w - 24, y + 12, 10, FLOOR - y - 12, C.furn);
const lightTable =
  wallLines() + chandelier(180, 96, 130) + tableSide(70, 200, 220) +
  dim(316, 138, 316, 198, '', 0, 0) + label('30-36"', 300, 128, 'middle') +
  dim(115, 156, 245, 156, '', 0, 0);
const lightIsland =
  wallLines() + rect(40, 196, 280, 94, C.furnLight, 'rx="4"') + rect(30, 186, 300, 12, C.furn, 'rx="3"') +
  `<line x1="120" y1="${CEIL}" x2="120" y2="96" stroke="${C.ink}" stroke-width="2.5"/><line x1="240" y1="${CEIL}" x2="240" y2="96" stroke="${C.ink}" stroke-width="2.5"/>` +
  `<path d="M96 126 L104 96 H136 L144 126 Z" fill="${C.furn}"/><path d="M216 126 L224 96 H256 L264 126 Z" fill="${C.furn}"/>` +
  dim(180, 128, 180, 184, '', 0, 0) + label('30-36"', 192, 162, 'start');
const lightBulbs = (() => {
  const b = [['2700K', '#ffc879', 'living'], ['3000K', '#ffdba8', 'kitchen'], ['4000K', '#fff1dc', 'desk'], ['5000K', '#e6eeff', 'avoid']];
  return b.map(([k, col, use], i) => {
    const cx = 52 + i * 85;
    return `<circle cx="${cx}" cy="120" r="34" fill="${col}" stroke="${C.rugEdge}" stroke-width="2"/>` +
      rect(cx - 13, 152, 26, 26, '#cdbca6', 'rx="4"') +
      label(k, cx, 214, 'middle', C.ink, 20) + label(use, cx, 242, 'middle', i === 3 ? C.muted : C.sage, 17);
  }).join('');
})();

// ─── Color palette ───
const sw = (x, y, w, h, fill) => rect(x, y, w, h, fill, `rx="10" stroke="${C.line}" stroke-width="2"`);
const colorSplit =
  sw(30, 40, 300 * 0.6, 220, '#ece2d2') + sw(30 + 300 * 0.6 + 6, 40, 300 * 0.3 - 6, 220, '#b9977a') + sw(30 + 300 * 0.9 + 6, 40, 300 * 0.1 - 6, 220, '#4a3a30') +
  label('60%', 30 + 90, 290) + label('30%', 30 + 180 + 45, 290) + label('10%', 30 + 285, 290);
const colorHues = (() => {
  const good = ['#efe5d6', '#dcc6a8', '#c39a74', '#a8674a', '#6b4a36'];
  const busy = ['#e9d36a', '#3f7fbf', '#d0553f', '#5aa05a', '#8a5bb0'];
  const row = (cols, y) => cols.map((c, i) => sw(30 + i * 62, y, 54, 80, c)).join('');
  return row(good, 40) + label('Related hues: calm', 180, 148, 'middle', C.sage, 20) +
    row(busy, 172) + label('Clashing hues: busy', 180, 280, 'middle', C.muted, 20);
})();
const colorLight = (() => {
  const ladder = ['#f6f0e6', '#e3d3bd', '#c4a582', '#8f6a4e', '#4a3a30', '#221a15'];
  return ladder.map((c, i) => sw(30 + i * 51, 70, 45, 150, c)).join('') +
    dim(30, 250, 330, 250, '', 0, 0) + label('light', 30, 285, 'start', C.muted, 18) + label('dark', 330, 285, 'end', C.muted, 18);
})();

// ─── Pins ───
const PINS = {
  'rug-size': {
    kicker: 'Rug size cheat sheet', title: ['What Size Rug', 'Do I Need?'], footer: 'Calculator + full chart for every room:',
    panels: [
      ['Living room', "8' x 10'", ['Front legs of sofa and', 'chairs on the rug; 12-18"', 'of floor to the walls'], living],
      ['Queen bed', "8' x 10'", ['Sideways under the lower', 'two-thirds of the bed;', 'about 30" on each side'], bedroom],
      ['Dining table', 'Table + 4 ft', ['24" on every side, so', 'chairs stay on the rug', 'when pulled out'], dining],
    ],
  },
  'curtain-size': {
    kicker: 'Curtain cheat sheet', title: ['How to Hang', 'Curtains'], footer: 'Rod, length and panel calculator:',
    panels: [
      ['Rod height', 'Go high', ['At least 4" above the frame;', 'halfway up or 1-2" under', 'the ceiling looks taller'], curtHeight],
      ['Rod width', 'Frame + 10"', ['8-12" past the frame each', 'side, so open panels cover', 'the wall, not the glass'], curtWidth],
      ['Length', 'Kiss the floor', ['Hem about 1/2" off the floor.', '84" is often too short:', 'try 90, 95 or 96"'], curtLength],
    ],
  },
  'hang-art': {
    kicker: 'Art hanging cheat sheet', title: ['How High to', 'Hang Art'], footer: 'Nail height calculator:',
    panels: [
      ['Open wall', '57-60"', ['From the floor to the', 'center of the art, the', 'height galleries use'], artEye],
      ['Above a sofa or bed', '8" above', ['6-10" gap so they read as', 'one group; art about 2/3', 'of the furniture width'], artSofa],
      ['Gallery wall', '2-3" apart', ['Same gap everywhere;', 'hang the group center', 'at 57-60" too'], artGallery],
    ],
  },
  'color-palette': {
    kicker: 'Color palette cheat sheet', title: ['Room Colors', 'That Just Work'], footer: 'Check your own palette + every room measured:',
    panels: [
      ['The split', '60-30-10', ['Main color on walls and', 'rug, secondary on textiles,', 'a small accent'], colorSplit],
      ['Hues', 'Keep them close', ['Similar hues are rated', 'most harmonious in color', 'studies; contrast stays small'], colorHues],
      ['Lightness', 'Light to dark', ['Light walls, mid textiles,', 'a few dark pieces: lightness', 'contrast makes it crisp'], colorLight],
    ],
  },
  lighting: {
    kicker: 'Lighting cheat sheet', title: ['Light Fixture', 'Size & Height'], footer: 'Fixture size calculator + bulb guide:',
    panels: [
      ['Over a dining table', '30-36" above', ['Width: half to two-thirds', 'of the table; add 3" per', 'foot over an 8 ft ceiling'], lightTable],
      ['Kitchen island', '2 pendants', ['3 for islands over 9 ft;', '30-36" above the counter,', '6" clear of the ends'], lightIsland],
      ['Bulb color', '2700K', ['Warm white for living,', 'bed and dining rooms;', '3000K kitchen and bath'], lightBulbs],
    ],
  },
};

const only = process.argv[2];
for (const [slug, p] of Object.entries(PINS)) {
  if (only && only !== slug) continue;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
<path d="M0 0 L10 5 L0 10 z" fill="${C.accent}"/></marker></defs>
${rect(0, 0, W, H, C.bg)}
${text(p.kicker, { font: 'sansBold', size: 30, x: 500, y: 92, anchor: 'middle', fill: C.sage })}
${text(p.title[0], { font: 'display', size: 92, x: 500, y: 200, anchor: 'middle', fill: C.ink, maxWidth: 900 })}
${text(p.title[1], { font: 'display', size: 92, x: 500, y: 298, anchor: 'middle', fill: C.ink, maxWidth: 900 })}
${p.panels.map(([t, big, lines, d], i) => panel(350 + i * 362, t, big, lines, d)).join('\n')}
${text(p.footer, { font: 'sans', size: 26, x: 500, y: 1452, anchor: 'middle', fill: C.ink2 })}
${text(`dailydecorinspo.vercel.app/guides/${slug}`, { font: 'sansBold', size: 28, x: 500, y: 1488, anchor: 'middle', fill: C.accent })}
</svg>`;
  const out = path.join(ROOT, `public/images/guides/${slug}-pin.jpg`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toFile(out);
  console.log('wrote', path.relative(ROOT, out));
}
