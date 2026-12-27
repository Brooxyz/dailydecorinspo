// Size charts for /guides/*: one 1200 px picture per guide, made of the guide's own drawings (GuideDiagrams.tsx) as they
// stand in the built page, so chart and page always show the same thing. Site fonts, white ground, no prices, #ad line.
// Needs a build (out/). Usage: node scripts/make-guide-charts.mjs [slug]   -> public/images/guides/<file name>.png
// File names, sizes and alt texts: src/lib/guideCharts.ts.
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
};

const css = fs.readdirSync(path.join(OUT, '_next/static/css')).map((f) => fs.readFileSync(path.join(OUT, '_next/static/css', f), 'utf8')).join('\n');
const faces = (css.match(/@font-face\{[^}]*\}/g) || []).filter((f) => /font-family:(Besley|Figtree);/.test(f))
  .map((f) => f.replace(/url\(\/(_next[^)]+)\)/g, (_, p) => `url("file:///${path.join(OUT, p).replaceAll('\\', '/')}")`)).join('\n');
if (!faces) throw new Error('no Besley/Figtree in out/_next/static/css');

const only = process.argv[2];
for (const [slug, c] of Object.entries(CHARTS)) {
  if (only && only !== slug) continue;
  const html = fs.readFileSync(path.join(OUT, 'guides', slug, 'index.html'), 'utf8');
  const svgs = [...html.matchAll(/<svg [^>]*role="img"[^>]*aria-label="([^"]*)"[\s\S]*?<\/svg>/g)];
  const cells = c.cells.map(([start, big, small]) => {
    const hit = start.startsWith('<svg') ? [start] : svgs.find((m) => m[1].startsWith(start));
    if (!hit) throw new Error(`${slug}: no drawing starts with "${start}"`);
    return `<div class="cell"><div class="draw">${hit[0]}</div><b>${big}</b><span>${small}</span></div>`;
  });
  const doc = `<!doctype html><meta charset="utf-8"><style>${faces}
    :root{--ink:#1f1a17;--ink-2:#463e39;--muted:#6a615a;--line:#e5dfd9;--sage:#2f6b47;--surface-2:#f5f2ee;--surface:#fff;--accent:#a0431c}
    *{box-sizing:border-box;margin:0}body{width:1200px;height:${c.height}px;padding:52px 48px 0;background:#fff;color:var(--ink);font-family:Figtree;display:flex;flex-direction:column}
    h1{font:500 76px/1.05 Besley;text-align:center;letter-spacing:-.01em}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:40px}
    .cell{border:2px solid var(--line);padding:14px 20px 24px;text-align:center}
    .draw{height:340px;display:flex;align-items:center;justify-content:center}svg{width:100%;height:100%}
    b{display:block;font:600 50px/1.15 Besley;margin-top:8px}.cell span{display:block;font-size:32px;color:var(--ink-2);margin-top:4px}
    footer{margin:auto 0 30px;text-align:center;font-size:30px;font-weight:600}footer i{font-style:normal;font-weight:400;font-size:24px;color:var(--muted);display:block;margin-top:4px}
  </style><h1>${c.title}</h1><div class="grid">${cells.join('')}</div><footer>thedailydecorinspo.com/guides/${slug}<i>#ad · Affiliate links</i></footer>`;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-chart-'));
  const page = path.join(tmp, 'chart.html'), shot = path.join(tmp, 'chart.png');
  fs.writeFileSync(page, doc);
  const r = spawnSync(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=3000', `--user-data-dir=${path.join(tmp, 'p')}`, `--window-size=1200,${c.height}`, `--screenshot=${shot}`, `file:///${page.replaceAll('\\', '/')}`], { timeout: 60000 });
  if (!fs.existsSync(shot)) throw new Error(`Chrome made no picture: ${r.stderr}`);
  const dest = path.join(ROOT, 'public', 'images', 'guides', c.file);
  const info = await sharp(shot).png({ palette: true, colors: 64, compressionLevel: 9 }).toFile(dest);
  console.log(`${dest}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
}
