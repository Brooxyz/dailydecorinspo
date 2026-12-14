// Weekly YouTube hub video (1920x1080 landscape, ~75-90 s) from a HUB voice pack.
// It is the "Related video" target of the week's Shorts: one section per Short, in the same order as the links.
//   left  1080x1080: the room photo (camera glides to each product, marker on it) or a packshot tile
//   right  840x1080: section label + short URL, or the product card (packshot, name, why, price word)
//   captions under the picture, chapter bar at the bottom, end card with every link + #ad.
// Also writes <id>-youtube.txt: title, description (links with ?src=youtube + #ad in the top 2 lines, chapters)
// and the pinned comment. No Amazon photos, prices or ratings.
//
// pack (tools/out/voice/<id>/meta.json, schema agreed with Antigravity 2026-12-07 in CRO_PLAN.md):
//   { id, format: "HUB", title, voice, script,
//     sections: [{ key, room | guide, url, label, cue }],
//     scenes:   [{ section, product | asin, cue, why }, ..., { endCard: true, cue }] }
// usage: node scripts/generate-hub-video.mjs --voice <pack id>   -> social/hub/<id>.mp4 (+ cover, youtube.txt)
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
const W = 1920, H = 1080, FPS = 30, LW = 1080, RX = 1080, RW = W - LW, RCX = RX + RW / 2;
const HOST = 'dailydecorinspo.vercel.app';
const AD = '#ad As an Amazon Associate, I earn from qualifying purchases.';
// site look (same as the voiced Shorts)
const C = { linen: '#f6f7f4', oat: '#e4ebe8', ink: '#14232b', ink2: '#3d5560', muted: '#6b7f88', petrol: '#1f5260', glass: '#8fcfc5', night: '#11181c', onDark: '#f3f8f7', onDark2: '#cfd9dc', onDark3: '#9fb3ba' };
const F = { display: 'archBold', sans: 'arch', bold: 'archBold' };

const args = process.argv.slice(2);
const vi = args.indexOf('--voice');
if (vi < 0) throw new Error('usage: node scripts/generate-hub-video.mjs --voice <pack id>');
const pack = loadPack(args[vi + 1]);
const meta = pack.meta;
if (meta.format !== 'HUB') throw new Error('voice pack: meta.format must be "HUB"');
const id = meta.id ?? path.basename(pack.dir);

const rooms = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'rooms.json'), 'utf8')).rooms;
const gifts = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'gifts.json'), 'utf8'));
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const shortName = (n) => n.replace(/\s*\([^)]*\)/g, '').replace(/,.*$/, '').trim();
const svg = (inner) => Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`);
// Short social links (vercel.json, scripts/sync_room_redirects.py): /yt/27/hub-week-2 = room 27 with src + utm tags
const CODES = { youtube: 'yt', instagram: 'ig', tiktok: 'tt', facebook: 'fb', pinterest: 'pin' };
const link = (url, src, content) => {
  const code = CODES[src];
  const room = url.match(/^\/(?:r\/)?(\d{1,3})\/?$/);
  if (room) return `https://${HOST}/${code}/${room[1]}${content ? `/${content}` : ''}`;
  if (/^\/links\/?$/.test(url)) return `https://${HOST}/${code}`;
  return `https://${HOST}/${code}${url.replace(/\/$/, '')}`;
};
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// ---- resolve sections and scenes against the site data
const sections = meta.sections.map((s0, i) => {
  if (!s0.key || !s0.url || !s0.label || !s0.cue) throw new Error(`section ${i + 1}: key, url, label and cue are required`);
  // on screen: HOST + url, or HOST + screenUrl when the link is long (spoken short URL)
  const sec = { ...s0, screen: HOST + (s0.screenUrl ?? s0.url).replace(/\/$/, '') };
  if (sec.screen.length > 36) console.warn(`warning: on-screen URL ${sec.screen} is long; add a short screenUrl`);
  if (sec.room != null) {
    const room = rooms[Number(sec.room) - 1];
    if (!room) throw new Error(`section ${sec.key}: room ${sec.room} not found`);
    return { ...sec, i, room };
  }
  const guide = gifts.find((g) => g.slug === sec.guide);
  if (!guide) throw new Error(`section ${sec.key}: gift guide ${sec.guide} not found`);
  return { ...sec, i, guide };
});
const productIn = (room, name) => room.products.find((x) => x.name === name);
const scenes = meta.scenes.filter((s) => !s.endCard).map((sc) => {
  const sec = sections.find((s) => s.key === sc.section);
  if (!sec) throw new Error(`scene ${sc.cue}: unknown section ${sc.section}`);
  if (sc.why && sc.why.length > 65) console.warn(`warning: why over 65 chars (${sc.why.length}): ${sc.why}`);
  if (sec.room) {
    const p = sec.room.products.find((x) => x.number === sc.product);
    if (!p) throw new Error(`scene ${sc.cue}: room ${sec.room.number ?? sec.room.slug} has no product ${sc.product}`);
    return { ...sc, sec, p, room: p.hotspot ? sec.room : null, hotspot: p.hotspot };
  }
  const p = sec.guide.items.find((x) => x.asin === sc.asin);
  if (!p) throw new Error(`scene ${sc.cue}: ${sc.asin} is not in gift guide ${sec.guide.slug}`);
  const room = p.room ? rooms.find((r) => r.slug === p.room) : null;
  const hotspot = room ? productIn(room, p.name)?.hotspot ?? null : null;
  return { ...sc, sec, p, room: hotspot ? room : null, hotspot };
});

// ---- timeline: each section start, then its scenes, then the end card (cues are found in this order)
const entries = [];
for (const sec of sections) {
  entries.push({ type: 'section', sec, cue: sec.cue });
  for (const sc of scenes.filter((s) => s.sec === sec)) entries.push({ type: 'scene', sc, sec, cue: sc.cue });
}
const endSc = meta.scenes.find((s) => s.endCard);
if (endSc) entries.push({ type: 'end', cue: endSc.cue, startMs: endSc.startMs });
const times = sceneTimes({ words: pack.words, meta: { scenes: entries.map((e) => ({ cue: e.cue, startMs: e.startMs ?? e.sec?.startMs ?? e.sc?.startMs })) } });
entries.forEach((e, k) => { e.t = Math.max(0, times[k].t - 0.35); });
if (!endSc) entries.push({ type: 'end', t: pack.end + 0.3 });
const DUR = Math.max(entries[entries.length - 1].t + 4, pack.end + 1.2);
const chunks = captionChunks(pack.words);
const at = (t) => { let k = -1; while (k + 1 < entries.length && t >= entries[k + 1].t) k++; return k; };

// ---- images (decoded once)
const roomPhotos = new Map();
const photo = async (room) => {
  if (!roomPhotos.has(room.slug)) {
    const buf = await sharp(path.join(ROOT, 'public', room.roomImage)).toBuffer();
    const m = await sharp(buf).metadata();
    roomPhotos.set(room.slug, { buf, w: m.width, h: m.height });
  }
  return roomPhotos.get(room.slug);
};
const tile = async (img, size) => sharp(path.join(ROOT, 'public', img)).resize(size, size, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).toBuffer();
for (const sec of sections) if (sec.room) await photo(sec.room);
for (const sc of scenes) {
  if (sc.room) await photo(sc.room);
  sc.thumb = await tile(sc.p.image, 300);
  sc.big = await tile(sc.p.image, 760);
}
// guide sections without a room photo: 2x2 grid of their picks
for (const sec of sections) {
  if (sec.room) continue;
  const picks = scenes.filter((s) => s.sec === sec).slice(0, 4);
  const imgs = picks.length ? picks.map((s) => s.p.image) : sec.guide.items.slice(0, 4).map((x) => x.image);
  sec.grid = await Promise.all(imgs.map((im) => tile(im, 420)));
}
const oat = await sharp({ create: { width: W, height: H, channels: 3, background: C.oat } }).png().toBuffer();
const night = await sharp({ create: { width: W, height: H, channels: 3, background: C.night } }).png().toBuffer();

// camera on a room photo inside the left square: z=1 shows the widest square, focus = image point to center
async function roomShot(room, focus, z, marker) {
  const { buf, w, h } = await photo(room);
  const s0 = Math.min(w, h), s = Math.round(s0 / z);
  let cx = focus.x, cy = focus.y;
  cx = Math.min(w - s / 2, Math.max(s / 2, cx)); cy = Math.min(h - s / 2, Math.max(s / 2, cy));
  const left = Math.round(cx - s / 2), top = Math.round(cy - s / 2);
  const img = await sharp(buf).extract({ left, top, width: Math.min(s, w - left), height: Math.min(s, h - top) }).resize(LW, LW, { fit: 'fill', kernel: 'lanczos3' }).toBuffer();
  let mk = '';
  if (marker) {
    const sx = ((marker.x - left) / s) * LW, sy = ((marker.y - top) / s) * LW;
    mk = `<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${(30 * marker.pulse).toFixed(1)}" fill="#ffffff" fill-opacity="0.45"/><circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="18" fill="${C.petrol}" stroke="#fff" stroke-width="4"/>`;
  }
  return { img, mk };
}

const pill = (label, cx, y, { size = 40, fill = C.petrol, ink = C.onDark, padX = 40 } = {}) => {
  const lines = wrap(label, { font: F.bold, size, maxWidth: RW - 140, maxLines: 1 });
  const wpx = Math.min(RW - 80, label.length * size * 0.56 + padX * 2);
  return `<rect x="${(cx - wpx / 2).toFixed(0)}" y="${y}" width="${wpx.toFixed(0)}" height="${size * 2}" rx="${size}" fill="${fill}"/>` +
    text(lines[0], { font: F.bold, size, x: cx, y: y + size * 1.33, anchor: 'middle', fill: ink, maxWidth: RW - 140 });
};
const chapterBar = (t) => {
  const y = H - 14;
  let s = `<rect x="0" y="${y}" width="${W}" height="14" fill="${C.night}" fill-opacity="0.55"/>`;
  s += `<rect x="0" y="${y}" width="${(W * Math.min(1, t / DUR)).toFixed(1)}" height="14" fill="${C.glass}"/>`;
  for (const e of entries) if (e.type === 'section' || e.type === 'end') s += `<rect x="${((W * e.t) / DUR - 2).toFixed(1)}" y="${y}" width="4" height="14" fill="${C.night}"/>`;
  return s;
};

// ---- render
const dir = path.join(ROOT, 'social', 'hub');
fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, `${id}.mp4`), silent = out.replace(/\.mp4$/, '.silent.mp4');
const ff = spawn(ffmpegPath, ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent]);
const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
const write = (b) => new Promise((res) => (ff.stdin.write(b) ? res() : ff.stdin.once('drain', res)));

// title: largest size that fits in 4 lines without cutting
let TS = 64, titleLines;
for (; TS >= 44; TS -= 4) {
  titleLines = wrap(meta.title, { font: F.display, size: TS, maxWidth: RW - 140, maxLines: 9 });
  if (titleLines.length <= 4) break;
}
if (titleLines.length > 4) titleLines = wrap(meta.title, { font: F.display, size: TS, maxWidth: RW - 140, maxLines: 4 });
const total = Math.round(DUR * FPS);
let cover = null;
for (let f = 0; f < total; f++) {
  const t = f / FPS;
  const k = at(t), e = entries[k];
  const lt = e ? t - e.t : t;
  const a = ease(lt / 0.35);
  let base = oat, layers = [], s = '';

  if (!e || e.type === 'section') {
    // intro (before the first section) or a section opener: wide shot left, label + URL right
    const sec = e ? e.sec : sections[0];
    if (sec.room) {
      const { w, h } = await photo(sec.room);
      const { img } = await roomShot(sec.room, { x: w / 2, y: h * 0.55 }, 1 + 0.05 * smooth(lt / 4), null);
      layers.push({ input: img, left: 0, top: 0 });
    } else {
      const rows = Math.ceil(sec.grid.length / 2), gy = Math.round((LW - rows * 460 + 40) / 2) - 30;
      sec.grid.forEach((g, j) => layers.push({ input: g, left: 100 + (j % 2) * 460, top: gy + Math.floor(j / 2) * 460 }));
    }
    s += `<rect x="${RX}" y="0" width="${RW}" height="${H}" fill="${e ? C.linen : C.night}"/>`;
    if (!e) {
      let y = 330 - (titleLines.length - 1) * (TS * 0.6);
      s += text('Amazon finds, room by room', { font: F.bold, size: 30, x: RCX, y: y - 80, anchor: 'middle', fill: C.glass });
      titleLines.forEach((l) => { s += text(l, { font: F.display, size: TS, x: RCX, y, anchor: 'middle', fill: C.onDark }); y += Math.round(TS * 1.18); });
      y += 30;
      sections.forEach((sc) => { s += text(`${sc.label}  ·  ${sc.screen}`, { font: F.sans, size: 28, x: RCX, y, anchor: 'middle', fill: C.onDark2, maxWidth: RW - 100 }); y += 46; });
      s += text('#ad  ·  Every link is in the description', { font: F.sans, size: 26, x: RCX, y: y + 30, anchor: 'middle', fill: C.onDark3 });
    } else {
      let g = `${text(`Part ${sec.i + 1} of ${sections.length}`, { font: F.bold, size: 30, x: RCX, y: 300, anchor: 'middle', fill: C.petrol })}`;
      const lab = wrap(sec.label, { font: F.display, size: 72, maxWidth: RW - 120, maxLines: 3 });
      let y = 400;
      lab.forEach((l) => { g += text(l, { font: F.display, size: 72, x: RCX, y, anchor: 'middle', fill: C.ink }); y += 84; });
      g += pill(sec.screen, RCX, y + 20, { size: 34 });
      g += text('Link in the description  ·  #ad', { font: F.sans, size: 28, x: RCX, y: y + 150, anchor: 'middle', fill: C.muted });
      s += `<g opacity="${a.toFixed(3)}" transform="translate(0 ${((1 - a) * 30).toFixed(1)})">${g}</g>`;
    }
  } else if (e.type === 'scene') {
    const sc = e.sc;
    if (sc.room) {
      const { w, h } = await photo(sc.room);
      const hx = (sc.hotspot.x / 100) * w, hy = (sc.hotspot.y / 100) * h;
      const kk = smooth(lt / 1.1), z = 1 + 0.7 * kk;
      const fx = w / 2 + (hx - w / 2) * kk, fy = h * 0.55 + (hy - h * 0.55) * kk;
      const { img, mk } = await roomShot(sc.room, { x: fx, y: fy }, z, { x: hx, y: hy, pulse: 1 + 0.2 * Math.sin(Math.min(1, lt / 0.8) * Math.PI) });
      layers.push({ input: img, left: 0, top: 0 });
      s += mk;
    } else {
      const sz = Math.round(760 * (0.94 + 0.06 * ease(lt / 0.5)));
      s += `<rect x="${LW / 2 - 410}" y="80" width="820" height="820" rx="48" fill="#ffffff"/>`;
      layers.push({ input: await sharp(sc.big).resize(sz, sz).toBuffer(), left: Math.round(LW / 2 - sz / 2), top: Math.round(490 - sz / 2), blend: 'multiply', late: true });
    }
    // product card
    let g = `<rect x="${RX}" y="0" width="${RW}" height="${H}" fill="${C.linen}"/>`;
    g += text(`${sc.sec.label}`, { font: F.bold, size: 28, x: RCX, y: 120, anchor: 'middle', fill: C.petrol, maxWidth: RW - 120 });
    g += `<rect x="${RCX - 170}" y="170" width="340" height="340" rx="36" fill="#ffffff"/>`;
    let y = 590;
    wrap(shortName(sc.p.name), { font: F.bold, size: 42, maxWidth: RW - 140, maxLines: 2 }).forEach((l) => { g += text(l, { font: F.bold, size: 42, x: RCX, y, anchor: 'middle', fill: C.ink }); y += 52; });
    y += 10;
    wrap(sc.why || sc.p.description || '', { font: F.sans, size: 32, maxWidth: RW - 140, maxLines: 3 }).forEach((l) => { g += text(l, { font: F.sans, size: 32, x: RCX, y, anchor: 'middle', fill: C.ink2 }); y += 42; });
    const pl = priceLabel(sc.p);
    if (pl) g += text(pl, { font: F.bold, size: 30, x: RCX, y: y + 18, anchor: 'middle', fill: C.petrol });
    g += text(sc.sec.screen, { font: F.bold, size: 30, x: RCX, y: 960, anchor: 'middle', fill: C.ink2, maxWidth: RW - 100 });
    s += `<g opacity="${a.toFixed(3)}">${g}</g>`;
    if (a > 0.05) layers.push({ input: await sharp(sc.thumb).resize(300, 300).toBuffer(), left: Math.round(RCX - 150), top: 190, blend: 'multiply', late: true });
  } else {
    // end card: every link + #ad
    base = night;
    let g = text('Every link from this video', { font: F.display, size: 72, x: W / 2, y: 220, anchor: 'middle', fill: C.onDark });
    let y = 330;
    sections.forEach((sec) => {
      g += text(sec.label, { font: F.sans, size: 34, x: W / 2, y, anchor: 'middle', fill: C.onDark2 });
      g += pill(sec.screen, W / 2, y + 22, { size: 34, fill: C.linen, ink: C.petrol });
      y += 150;
    });
    g += text('Links are in the description and the pinned comment', { font: F.sans, size: 30, x: W / 2, y: y + 10, anchor: 'middle', fill: C.onDark2 });
    g += text('#ad  ·  As an Amazon Associate, I earn from qualifying purchases. Room photos are AI-generated; the products are real.', { font: F.sans, size: 24, x: W / 2, y: y + 70, anchor: 'middle', fill: C.onDark3, maxWidth: 1700 });
    s += `<g opacity="${a.toFixed(3)}">${g}</g>`;
  }

  // captions: under the picture (left), centered at the bottom on the end card
  const isEnd = e && e.type === 'end';
  s += captionSvg(chunks, t, { cx: isEnd ? W / 2 : LW / 2, y: isEnd ? 1000 : 990, maxWidth: 960, size: 50, font: F.bold, hi: C.glass, pill: C.night });
  s += chapterBar(t);
  // svg over the photo, packshots (multiply) over their white tiles, captions stay readable on top
  const late = layers.filter((l) => l.late).map(({ late, ...l }) => l);
  const early = layers.filter((l) => !l.late);
  const frame = await sharp(base).composite([...early, { input: svg(s), left: 0, top: 0 }, ...late]).removeAlpha().raw().toBuffer();
  await write(frame);
  if (f === Math.round(FPS * 1.0)) cover = frame;
}
ff.stdin.end();
await done;
await sharp(cover, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 90 }).toFile(out.replace(/\.mp4$/, '-cover.jpg'));
const m = await muxVoice(silent, pack, out);
fs.unlinkSync(silent);

// ---- YouTube texts: links + #ad in the top 2 lines, then the other links and the chapters
const chapters = [{ t: 0, label: 'Intro' }, ...entries.filter((x) => x.type === 'section').map((x) => ({ t: x.t, label: x.sec.label }))];
if (chapters[1] && chapters[1].t < 10) chapters.shift(); // short intro: the first section starts at 0:00
chapters[0].t = 0;
const warn = [];
if (chapters.length < 3) warn.push('YouTube needs 3+ chapters');
chapters.forEach((c, i) => { const next = chapters[i + 1]?.t ?? DUR; if (next - c.t < 10) warn.push(`chapter "${c.label}" is under 10 s (YouTube drops chapters)`); });
const linkLines = sections.map((sec) => `${sec.label}: ${link(sec.url, 'youtube', id)}`);
const yt = [
  'TITLE', meta.title, '',
  'DESCRIPTION',
  linkLines[0], AD, ...linkLines.slice(1), '',
  ...chapters.map((c) => `${mmss(c.t)} ${c.label}`), '',
  'Room photos are AI-generated; every product is a real Amazon find. Prices and stock change, so check Amazon for the current details.', '',
  'PINNED COMMENT',
  'Every link from this video:', ...linkLines, AD, '',
].join('\n');
fs.writeFileSync(out.replace(/\.mp4$/, '-youtube.txt'), yt);
console.log('hub', path.relative(ROOT, out), DUR.toFixed(1) + ' s', (fs.statSync(out).size / 1e6).toFixed(1) + ' MB', `${m.outputLUFS} LUFS, peak ${m.truePeak} dBTP`);
console.log('chapters:', chapters.map((c) => `${mmss(c.t)} ${c.label}`).join(' | '));
if (warn.length) console.warn('warning: ' + warn.join('; '));
