// Free printable for guide readers: page 1 room measuring sheet, page 2 palette card (US Letter, 150 dpi).
// Renders PNG pages with the site's fonts (pin-text.mjs); scripts/make_printable_pdf.py joins them into
// public/printables/room-planner.pdf. Usage: node scripts/make-printable.mjs && python scripts/make_printable_pdf.py
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { text } from './pin-text.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/printables');
const W = 1275, H = 1650, M = 90;
const C = { ink: '#2b1d14', ink2: '#5e4636', muted: '#8a7261', line: '#cdbca6', accent: '#7a4a2b', sage: '#5f7357', panel: '#f6efe5' };
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const t = (s, o) => text(s, { font: 'sans', size: 26, fill: C.ink2, ...o });
const blank = (x, y, w) => `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${C.line}" stroke-width="2"/>`;
// "Label ______ unit"
const field = (x, y, label, w, unit = '') =>
  t(label, { x, y, font: 'sansBold', fill: C.ink }) + blank(x, y + 44, w) + (unit ? t(unit, { x: x + w + 10, y: y + 40, size: 22, fill: C.muted }) : '');

function header(kicker, title) {
  return rect(0, 0, W, H, '#ffffff') +
    t(kicker, { x: M, y: 110, font: 'sansBold', size: 28, fill: C.sage }) +
    text(title, { font: 'display', size: 72, x: M, y: 195, fill: C.ink }) +
    `<line x1="${M}" y1="235" x2="${W - M}" y2="235" stroke="${C.ink}" stroke-width="3"/>`;
}
const footer = (s) => t(s, { x: W / 2, y: H - 40, anchor: 'middle', size: 22, fill: C.muted });

function page1() {
  let s = header('Daily Decor Inspo printable', 'Room measuring sheet');
  let y = 300;
  s += text('The room', { font: 'display', size: 40, x: M, y, fill: C.ink }); y += 40;
  s += field(M, y, 'Room', 360) + field(M + 420, y, 'Length', 160, 'ft') + field(M + 680, y, 'Width', 160, 'ft') + field(M + 940, y, 'Ceiling', 120, 'ft'); y += 120;
  s += text('Windows', { font: 'display', size: 40, x: M, y, fill: C.ink }); y += 40;
  for (const n of [1, 2, 3]) {
    s += field(M, y, `Window ${n}: width`, 260, 'in') + field(M + 420, y, 'Floor to top of frame', 260, 'in') + field(M + 840, y, 'Wall space each side', 170, 'in');
    y += 100;
  }
  y += 20;
  s += text('Furniture', { font: 'display', size: 40, x: M, y, fill: C.ink }); y += 40;
  s += field(M, y, 'Sofa width', 200, 'in') + field(M + 340, y, 'Sofa back height', 200, 'in') + t('Bed:  Twin   Full   Queen   King', { x: M + 700, y, font: 'sansBold', fill: C.ink }); y += 100;
  s += field(M, y, 'Dining table (in)', 150) + t('x', { x: M + 165, y: y + 40 }) + blank(M + 195, y + 44, 150) + t('Seats', { x: M + 460, y, font: 'sansBold', fill: C.ink }) + blank(M + 460, y + 44, 120) + field(M + 700, y, 'Kitchen island length', 220, 'in'); y += 100;
  s += field(M, y, 'Hall length', 200, 'ft') + field(M + 340, y, 'Hall width', 200, 'in') + field(M + 700, y, 'Art above sofa: width', 220, 'in'); y += 120;
  // rules box
  const bh = 390;
  s += rect(M, y, W - 2 * M, bh, C.panel, 'rx="18"');
  s += text('Numbers to remember', { font: 'display', size: 36, x: M + 30, y: y + 60, fill: C.ink });
  const rules = [
    ['Rug', 'Front legs of all seating on it; 12-18" of floor to the walls. Queen bed: 8\' x 10\' sideways.'],
    ['Dining rug', 'Table plus 24" on every side, so chairs stay on it.'],
    ['Curtains', 'Rod 4"+ above the frame and 8-12" wider each side; hem just kisses the floor.'],
    ['Art', 'Center 57-60" from the floor; 6-10" above a sofa or bed; about 2/3 of its width.'],
    ['Lighting', 'Over a table: 30-36" above, 1/2 to 2/3 of the table width. Island: 30-36" above.'],
  ];
  rules.forEach(([k, v], i) => {
    s += t(k, { x: M + 30, y: y + 115 + i * 54, font: 'sansBold', fill: C.accent, size: 24 });
    s += t(v, { x: M + 200, y: y + 115 + i * 54, size: 24, maxWidth: W - 2 * M - 230 });
  });
  s += footer('Calculators for all of these: dailydecorinspo.vercel.app/guides');
  return s;
}

function page2() {
  let s = header('Daily Decor Inspo printable', 'Room palette card');
  let y = 300;
  s += t('Room', { x: M, y, font: 'sansBold', fill: C.ink }) + blank(M + 90, y + 4, 500); y += 60;
  const boxes = [['Main color, about 60%', 'walls, rug, big furniture', 0.6], ['Secondary, about 30%', 'textiles, wood, cabinets', 0.3], ['Accent, about 10%', 'pillows, art, plants, metal', 0.1]];
  for (const [title, sub] of boxes) {
    s += rect(M, y, 300, 250, '#ffffff', `rx="16" stroke="${C.line}" stroke-width="3" stroke-dasharray="10 8"`);
    s += t('Tape a swatch here', { x: M + 150, y: y + 132, anchor: 'middle', size: 22, fill: C.muted });
    s += t(title, { x: M + 340, y: y + 40, font: 'sansBold', fill: C.ink, size: 30 }) + t(sub, { x: M + 340, y: y + 78, size: 22, fill: C.muted });
    s += field(M + 340, y + 120, 'Color / paint name', 380) + field(M + 340, y + 190, 'Code', 160) + field(M + 640, y + 190, 'LRV', 100);
    y += 290;
  }
  const bh = 340;
  s += rect(M, y, W - 2 * M, bh, C.panel, 'rx="18"');
  s += text('Before you commit', { font: 'display', size: 36, x: M + 30, y: y + 60, fill: C.ink });
  const checks = [
    'Hues are related (neighbors on the color wheel) or neutrals with the same undertone',
    'There is a clear light-to-dark range: light walls, mid textiles, a few dark pieces',
    'Big areas are muted; strong color stays small (the 10%)',
    'Whites, beiges and greys all lean warm, or all lean cool',
    'Swatches checked in daylight and at night under your own bulbs',
  ];
  checks.forEach((c, i) => {
    s += rect(M + 30, y + 92 + i * 48, 28, 28, '#ffffff', `rx="6" stroke="${C.ink2}" stroke-width="2"`);
    s += t(c, { x: M + 80, y: y + 116 + i * 48, size: 24, maxWidth: W - 2 * M - 120 });
  });
  s += footer('Palette checker and every room measured: dailydecorinspo.vercel.app/guides/color-palette');
  return s;
}

fs.mkdirSync(OUT, { recursive: true });
for (const [i, body] of [page1(), page2()].entries()) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`;
  const f = path.join(OUT, `room-planner-p${i + 1}.png`);
  await sharp(Buffer.from(svg)).png().toFile(f);
  console.log('wrote', path.relative(ROOT, f));
}
