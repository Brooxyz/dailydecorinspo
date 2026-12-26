// To-scale diagrams for P6 guide pins (make-p-pins.mjs). Each returns SVG for a 360x270 box.
// Numbers come from src/app/guides/*/page.tsx: change them there first, then here.
import { text } from './pin-text.mjs';
const C = { ink: '#14232b', accent: '#1f5260', rug: '#cfdfdf', rugEdge: '#7fa3a8', furn: '#5b7480', furnLight: '#a9bcc0', wood: '#cdb691', woodEdge: '#9c835c', fabric: '#dfe7e4', glass: '#dcebf2', muted: '#6b7f88' };
const BW = 360, BH = 270;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const line = (x1, y1, x2, y2, c = C.furn, w = 4) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
// teaser pins (P6 panel "hide": true) draw the diagram without its numbers
let labels = true;
export const setLabels = (on) => { labels = on; };
const label = (s, x, y, anchor = 'middle', size = 23, fill = C.accent) => (labels ? text(s, { font: 'archBold', size, x, y, anchor, fill }) : '');
const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.accent}" stroke-width="3" marker-start="url(#a)" marker-end="url(#a)"/>`;
const rugBox = (x, y, w, h) => rect(x, y, w, h, C.rug, `rx="4" stroke="${C.rugEdge}" stroke-width="3"`) + rect(x + 8, y + 8, w - 16, h - 16, 'none', `stroke="${C.rugEdge}" stroke-width="1.5" stroke-dasharray="6 5"`);
const chair = (x, y, s) => rect(x, y, s, s, C.furnLight, `rx="6" stroke="${C.furn}" stroke-width="2"`);
export const DEFS = `<defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.accent}"/></marker></defs>`;

// Bed from above, feet: rug lies sideways under the lower two-thirds
function bed({ bedW, rugL, rugD, side }) {
  const F = 21.5, cx = BW / 2, top = 14, bw = bedW * F, bh = 6.67 * F, rw = rugL * F, ry = top + 2.2 * F;
  const bx = cx - bw / 2, rx = cx - rw / 2, ns = 1.7 * F, dy = top + 5.3 * F;
  const pillows = bedW > 4 ? [bx + 8, cx + 4].map((x) => rect(x, top + 10, bw / 2 - 12, 26, '#ffffff', 'rx="7"')).join('') : rect(bx + 8, top + 10, bw - 16, 26, '#ffffff', 'rx="7"');
  return rugBox(rx, ry, rw, rugD * F) + rect(bx, top, bw, bh, C.furnLight, `rx="8" stroke="${C.furn}" stroke-width="2"`) + pillows + rect(bx - 3, top - 7, bw + 6, 9, C.furn, 'rx="3"') +
    rect(bx - ns - 6, top, ns, ns, C.wood, `rx="4" stroke="${C.woodEdge}" stroke-width="2"`) + rect(bx + bw + 6, top, ns, ns, C.wood, `rx="4" stroke="${C.woodEdge}" stroke-width="2"`) +
    arrow(rx, dy, bx, dy) + arrow(bx + bw, dy, rx + rw, dy) + label(side, (rx + bx) / 2, dy - 12) + label(side, (rx + rw + bx + bw) / 2, dy - 12);
}
const frame = (x, y, w, h) => rect(x, y, w, h, '#ffffff', `stroke="${C.ink}" stroke-width="4"`) + rect(x + 7, y + 7, w - 14, h - 14, C.wood, 'opacity="0.75"');
// Sofa from the front, inches; art width and the 8" gap to scale
function sofaArt({ sofaW, artW, artH = 24, pieces = 1, gap = 2.5, artLabel, gapLabel = '8"' }) {
  const S = 3.1, cx = BW / 2, floor = 256, sw = sofaW * S, sh = 33 * S, sy = floor - sh - 6, sx = cx - sw / 2;
  const ah = artH * S, aw = artW * S, ax = cx - aw / 2, ay = sy - 8 * S - ah, pw = (aw - (pieces - 1) * gap * S) / pieces;
  let s = line(0, floor, BW, floor);
  for (let i = 0; i < pieces; i++) s += frame(ax + i * (pw + gap * S), ay, pw, ah);
  s += rect(sx + 10, sy, sw - 20, sh * 0.62, C.furnLight, `rx="12" stroke="${C.furn}" stroke-width="2"`) + rect(sx + 16, sy + sh * 0.5, sw - 32, sh * 0.32, '#bccacd', `rx="6" stroke="${C.furn}" stroke-width="2"`) +
    rect(sx, sy + sh * 0.27, 26, sh * 0.62, C.furnLight, `rx="9" stroke="${C.furn}" stroke-width="2"`) + rect(sx + sw - 26, sy + sh * 0.27, 26, sh * 0.62, C.furnLight, `rx="9" stroke="${C.furn}" stroke-width="2"`) +
    rect(sx + 10, floor - 12, 8, 11, C.ink) + rect(sx + sw - 18, floor - 12, 8, 11, C.ink);
  s += arrow(cx, ay + ah + 2, cx, sy) + label(gapLabel, cx + 14, sy - 5, 'start', 21);
  if (artLabel) s += arrow(ax, ay - 13, ax + aw, ay - 13) + label(artLabel, cx, ay - 23, 'middle', 22);
  return s;
}
function galleryGrid() {
  const w = 82, h = 92, g = 17, x0 = (BW - 3 * w - 2 * g) / 2, y0 = 22; let s = '';
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) s += frame(x0 + c * (w + g), y0 + r * (h + g), w, h);
  return s + label('same gap everywhere', BW / 2, 254, 'middle', 22);
}
function galleryMixed() { // wall elevation, 2.5 px per inch: group center 58.5" above the floor
  const S = 2.5, floor = 258, cy = floor - 58.5 * S;
  const f = [[48, -62, 70, 58], [48, 4, 70, 58], [125, -62, 92, 124], [224, -62, 58, 48], [224, -7, 58, 69]];
  return line(0, floor, BW, floor) + f.map(([x, dy, w, h]) => frame(x, cy + dy, w, h)).join('') +
    `<circle cx="171" cy="${cy}" r="8" fill="${C.accent}"/><line x1="171" y1="${cy}" x2="318" y2="${cy}" stroke="${C.accent}" stroke-width="2.5" stroke-dasharray="6 5"/>` +
    arrow(318, cy, 318, floor - 2) + label('57-60"', 306, 226, 'end');
}
function island({ lenIn, n, S, dims }) { // front view, inches; counter 36" high, shades 33" above it
  const floor = 262, cx = BW / 2, w = lenIn * S, x = cx - w / 2, cy = floor - 36 * S, sw = 13 * S, sh = 10 * S, by = cy - 33 * S;
  let s = line(0, 6, BW, 6) + line(0, floor, BW, floor) + rect(x + 6, cy, w - 12, 36 * S, C.furnLight, `stroke="${C.furn}" stroke-width="2"`) + rect(x, cy - 5, w, 9, C.woodEdge, 'rx="2"');
  const inset = lenIn * (n === 2 ? 0.27 : 0.18) * S, xs = Array.from({ length: n }, (_, i) => x + inset + (i * (w - 2 * inset)) / (n - 1));
  for (const px of xs) s += line(px, 6, px, by - sh, C.ink, 3) + `<path d="M${px - sw / 2} ${by} L${px - sw / 5} ${by - sh} H${px + sw / 5} L${px + sw / 2} ${by} Z" fill="${C.accent}"/>` + `<ellipse cx="${px}" cy="${by}" rx="${sw / 2 - 2}" ry="4" fill="#f6d79c"/>`;
  if (dims) s += arrow(cx, by, cx, cy - 6) + label('30-36"', cx, by - 12) + `<line x1="${x}" y1="${cy - 8}" x2="${x}" y2="${by - 4}" stroke="${C.accent}" stroke-width="2" stroke-dasharray="5 4"/>` + arrow(x, by + 18, xs[0] - sw / 2, by + 18) + label('6"+', (x + xs[0] - sw / 2) / 2, by + 46);
  return s;
}
// Window from the front: n panels of 52" on one rod, drawn as gathered folds
function curtains({ rod, n }) {
  const S = Math.min(2.75, 312 / rod), cx = BW / 2, w = rod * S, x = cx - w / 2, y = 52, floor = 256, left = Math.ceil(n / 2), right = n - left;
  const winX = x + 10 * S, winW = w - 20 * S, pw = Math.min(11 * S, (w / 2 - 14) / Math.max(left, 1));
  let s = line(0, floor, BW, floor) + rect(winX, 84, winW, 112, C.glass, `stroke="${C.furn}" stroke-width="4"`) + line(cx, 84, cx, 196, C.furn, 3) + line(winX, 140, winX + winW, 140, C.furn, 3);
  const panel = (px) => { let p = rect(px, y, pw, floor - y - 3, C.fabric, `stroke="${C.rugEdge}" stroke-width="2.5"`); for (let i = 1; i < 4; i++) p += line(px + (pw * i) / 4, y + 5, px + (pw * i) / 4, floor - 7, C.rugEdge, 1.5); return p; };
  for (let i = 0; i < left; i++) s += panel(x + i * pw);
  for (let i = 0; i < right; i++) s += panel(x + w - (i + 1) * pw);
  return s + line(x - 6, y, x + w + 6, y, C.ink, 6) + `<circle cx="${x - 8}" cy="${y}" r="7" fill="${C.ink}"/><circle cx="${x + w + 8}" cy="${y}" r="7" fill="${C.ink}"/>` +
    arrow(x, 34, x + w, 34) + label(`${rod}" rod`, cx, 24, 'middle', 22);
}
function dining(kind) { // from above, feet
  const cx = BW / 2, cy = BH / 2; let s = '';
  if (kind === 'round') { // 48" table on an 8' round rug
    const F = 30, R = 4 * F, t = 2 * F;
    s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.rug}" stroke="${C.rugEdge}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${R - 9}" fill="none" stroke="${C.rugEdge}" stroke-width="1.5" stroke-dasharray="6 5"/>`;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) s += chair(cx + dx * 1.95 * F - 0.75 * F, cy + dy * 1.95 * F - 0.75 * F, 1.5 * F);
    return s + `<circle cx="${cx}" cy="${cy}" r="${t}" fill="${C.wood}" stroke="${C.woodEdge}" stroke-width="3"/>` + label('48 in', cx, cy + 9, 'middle', 24, C.ink);
  }
  const F = kind === 'rule' ? 36 : 28, tw = 6 * F, th = (40 / 12) * F;
  if (kind === 'six') { // 72 x 40" table on 8' x 10'
    s = rugBox(cx - 5 * F, cy - 4 * F, 10 * F, 8 * F); const x = cx - tw / 2, y = cy - th / 2, c = 1.5 * F;
    for (const i of [0, 1]) { const px = x + 0.9 * F + i * 2.7 * F; s += chair(px, y - 0.8 * F, c) + chair(px, y + th - 0.7 * F, c); }
    s += chair(x - 0.8 * F, cy - c / 2, c) + chair(x + tw - 0.7 * F, cy - c / 2, c);
    return s + rect(x, y, tw, th, C.wood, `rx="6" stroke="${C.woodEdge}" stroke-width="3"`) + label('72 x 40 in', cx, cy + 9, 'middle', 24, C.ink);
  }
  // rule: table edge, chair pulled out, rug edge 24" away
  const edge = 150, rugR = edge + 2 * F * 2.2;
  s = rugBox(-20, 20, rugR + 20, 230) + rect(-10, 60, edge + 10, 150, C.wood, `rx="6" stroke="${C.woodEdge}" stroke-width="3"`) + chair(edge + 22, 96, 78);
  return s + label('table', 74, 143, 'middle', 24, C.ink) + arrow(edge, 228, rugR, 228) + label('24"', (edge + rugR) / 2, 214);
}
export const DIAGRAMS = {
  'bed-twin': () => bed({ bedW: 3.25, rugL: 8, rugD: 5, side: '28"' }),
  'bed-queen': () => bed({ bedW: 5, rugL: 10, rugD: 8, side: '30"' }),
  'bed-king': () => bed({ bedW: 6.33, rugL: 12, rugD: 9, side: '34"' }),
  'gallery-grid': galleryGrid,
  'gallery-sofa': () => sofaArt({ sofaW: 84, artW: 56, artH: 34, pieces: 3, gapLabel: '6-10"' }),
  'gallery-mixed': galleryMixed,
  'island-2': () => island({ lenIn: 84, n: 2, S: 2.95 }),
  'island-3': () => island({ lenIn: 120, n: 3, S: 2.75 }),
  'island-dims': () => island({ lenIn: 84, n: 2, S: 2.95, dims: true }),
  'curtain-2': () => curtains({ rod: 52, n: 2 }),
  'curtain-4': () => curtains({ rod: 104, n: 4 }),
  'curtain-6': () => curtains({ rod: 156, n: 6 }),
  'sofa-72': () => sofaArt({ sofaW: 72, artW: 48, artLabel: '43-54"' }),
  'sofa-84': () => sofaArt({ sofaW: 84, artW: 56, artLabel: '50-63"' }),
  'sofa-96': () => sofaArt({ sofaW: 96, artW: 64, artLabel: '58-72"' }),
  'dining-round': () => dining('round'),
  'dining-six': () => dining('six'),
  'dining-rule': () => dining('rule'),
};
