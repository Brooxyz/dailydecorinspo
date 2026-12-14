// Gift videos v2 (test format), 1080x1920, all English:
//   hook card (readable from frame 0) -> 4-5 picks, ~2.5 s each, each with ONE reason it is a good gift
//   -> end card with a question ("Which one would you gift?") and where the links are.
// Picks that come from one of our rooms are shown IN the room first: the camera glides toward the item in the room
// photo, then its card slides up. Picks without a room are shown as a large packshot.
// No Amazon photos, no prices, no ratings; #ad on the end card.
//
// spec: scripts/gift-videos-v2.json  (slug, guide, hook lines, items: {name prefix, why})
// usage: node scripts/generate-gift-videos-v2.mjs [slug ...] [--format social|bio|both]
//   social -> social/gift-tests/<slug>.mp4 ("Every link in our profile", TikTok)
//   bio    -> social/gift-tests-bio/<slug>.mp4 ("Every link in bio", Reels / Shorts)
// voice: node scripts/generate-gift-videos-v2.mjs --voice <pack id>  (tools/out/voice/<id>, meta.guide + scenes with asin)
//   -> social/gift-tests-voice/<id>.mp4: picks follow the narration, captions, site colors, short-URL end card
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import ffmpegPath from 'ffmpeg-static';
import { text, wrap } from './pin-text.mjs';
import { priceLabel } from './price-labels.mjs';
import { loadPack, sceneTimes, captionChunks, captionSvg, muxVoice } from './voice.mjs';
import { watchEndcards } from './endcard-check.mjs';
watchEndcards(); // end card centred within 4 px (tools/endcard_check.py), fails the run otherwise

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 1080, H = 1920, FPS = 30, CX = W / 2;
let C = { onDark: '#f6eee3', onDark2: '#e9dccb', onDark3: '#cdbba6', cream: '#faf6f0', oat: '#efe5d6', ink: '#2b1d14', ink2: '#5e4636', muted: '#8a7261', walnut: '#7a4a2b', amber: '#e2aa6c', night: '#2b1d14', sage: '#5f7357' };
const HOOK = 1.9, ITEM = 2.5, END = 2.8;
let CARD = { x: 90, w: 900, y: 1120, h: 320 };

const FORMATS = {
  social: { dir: path.join(ROOT, 'social', 'gift-tests'), cta: 'dailydecorinspo.vercel.app' },
  bio: { dir: path.join(ROOT, 'social', 'gift-tests-bio'), cta: 'dailydecorinspo.vercel.app' },
  voice: { dir: path.join(ROOT, 'social', 'gift-tests-voice'), cta: null },
};
// font roles -> pin-text fonts (voice format uses the site's Archivo)
let FN = { display: 'display', sans: 'sans', sansBold: 'sansBold' };
const args = process.argv.slice(2);
const fi = args.indexOf('--format');
const fmtArg = fi >= 0 ? args[fi + 1] : 'both';
const vi = args.indexOf('--voice');
const PACK = vi >= 0 ? loadPack(args[vi + 1]) : null;
const formats = PACK ? ['voice'] : fmtArg === 'both' ? ['social', 'bio'] : [fmtArg];
const only = args.filter((a, i) => !a.startsWith('--') && !['--format', '--voice', '--music'].includes(args[i - 1]));
if (PACK) {
  // site look (same as the voiced tours): linen, ink, petrol, sea glass, night
  C = { onDark: '#f3f8f7', onDark2: '#cfd9dc', onDark3: '#9fb3ba', cream: '#f6f7f4', oat: '#e4ebe8', ink: '#14232b', ink2: '#3d5560', muted: '#6b7f88', walnut: '#1f5260', amber: '#8fcfc5', night: '#11181c', sage: '#5f7357' };
  FN = { display: 'archBold', sans: 'arch', sansBold: 'archBold' };
  // everything stays >= 680 px above the bottom edge (Shorts/Reels/TikTok bottom UI): card ends at y 1240
  CARD = { x: 90, w: 900, y: 920, h: 320 };
}

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const shortName = (n) => n.replace(/\s*\([^)]*\)/g, '').replace(/,.*$/, '').trim();
const svg = (inner) => Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`);

const gifts = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'gifts.json'), 'utf8'));
const rooms = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'rooms.json'), 'utf8')).rooms;
const specs = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'gift-videos-v2.json'), 'utf8'));

function resolveItem(guide, it) {
  const p = guide.items.find((x) => x.name.startsWith(it.name));
  if (!p) throw new Error(`"${it.name}" is not in gift guide ${guide.slug}`);
  let room = null, hotspot = null;
  if (p.room) {
    room = rooms.find((r) => r.slug === p.room);
    hotspot = room?.products.find((x) => x.name === p.name)?.hotspot ?? null;
  }
  return { ...p, why: it.why, roomData: hotspot ? room : null, hotspot };
}

async function render(spec, fmt, pack = null) {
  const guide = gifts.find((g) => g.slug === spec.guide);
  if (!guide) throw new Error('unknown guide ' + spec.guide);
  // starts[i]: when pick i comes on; endStart: when the end card comes on
  let items, starts, endStart, DUR, chunks = [];
  if (pack) {
    // picks follow the narration: each comes on just before its cue word
    const sc = sceneTimes(pack);
    const ps = sc.filter((x) => x.asin);
    items = ps.map((x) => {
      const p = guide.items.find((g) => g.asin === x.asin);
      if (!p) throw new Error(`voice pack: ${x.asin} is not in gift guide ${guide.slug}`);
      return resolveItem(guide, { name: p.name, why: x.why ?? p.description ?? '' });
    });
    starts = ps.map((x) => Math.max(1.2, x.t - 0.35));
    const e = sc.find((x) => x.endCard);
    endStart = e ? e.t - 0.2 : starts[starts.length - 1] + ITEM;
    DUR = Math.max(endStart + END, pack.end + 0.8);
    chunks = captionChunks(pack.words);
  } else {
    items = spec.items.map((it) => resolveItem(guide, it));
    starts = items.map((_, i) => HOOK + i * ITEM);
    endStart = HOOK + items.length * ITEM;
    DUR = endStart + END;
  }
  const n = items.length;
  const { dir } = FORMATS[fmt];
  const cta = FORMATS[fmt].cta ?? 'dailydecorinspo.vercel.app'; // end card: plain site address (user 12-09)

  const night = await sharp({ create: { width: W, height: H, channels: 3, background: C.night } }).png().toBuffer();
  const oat = await sharp({ create: { width: W, height: H, channels: 3, background: C.oat } }).png().toBuffer();
  const small = await Promise.all(items.map((p) => sharp(path.join(ROOT, 'public', p.image)).resize(220, 220, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).toBuffer()));
  const big = await Promise.all(items.map((p) => sharp(path.join(ROOT, 'public', p.image)).resize(620, 620, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).toBuffer()));
  // room photos: decoded once; per frame we only extract + resize
  const photos = await Promise.all(items.map(async (p) => {
    if (!p.roomData) return null;
    const buf = await sharp(path.join(ROOT, 'public', p.roomData.roomImage)).toBuffer();
    const m = await sharp(buf).metadata();
    return { buf, w: m.width, h: m.height };
  }));

  const card = (p, i, a, dy, withThumb) => {
    const tx = withThumb ? CARD.x + 270 : CX, anchor = withThumb ? 'start' : 'middle';
    const tw = withThumb ? CARD.w - 300 : CARD.w - 80;
    const name = wrap(shortName(p.name), { font: FN.sansBold, size: 42, maxWidth: tw, maxLines: 2 });
    const why = wrap(p.why, { font: FN.sans, size: 32, maxWidth: tw, maxLines: 3 });
    const y0 = CARD.y + dy;
    let y = y0 + 64;
    const out = [];
    out.push(`<rect x="${CARD.x}" y="${y0}" width="${CARD.w}" height="${CARD.h}" rx="36" fill="${C.cream}" fill-opacity="0.98"/>`);
    if (withThumb) out.push(`<rect x="${CARD.x + 30}" y="${y0 + 50}" width="220" height="220" rx="24" fill="#ffffff"/>`);
    name.forEach((l) => { out.push(text(l, { font: FN.sansBold, size: 42, x: tx, y, anchor, fill: C.ink })); y += 50; });
    y += 4;
    why.forEach((l) => { out.push(text(l, { font: FN.sans, size: 32, x: tx, y, anchor, fill: C.ink2 })); y += 40; });
    out.push(text(priceLabel(p), { font: FN.display, size: 32, x: tx, y: y + 14, anchor, fill: C.walnut }));
    // pick counter pill above the card
    out.push(`<rect x="${CX - 60}" y="${y0 - 64}" width="120" height="48" rx="24" fill="${C.night}" fill-opacity="0.85"/>`);
    out.push(text(`${i + 1} / ${n}`, { font: FN.sansBold, size: 26, x: CX, y: y0 - 31, anchor: 'middle', fill: C.onDark }));
    return `<g opacity="${a.toFixed(3)}">${out.join('')}</g>`;
  };

  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, `${spec.slug}.mp4`);
  const file = pack ? out.replace(/\.mp4$/, '.silent.mp4') : out;
  const ff = spawn(ffmpegPath, ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
  const write = (b) => new Promise((res) => (ff.stdin.write(b) ? res() : ff.stdin.once('drain', res)));

  const hookSize = pack ? 84 : 104, hookLead = pack ? 96 : 112;
  const hookLines = spec.hook ?? wrap(pack.meta.script.split(/(?<=[.!?])\s+/)[0], { font: FN.display, size: hookSize, maxWidth: 920, maxLines: 4 });
  const hookY0 = (pack ? 620 : 760) - (hookLines.length - 1) * (hookLead / 2);
  const HOOK_END = starts[0];
  const total = Math.round(DUR * FPS);
  let cover = null;
  for (let f = 0; f < total; f++) {
    const t = f / FPS;
    let base, layers = [];

    if (t < HOOK_END) {
      // hook: full opacity from frame 0 (it is also the cover); thumbnails rise in under it
      base = night;
      let s = `${text('Christmas gift ideas', { font: FN.sansBold, size: 34, x: CX, y: hookY0 - 130, anchor: 'middle', fill: C.amber })}`;
      hookLines.forEach((l, k) => { s += text(l, { font: FN.display, size: hookSize, x: CX, y: hookY0 + k * hookLead, anchor: 'middle', fill: C.onDark, maxWidth: 940 }); });
      if (pack) s += text('#ad', { font: FN.sans, size: 28, x: CX, y: hookY0 - 84, anchor: 'middle', fill: '#cfd9dc' });
      const ty = hookY0 + hookLines.length * hookLead + 40;
      const show = Math.min(3, n);
      for (let k = 0; k < show; k++) {
        const a = ease((t - 0.2 - k * 0.12) / 0.35);
        if (a <= 0) continue;
        const x = CX - (show * 240 - 20) / 2 + k * 240, y = Math.round(ty + (1 - a) * 40);
        s += `<rect x="${x}" y="${y}" width="220" height="220" rx="28" fill="#ffffff" opacity="${a.toFixed(3)}"/>`;
        layers.push({ input: small[k], left: x, top: y, blend: 'multiply' });
      }
      layers.unshift({ input: svg(s), left: 0, top: 0 });
    } else if (t < endStart) {
      let i = 0;
      while (i + 1 < n && t >= starts[i + 1]) i++;
      const lt = t - starts[i], p = items[i];
      const cardA = ease((lt - (photos[i] ? 0.55 : 0.3)) / 0.3);
      const dy = Math.round((1 - cardA) * 40);
      if (photos[i]) {
        // camera: whole 9:16 slice of the room -> 1.45x toward the item, item placed in the upper-middle
        const { buf, w, h } = photos[i];
        const winH0 = h, winW0 = Math.round(h * W / H);
        const k = smooth(lt / 1.2), z = 1 + 0.45 * k;
        const ww = Math.round(winW0 / z), wh = Math.round(winH0 / z);
        const hx = (p.hotspot.x / 100) * w, hy = (p.hotspot.y / 100) * h;
        const cx0 = Math.min(w - winW0 / 2, Math.max(winW0 / 2, hx)), cy0 = h / 2;
        const cx1 = hx, cy1 = hy + wh * (pack ? 0.2 : 0.1); // voice: item ~30% down, clear of caption + card // item sits ~40% down the frame, above the card
        let cx = cx0 + (cx1 - cx0) * k, cy = cy0 + (cy1 - cy0) * k;
        cx = Math.min(w - ww / 2, Math.max(ww / 2, cx)); cy = Math.min(h - wh / 2, Math.max(wh / 2, cy));
        const left = Math.round(cx - ww / 2), top = Math.round(cy - wh / 2);
        base = await sharp(buf).extract({ left, top, width: Math.min(ww, w - left), height: Math.min(wh, h - top) }).resize(W, H, { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer();
        // marker on the item
        const sx = ((hx - left) / ww) * W, sy = ((hy - top) / wh) * H;
        const pulse = 1 + 0.2 * Math.sin(Math.min(1, lt / 0.8) * Math.PI);
        // soft dark fade behind the card (no hard edge)
        let s = `<defs><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.night}" stop-opacity="0"/><stop offset="0.45" stop-color="${C.night}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.night}" stop-opacity="0.55"/></linearGradient></defs>`;
        s += `<rect x="0" y="${H - 1000}" width="${W}" height="1000" fill="url(#fd)" opacity="${cardA.toFixed(3)}"/>`;
        s += `<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${(30 * pulse).toFixed(1)}" fill="#ffffff" fill-opacity="0.45"/><circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="20" fill="${C.walnut}" stroke="#fff" stroke-width="4"/>`;
        s += card(p, i, cardA, dy, true);
        layers.push({ input: svg(s), left: 0, top: 0 });
        if (cardA > 0.05) layers.push({ input: await sharp(small[i]).resize(212, 212).toBuffer(), left: CARD.x + 34, top: CARD.y + dy + 54, blend: 'multiply' });
      } else {
        // packshot pick: big tile that settles in, card below
        base = oat;
        const T = pack ? 480 : 680; // tile size (voice: smaller so tile, caption and card fit above the bottom UI)
        const k = ease(lt / 0.5), sz = Math.round((T - 60) * (0.92 + 0.08 * k));
        const tileY = pack ? 220 : 330;
        layers.push({ input: svg(`<rect x="${CX - T / 2}" y="${tileY}" width="${T}" height="${T}" rx="44" fill="#ffffff"/>` + card(p, i, cardA, dy, false)), left: 0, top: 0 });
        layers.push({ input: await sharp(big[i]).resize(sz, sz).toBuffer(), left: Math.round(CX - sz / 2), top: Math.round(tileY + T / 2 - sz / 2), blend: 'multiply' });
      }
    } else {
      // end card
      base = night;
      const a = ease((t - endStart) / 0.35);
      let s = '';
      s += text('Which one would you gift?', { font: FN.display, size: 76, x: CX, y: 700, anchor: 'middle', fill: C.onDark, maxWidth: 940 });
      s += text(`All ${guide.items.length} picks in "${guide.title}"`, { font: FN.sans, size: 34, x: CX, y: 790, anchor: 'middle', fill: C.onDark2, maxWidth: 940 });
      const pw = pack ? 860 : 600;
      s += `<rect x="${CX - pw / 2}" y="850" width="${pw}" height="96" rx="48" fill="${C.cream}"/>`;
      s += text(cta, { font: FN.sansBold, size: pack ? 44 : 38, x: CX, y: 913, anchor: 'middle', fill: C.walnut, maxWidth: pw - 60 });
      s += text('#ad  ·  Affiliate links. Product photos are AI-made from the real items.', { font: FN.sans, size: 24, x: CX, y: pack ? 1200 : 1420, anchor: 'middle', fill: C.onDark3, maxWidth: 900 });
      layers.push({ input: svg(`<g opacity="${a.toFixed(3)}">${s}</g>`), left: 0, top: 0 });
    }

    if (pack) {
      // progress bar (a dot per pick) + spoken captions
      const x0 = 110, x1 = 970, py = 120, k = Math.min(1, t / DUR);
      let o = `<rect x="${x0}" y="${py - 3}" width="${x1 - x0}" height="6" rx="3" fill="#ffffff" fill-opacity="0.35"/>`;
      o += `<rect x="${x0}" y="${py - 3}" width="${((x1 - x0) * k).toFixed(1)}" height="6" rx="3" fill="${C.amber}"/>`;
      starts.forEach((st) => { const dx = x0 + (x1 - x0) * (st / DUR); o += `<circle cx="${dx.toFixed(1)}" cy="${py}" r="9" fill="${t >= st ? C.amber : '#ffffff'}" stroke="${C.night}" stroke-width="3"/>`; });
      const cy = t < HOOK_END ? 1200 : t < endStart ? CARD.y - 100 : 1090;
      o += captionSvg(chunks, t, { cx: CX, y: cy, maxWidth: 880, font: FN.sansBold, hi: C.amber, pill: C.night });
      layers.push({ input: svg(o), left: 0, top: 0 });
    }
    const frame = await sharp(base).composite(layers).removeAlpha().raw().toBuffer();
    await write(frame);
    if (f === 0) cover = frame;
  }
  ff.stdin.end();
  await done;
  await sharp(cover, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 88 }).toFile(out.replace(/\.mp4$/, '-cover.jpg'));
  let loud = '';
  if (pack) {
    const m = await muxVoice(file, pack, out);
    fs.unlinkSync(file);
    loud = `${m.outputLUFS} LUFS, peak ${m.truePeak} dBTP`;
  }
  return [path.relative(ROOT, out), DUR.toFixed(1) + ' s', (fs.statSync(out).size / 1e6).toFixed(1) + ' MB', loud];
}

if (PACK) {
  if (!PACK.meta.guide) throw new Error('voice pack: meta.guide missing');
  console.log('gift-v2 voice', ...(await render({ slug: PACK.meta.id ?? path.basename(PACK.dir), guide: PACK.meta.guide }, 'voice', PACK)));
} else {
  for (const spec of specs.filter((s) => !only.length || only.includes(s.slug)))
    for (const fmt of formats) console.log('gift-v2', fmt, ...(await render(spec, fmt)));
}
