// Pictures for /guides/*, made of the guide's own drawings (GuideDiagrams.tsx) as they stand in the built page, so
// picture and page always show the same thing. Site fonts, white ground, no prices, #ad line. Needs a build (out/).
//   CHARTS: 1200 px wide size charts shown in the guide -> public/images/guides/<file>.png (names, alt: src/lib/guideCharts.ts)
//   PINS: 1000x1500, for "Save this chart to Pinterest" and link previews -> public/images/guides/<slug>-pin.jpg
//         (keep these names: guide pages and old pins use them)
// Usage: node scripts/make-guide-charts.mjs [chart name | <slug>-pin | pins]
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'out');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

// The ceiling light rule has no drawing in the guide, so it is drawn here (same 12 x 14 ft example as the guide's FAQ).
const ROOM = `<svg viewBox="0 0 240 150" font-family="inherit"><rect x="45" y="20" width="150" height="105" fill="var(--surface-2)" stroke="var(--ink)" stroke-width="2"/><circle cx="120" cy="72" r="24" fill="#f3d9a4" stroke="var(--accent)" stroke-width="2"/><text x="120" y="77" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">26 in</text><text x="120" y="142" text-anchor="middle" font-size="13" fill="var(--ink-2)">14 ft</text><text x="38" y="77" text-anchor="end" font-size="13" fill="var(--ink-2)">12 ft</text></svg>`;

// Vanity lights: numbers read from the table in the built lighting guide; vanity, mirror and light drawn to one scale.
function vanityCells() {
  const html = fs.readFileSync(path.join(OUT, 'guides', 'lighting', 'index.html'), 'utf8');
  const part = html.slice(html.indexOf('id="vanity-light-size"'));
  const rows = [...part.slice(part.indexOf('<tbody'), part.indexOf('</tbody>')).matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)]
    .map((m) => [...m[1].matchAll(/<td[^>]*>([^<]*)/g)].map((c) => c[1]));
  const range = (s) => { const m = s.match(/(\d+) to (\d+) in/); if (!m) throw new Error(`no range in "${s}"`); return [+m[1], +m[2]]; };
  const K = 2.7, X = 120;
  const word = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" fill="var(--muted)">${s}</text>`;
  const unit = (cx, light, mirror) => { const l = light * K, m = mirror * K; return `<rect x="${cx - m / 2}" y="46" width="${m}" height="62" fill="#fff" stroke="var(--ink)" stroke-width="2"/>${word(cx, 81, 'mirror')}<rect x="${cx - l / 2}" y="24" width="${l}" height="12" fill="#f3d9a4" stroke="var(--accent)" stroke-width="2"/><path d="M${cx - l / 2} 14H${cx + l / 2}M${cx - l / 2} 9v10M${cx + l / 2} 9v10" stroke="var(--sage)" stroke-width="1.8" fill="none"/>`; };
  const cells = rows.map(([v, l, m]) => {
    const w = parseInt(v, 10), [a, b] = range(l), [c, d] = range(m), two = /two/.test(v), mid = [(a + b) / 2, (c + d) / 2];
    const svg = `<svg viewBox="0 0 240 150"><rect x="${X - w * K / 2}" y="116" width="${w * K}" height="32" fill="var(--surface-2)" stroke="var(--ink)" stroke-width="2"/>${word(X, 136, 'vanity')}${two ? unit(X - w * K / 4, ...mid) + unit(X + w * K / 4, ...mid) : unit(X, ...mid)}</svg>`;
    return [svg, two ? `2 lights, ${a}–${b} in` : `${a}–${b} in light`, two ? `one over each ${c}–${d} in mirror` : `mirror ${c}–${d} in wide`, `${w} in vanity`];
  });
  const h = part.match(/about (\d+) to (\d+) inches[^.]*above the floor/);
  if (rows.length !== 5 || !h) throw new Error('the vanity table or the hanging height in the lighting guide has changed');
  cells.push([`<svg viewBox="0 0 240 150"><path d="M30 146H210" stroke="var(--line)" stroke-width="2"/><rect x="78" y="95" width="84" height="51" fill="var(--surface-2)" stroke="var(--ink)" stroke-width="2"/><rect x="90" y="38" width="60" height="48" fill="#fff" stroke="var(--ink)" stroke-width="2"/><rect x="95" y="18" width="50" height="11" fill="#f3d9a4" stroke="var(--accent)" stroke-width="2"/><path d="M182 29V146M176 29h12M176 146h12" stroke="var(--sage)" stroke-width="1.8"/></svg>`, `${h[1]}–${h[2]} in up`, 'floor to the bottom of the light', 'Every size']);
  return cells;
}

// cells: [start of the drawing's aria-label (or an <svg>), the number, what it means]
const CHARTS = {
  'hang-art': {
    file: 'how-high-to-hang-art-chart.png', height: 1320, title: 'How High to Hang Art',
    cells: [
      ['Art above a sofa', '57–60 in', 'from the floor to the center'],
      ['Art about two-thirds', '2/3 as wide', 'as the sofa or bed below it'],
      ['Gallery wall', '2–3 in apart', 'the same gap everywhere'],
      ['Mirror hung', '6–10 in above', 'a console or a vanity'],
    ],
  },
  'curtain-size': {
    file: 'how-to-hang-curtains-rod-size-chart.png', height: 1320, title: 'How to Hang Curtains',
    cells: [
      ['Curtain rod hung', '4+ in above', 'the window frame'],
      ['Curtain rod extending', '8–12 in past', 'the frame on each side'],
      ['Curtain panels ending', '1/2 in above', 'the floor'],
      ['Gathered curtain panel', '2x as wide', 'as the rod, all panels together'],
    ],
  },
  'lighting': {
    file: 'what-size-light-fixture-chart.png', height: 1320, title: 'What Size Light Fixture?',
    cells: [
      [ROOM, '12 + 14 ft = 26 in', 'room length + width = light width'],
      ['Pendant over a dining', '30–36 in above', 'the dining table'],
      ['Two pendants', '6+ in from', 'each end of the kitchen island'],
      ['Three layers', '3 kinds of light', 'ceiling, task and accent'],
    ],
  },
  'vanity-light': {
    file: 'what-size-light-for-60-inch-vanity-chart.png', height: 1880, title: 'What Size Vanity Light?', guide: 'lighting', cells: vanityCells,
  },
};

const sw = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="var(--line)" stroke-width="1.5"/>`;
const tx = (x, y, s, fill = 'var(--ink-2)') => `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}">${s}</text>`;
const row = (cols, y, h, w = 40, gap = 4) => cols.map((c, i) => sw(120 - (cols.length * (w + gap) - gap) / 2 + i * (w + gap), y, w, h, c)).join('');
const draw = (s) => `<svg viewBox="0 0 240 180">${s}</svg>`;
const SPLIT = draw(sw(12, 24, 130, 116, '#ece2d2') + sw(142, 24, 64, 116, '#c39a74') + sw(206, 24, 22, 116, '#6b7d5f') + tx(77, 164, '60%') + tx(174, 164, '30%') + tx(219, 164, '10%'));
const HUES = draw(row(['#efe5d6', '#dcc6a8', '#c39a74', '#a8674a', '#6b4a36'], 10, 48) + tx(120, 76, 'related: calm', 'var(--sage)') + row(['#e9d36a', '#3f7fbf', '#d0553f', '#5aa05a', '#8a5bb0'], 98, 48) + tx(120, 164, 'clashing: busy'));
const LADDER = draw(row(['#f6f0e6', '#e3d3bd', '#c4a582', '#8f6a4e', '#4a3a30', '#221a15'], 24, 116, 33, 3) + tx(32, 164, 'light') + tx(208, 164, 'dark'));
const BULBS = draw([['2700K', '#ffc879', 'living'], ['3000K', '#ffdba8', 'kitchen'], ['4000K', '#fff1dc', 'desk']].map(([k, c, use], i) => `<circle cx="${42 + i * 78}" cy="58" r="30" fill="${c}" stroke="var(--ink)" stroke-width="1.8"/><rect x="${31 + i * 78}" y="87" width="22" height="18" fill="var(--surface-2)" stroke="var(--ink)" stroke-width="1.8"/>` + tx(42 + i * 78, 130, k, 'var(--ink)') + tx(42 + i * 78, 150, use)).join(''));

// rows: [drawing, small heading, the number, explanation]. rug-size: same facts as its Nov 29 pin until the Jan 5, 2027 check.
const PINS = {
  'rug-size': { title: 'What Size Rug<br>Do I Need?', rows: [
    ['Living room from above', 'Living room', '8 x 10 ft', 'Front legs of sofa and chairs on the rug, 12–18 in of floor to the walls'],
    ['Bed from above', 'Queen bed', '8 x 10 ft', 'Sideways under the lower two-thirds of the bed, about 30 in on each side'],
    ['Dining table from above', 'Dining table', 'Table + 4 ft', '24 in on every side, so chairs stay on the rug when pulled out'],
  ] },
  'curtain-size': { title: 'How to Hang<br>Curtains', rows: [
    ['Curtain rod hung', 'Rod height', '4+ in above', 'the window frame. Halfway to the ceiling, or just under it, looks taller'],
    ['Curtain rod extending', 'Rod width', '8–12 in past', 'the frame on each side, so open panels cover the wall, not the glass'],
    ['Curtain panels ending', 'Length', 'Kiss the floor', 'Hem about 1/2 in above it. 84 in is often too short: try 90, 95 or 96 in'],
  ] },
  'hang-art': { title: 'How High to<br>Hang Art', rows: [
    ['Art above a sofa', 'Height', '57–60 in', 'from the floor to the center of the art, about eye level'],
    ['Art about two-thirds', 'Above a sofa or bed', '2/3 as wide', 'as the furniture, with the frame 6–10 in above it'],
    ['Gallery wall', 'Gallery wall', '2–3 in apart', 'The same gap everywhere. The center of the group goes at 57–60 in too'],
  ] },
  'lighting': { title: 'Light Fixture<br>Size &amp; Height', rows: [
    ['Pendant over a dining', 'Over a dining table', '30–36 in above', 'Half to two-thirds of the table width. Add 3 in per foot over an 8 ft ceiling'],
    ['Two pendants', 'Kitchen island', '2 pendants', '3 for islands over 9 ft. Keep 6 in clear at each end'],
    [BULBS, 'Bulb color', '2700K', 'Warm white for living, bed and dining rooms, 3000K for kitchen and bath'],
  ] },
  'color-palette': { title: 'Room Colors<br>That Just Work', rows: [
    [SPLIT, 'The split', '60-30-10', 'Main color on walls and rug, second on textiles, a small accent'],
    [HUES, 'Hues', 'Keep them close', 'Similar hues are rated most harmonious in color studies'],
    [LADDER, 'Lightness', 'Light to dark', 'Light walls, mid textiles, a few dark pieces: contrast makes it crisp'],
  ] },
};

const css = fs.readdirSync(path.join(OUT, '_next/static/css')).map((f) => fs.readFileSync(path.join(OUT, '_next/static/css', f), 'utf8')).join('\n');
const faces = (css.match(/@font-face\{[^}]*\}/g) || []).filter((f) => /font-family:(Besley|Figtree);/.test(f))
  .map((f) => f.replace(/url\(\/(_next[^)]+)\)/g, (_, p) => `url("file:///${path.join(OUT, p).replaceAll('\\', '/')}")`)).join('\n');
if (!faces) throw new Error('no Besley/Figtree in out/_next/static/css');

const VARS = ':root{--ink:#1f1a17;--ink-2:#463e39;--muted:#6a615a;--line:#e5dfd9;--sage:#2f6b47;--surface-2:#f5f2ee;--surface:#fff;--accent:#a0431c}*{box-sizing:border-box;margin:0}';

/** The drawing itself, or the one in the built guide whose aria-label starts with `start` */
function drawing(slug, start) {
  if (start.startsWith('<svg')) return start;
  const html = fs.readFileSync(path.join(OUT, 'guides', slug, 'index.html'), 'utf8');
  const hit = [...html.matchAll(/<svg [^>]*role="img"[^>]*aria-label="([^"]*)"[\s\S]*?<\/svg>/g)].find((m) => m[1].startsWith(start));
  if (!hit) throw new Error(`${slug}: no drawing starts with "${start}"`);
  return hit[0];
}

async function shoot(body, style, w, h, file) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-chart-'));
  const page = path.join(tmp, 'chart.html'), shot = path.join(tmp, 'chart.png');
  fs.writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>${faces}${VARS}body{width:${w}px;height:${h}px;background:#fff;color:var(--ink);font-family:Figtree;display:flex;flex-direction:column}${style}</style>${body}`);
  const r = spawnSync(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=3000', `--user-data-dir=${path.join(tmp, 'p')}`, `--window-size=${w},${h}`, `--screenshot=${shot}`, `file:///${page.replaceAll('\\', '/')}`], { timeout: 60000 });
  if (!fs.existsSync(shot)) throw new Error(`Chrome made no picture: ${r.stderr}`);
  const dest = path.join(ROOT, 'public', 'images', 'guides', file);
  const img = sharp(shot);
  const info = await (file.endsWith('.jpg') ? img.jpeg({ quality: 90, chromaSubsampling: '4:4:4' }) : img.png({ palette: true, colors: 64, compressionLevel: 9 })).toFile(dest);
  console.log(`${dest}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
}

const only = process.argv[2];
for (const [name, c] of Object.entries(CHARTS)) {
  if (only && only !== name) continue;
  const slug = c.guide || name;
  const cells = (typeof c.cells === 'function' ? c.cells() : c.cells).map(([start, big, small, top]) =>
    `<div class="cell">${top ? `<em>${top}</em>` : ''}<div class="draw">${drawing(slug, start)}</div><b>${big}</b><span>${small}</span></div>`);
  await shoot(`<h1>${c.title}</h1><div class="grid">${cells.join('')}</div><footer>thedailydecorinspo.com/guides/${slug}<i>#ad · Affiliate links</i></footer>`, `
    body{padding:52px 48px 0}h1{font:500 76px/1.05 Besley;text-align:center;letter-spacing:-.01em}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:40px}
    .cell{border:2px solid var(--line);padding:14px 20px 24px;text-align:center}
    .draw{height:340px;display:flex;align-items:center;justify-content:center}svg{width:100%;height:100%}em{display:block;font:600 38px/1.2 Figtree;color:var(--accent);padding-top:6px}em+.draw{height:300px;margin-top:8px}
    b{display:block;font:600 50px/1.15 Besley;margin-top:8px}.cell span{display:block;font-size:32px;color:var(--ink-2);margin-top:4px}
    footer{margin:auto 0 30px;text-align:center;font-size:30px;font-weight:600}footer i{font-style:normal;font-weight:400;font-size:24px;color:var(--muted);display:block;margin-top:4px}`, 1200, c.height, c.file);
}
for (const [slug, p] of Object.entries(PINS)) {
  if (only && only !== 'pins' && only !== `${slug}-pin`) continue;
  const rows = p.rows.map(([start, top, big, small]) => {
    let svg = drawing(slug, start);
    if (start.startsWith('Bed')) svg = svg.replace('18–30 in', '30 in'); // a queen bed on an 8 x 10 rug
    return `<div class="row"><div class="draw">${svg}</div><div><em>${top}</em><b>${big}</b><p>${small}</p></div></div>`;
  });
  await shoot(`<h1>${p.title}</h1>${rows.join('')}<footer>thedailydecorinspo.com/guides/${slug}<i>#ad · Affiliate links</i></footer>`, `
    body{padding:44px 40px 0}h1{font:500 88px/1.04 Besley;text-align:center;letter-spacing:-.01em;margin-bottom:12px}
    .row{flex:1;min-height:0;margin-top:20px;border:2px solid var(--line);display:grid;grid-template-columns:420px 1fr;gap:26px;align-items:center;padding:12px 20px 12px 14px}
    .draw{height:310px}svg{width:100%;height:100%;overflow:visible}svg text{font-size:13px;font-weight:600}
    em{display:block;font:600 30px/1.2 Figtree;color:var(--accent)}b{display:block;font:600 50px/1.1 Besley;margin:6px 0 10px;white-space:nowrap}p{font-size:31px;line-height:1.28;color:var(--ink-2)}
    footer{margin:24px 0 26px;text-align:center;font-size:33px;font-weight:600}footer i{font-style:normal;font-weight:500;font-size:27px;color:var(--ink-2);display:block;margin-top:2px}`, 1000, 1500, `${slug}-pin.jpg`);
}
