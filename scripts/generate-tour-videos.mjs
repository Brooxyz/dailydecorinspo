// Product tour videos: the camera starts on the whole room, glides to each product in turn while a card shows
// its white packshot, name and price label, then pulls back to an end card with the look label.
// Real room photo only (no AI video), so every product on screen is the exact one we link.
//
// Two formats, same tour:
//   pin    1000x1500 (2:3)  public/videos/tours/room-NN.mp4 (+ -cover.jpg). Pinterest video pins open the room
//                           page when tapped, so the end card says "Tap the pin to shop every item".
//   social 1080x1920 (9:16) social/tours/room-NN.mp4 (gitignored). TikTok / Reels / Shorts links are not
//                           clickable, so the end card points to the profile link plus the #ad / AI-photo note.
//                           (TikTok does not offer "Pin comment" on Paid-partnership posts, so we no longer say "pinned comment".)
//                           The 2:3 photo fills the width over a blurred copy, so nothing is cropped, and all
//                           text stays inside the apps' UI safe zone.
//
//   bio    same as social with "Every link in bio" (Instagram Reels / YouTube Shorts, where the profile link is clickable)
//   voice  9:16 with a spoken voice pack (scripts/voice.mjs): word-synced captions, #ad on screen from frame one,
//          the camera follows the pack's scenes, the end card shows the spoken short URL; audio at -14 LUFS.
//          social/tours-voice/room-NN.mp4. The silent formats stay as the fallback.
//
// usage: node scripts/generate-tour-videos.mjs [roomNumber ...] [--format pin|social|bio|both|all] [--force]
//        node scripts/generate-tour-videos.mjs --voice <pack id> [roomNumber]   (room defaults to meta.room)
//        --check-markers  geometry only, no render: lists any numbered marker its card would cover
//        --keyword LINK  (social/bio/voice only) end card says "Comment LINK for every link" and the file is
//                        room-NN-kw.mp4, so the normal video stays. Only for a reel that has a live ManyChat
//                        trigger on that word (manychat-setup.md): a keyword nobody answers loses the viewer.
//                        Pattern from the comment-keyword reels reviewed 2026-12-14 (GROWTH_PLAN.md section 9).
//   default: every room, both formats; existing files are skipped unless --force
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import ffmpegPath from 'ffmpeg-static';
import { text, wrap } from './pin-text.mjs';
import { priceLabel, lookTier, aLook } from './price-labels.mjs';
import { loadPack, sceneTimes, captionChunks, captionSvg, muxVoice, NO_VOICE } from './voice.mjs';
import { watchEndcards } from './endcard-check.mjs';
watchEndcards(); // end card centred within 4 px (tools/endcard_check.py), fails the run otherwise

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 30, S = 2; // S: the stage is worked at 2x so close-ups stay sharp
const C0 = { linen: '#faf6f0', ink: '#2b1d14', ink2: '#5e4636', muted: '#8a7261', walnut: '#7a4a2b', amber: '#e2aa6c', night: '#1d1612' };

const FORMATS = {
  pin: {
    W: 1000, H: 1500, safe: { x0: 40, x1: 960, y0: 50, y1: 1460 }, crf: 24,
    dir: path.join(ROOT, 'public', 'videos', 'tours'),
    cta: 'Tap the pin to shop every item', note: '', pace: { TITLE: 1.8, HOLD: 1.15 }, hook: false,
  },
  social: {
    W: 1080, H: 1920, safe: { x0: 50, x1: 910, y0: 260, y1: 1450 }, crf: 22,
    dir: path.join(ROOT, 'social', 'tours'),
    pace: { TITLE: 1.5, HOLD: 0.95 }, hook: true,
    cta: 'dailydecorinspo.vercel.app', note: '#ad · The products are real; room photo is AI-generated',
  },  bio: {
    W: 1080, H: 1920, safe: { x0: 50, x1: 910, y0: 260, y1: 1450 }, crf: 22,
    dir: path.join(ROOT, 'social', 'tours-bio'),
    pace: { TITLE: 1.5, HOLD: 0.95 }, hook: true,
    cta: 'dailydecorinspo.vercel.app', note: '#ad · The products are real; room photo is AI-generated',
  },
  // voiced Shorts: centered layout (user 2026-12-06) and the site's current look (Archivo, stone + petrol, sea glass)
  voice: {
    W: 1080, H: 1920, safe: { x0: 110, x1: 970, y0: 260, y1: 1240 }, crf: 22, // y1: >= 680 px above the bottom (Shorts/Reels/TikTok UI)
    dir: path.join(ROOT, 'social', 'tours-voice'),
    pace: { TITLE: 1.5, HOLD: 0.95 }, hook: true, centered: true, progress: true,
    cta: '', note: '#ad · The products are real; room photo is AI-generated',
    theme: { linen: '#f6f7f4', ink: '#14232b', ink2: '#33434c', muted: '#55646c', walnut: '#1f5260', amber: '#8fcfc5', night: '#11181c', endInk: '#f3f8f7', endNote: '#cfd9dc' },
    fonts: { display: 'archBold', sans: 'arch', sansBold: 'archBold' },
  },
};

const args = process.argv.slice(2);
const fmtIdx = args.indexOf('--format');
const voiceIdx = args.indexOf('--voice');
const PACK = voiceIdx >= 0 ? loadPack(args[voiceIdx + 1]) : null;
const fmtArg = PACK ? 'voice' : fmtIdx >= 0 ? args[fmtIdx + 1] : 'both';
const formats = fmtArg === 'both' ? ['pin', 'social'] : fmtArg === 'all' ? ['pin', 'social', 'bio'] : [fmtArg];
let wanted = args.filter((a, i) => /^\d+$/.test(a) && !['--format', '--voice', '--music', '--keyword'].includes(args[i - 1])).map(Number);
if (PACK && !wanted.length) wanted = [Number(PACK.meta.room)];
const FORCE = args.includes('--force');
const CHECK_MARKERS = args.includes('--check-markers'); // geometry only: is any numbered marker under its card? no render
const kwIdx = args.indexOf('--keyword');
const KEYWORD = kwIdx >= 0 ? String(args[kwIdx + 1] || '').toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
if (kwIdx >= 0 && !KEYWORD) { console.error('--keyword needs a word, e.g. --keyword LINK'); process.exit(1); }

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const fade = (t, start, len) => ease((t - start) / len);

// END >= 3 s so the closing line can be read (VIDEO_RULES.md); ZOOM is the most we zoom when the source is big enough
const MOVE = 0.55, OUTRO = 0.7, END = 3.2, ZOOM_MAX = 1.75, CARD_H = 250;

function starPath(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${C0.amber}"/>`;
}

async function renderRoom(room, num, fmt, pack = null) {
  const { W, H, safe, crf, dir, note, hook, centered, progress } = FORMATS[fmt];
  const C = FORMATS[fmt].theme || C0;
  const FN = FORMATS[fmt].fonts || { display: 'display', sans: 'sans', sansBold: 'sansBold' };
  const kw = KEYWORD && fmt !== 'pin' ? KEYWORD : ''; // pins are clickable: no comment keyword there
  const cta = kw ? `Comment ${kw} for every link` : pack ? 'dailydecorinspo.vercel.app' : FORMATS[fmt].cta; // end card: plain site address (user 12-09)
  let { TITLE, HOLD } = FORMATS[fmt].pace;
  const nn = String(num).padStart(2, '0');
  const full = path.join(ROOT, '..', 'gemini-images', `room-${nn}`, 'hero', `r${nn}-hero.jpg`);
  const src = fs.existsSync(full) ? full : path.join(ROOT, 'public', room.roomImage);

  // stage = what the camera looks at, W x H at S scale. The photo fills the width (2:3); for taller formats
  // the space above and below is a blurred, darkened copy of the same photo.
  const SW = W * S, SH = H * S, pw = W, ph = Math.round(W * 1.5), oy = Math.round((H - ph) / 2);
  // never show the photo bigger than its own pixels: zoom is capped by the source width after the 2:3 crop
  const meta = await sharp(src).metadata();
  const srcW = Math.min(meta.width, Math.round(meta.height * 2 / 3));
  const ZOOM = Math.max(1, Math.min(ZOOM_MAX, srcW / pw));
  const photo = await sharp(src).resize(pw * S, ph * S, { fit: 'cover' }).toBuffer();
  let base;
  if (oy <= 0) base = await sharp(photo).resize(SW, SH, { fit: 'cover' }).toBuffer();
  else {
    const bg = await sharp(src).resize(SW, SH, { fit: 'cover' }).blur(40).modulate({ brightness: 0.8 }).toBuffer();
    base = await sharp(bg).composite([{ input: photo, left: 0, top: oy * S }]).toBuffer();
  }

  // tour order: three bands (top of the photo, the middle surface, the floor), left to right inside a band,
  // so the camera sweeps instead of zigzagging
  const band = (y) => (y < 38 ? 0 : y < 60 ? 1 : 2);
  let prods = room.products.filter((p) => p.hotspot)
    .map((p) => ({ ...p, px: (p.hotspot.x / 100) * pw, py: oy + (p.hotspot.y / 100) * ph }))
    .sort((a, b) => band(a.hotspot.y) - band(b.hotspot.y) || a.px - b.px);
  // voice pack with scenes: the tour follows the narration (scene order and times)
  const scenes = pack ? sceneTimes(pack) : [];
  const prodScenes = scenes.filter((s) => s.product != null);
  if (prodScenes.length) {
    prods = prodScenes.map((s) => {
      const p = prods.find((q) => q.number === s.product);
      if (!p) throw new Error(`voice pack: room ${num} has no product ${s.product} with a hotspot`);
      return p;
    });
  } else if (pack) {
    // no scenes: stretch the holds so the tour lasts as long as the voice
    HOLD = Math.max(HOLD, (pack.end - TITLE - OUTRO - END + 0.8) / prods.length - MOVE);
  }
  const packs = await Promise.all(prods.map(async (p) =>
    'data:image/jpeg;base64,' + (await sharp(path.join(ROOT, 'public', p.image)).resize(190, 190, { fit: 'contain', background: '#ffffff' }).jpeg({ quality: 90 }).toBuffer()).toString('base64')));

  // layout from the safe zone
  const cardX = safe.x0, cardW = safe.x1 - safe.x0, cardY = safe.y1 - CARD_H;
  const CX = (safe.x0 + safe.x1) / 2;
  const tx = CX, ty = (safe.y0 + cardY) / 2 - 40; // where the product sits on screen while its card is up

  const clampCam = ({ x, y, z }) => {
    const cw = W / z, ch = H / z;
    return { x: Math.min(W - cw / 2, Math.max(cw / 2, x)), y: Math.min(H - ch / 2, Math.max(ch / 2, y)), z };
  };
  const wide = { x: W / 2, y: H / 2, z: 1 };
  const stops = prods.map((p) => clampCam({ x: p.px + (W / 2 - tx) / ZOOM, y: p.py + (H / 2 - ty) / ZOOM, z: ZOOM }));
  // the card must never cover its own numbered marker (r 34 + 24 px gap): default card at the bottom of the
  // safe zone, else at the top of it, else (last resort) pan the camera until the marker clears the card
  const MK = 34 + 24;
  const markerAt = (cam, p) => [(p.px - (cam.x - W / cam.z / 2)) * cam.z, (p.py - (cam.y - H / cam.z / 2)) * cam.z];
  const hitsCard = (y, [sx, sy]) => !(sx + MK < cardX || sx - MK > cardX + cardW || sy + MK < y || sy - MK > y + CARD_H);
  const cardYs = [], markerProblems = [];
  prods.forEach((p, i) => {
    const slots = [cardY, safe.y0 + 10];
    let pos = markerAt(stops[i], p);
    let y = slots.find((sl) => !hitsCard(sl, pos));
    if (y === undefined) {
      for (let dy = 20; dy < 900 && y === undefined; dy += 20) {
        const c2 = clampCam({ ...stops[i], y: stops[i].y - dy / stops[i].z });
        const p2 = markerAt(c2, p);
        if (!hitsCard(cardY, p2) && p2[1] < H - 34) { stops[i] = c2; pos = p2; y = cardY; }
      }
    }
    const off = pos[0] < 34 || pos[0] > W - 34 || pos[1] < 34 || pos[1] > H - 34;
    if (y === undefined || off) markerProblems.push(`#${p.number} marker at (${pos[0].toFixed(0)},${pos[1].toFixed(0)}) ${off ? 'off screen' : 'under the card'}`);
    cardYs.push(y === undefined ? cardY : y);
  });
  if (CHECK_MARKERS) return markerProblems;
  // arrive[i]: the camera is on product i; leave[i]: it starts moving on
  let arrive, leave, endStart, DUR;
  if (prodScenes.length) {
    arrive = prodScenes.map((s) => Math.max(s.t, MOVE + 0.6));
    const endScene = scenes.find((s) => s.endCard);
    const endT = endScene ? endScene.t : arrive[arrive.length - 1] + 2.5;
    leave = arrive.map((a, i) => (i + 1 < arrive.length ? arrive[i + 1] - MOVE : endT - OUTRO * 0.6));
    TITLE = arrive[0] - MOVE;
    endStart = endT;
  } else {
    arrive = prods.map((_, i) => TITLE + i * (MOVE + HOLD) + MOVE);
    leave = arrive.map((a) => a + HOLD);
  }
  const keys = [{ t: 0, cam: wide }, { t: TITLE, cam: clampCam({ x: W / 2, y: H / 2, z: Math.min(1.06, ZOOM) }) }];
  stops.forEach((cam, i) => { keys.push({ t: arrive[i], cam }); keys.push({ t: leave[i], cam }); });
  const t = leave[leave.length - 1];
  keys.push({ t: t + OUTRO, cam: wide });
  if (!prodScenes.length) endStart = t + OUTRO * 0.6;
  DUR = Math.max(t + OUTRO + END, endStart + END, pack ? pack.end + 0.8 : 0);
  const chunks = pack ? captionChunks(pack.words) : [];

  const camAt = (tt) => {
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i - 1], b = keys[i];
      if (tt <= b.t) {
        const k = smooth((tt - a.t) / (b.t - a.t || 1));
        // interpolate zoom in log space so speed feels even
        const z = Math.exp(Math.log(a.cam.z) + (Math.log(b.cam.z) - Math.log(a.cam.z)) * k);
        return { x: a.cam.x + (b.cam.x - a.cam.x) * k, y: a.cam.y + (b.cam.y - a.cam.y) * k, z };
      }
    }
    return keys[keys.length - 1].cam;
  };

  const titleLines = wrap(room.title, { font: FN.display, size: 56, maxWidth: cardW - 80, maxLines: 2 });
  const isEtsy = room.products.some((p) => p.store === 'etsy');

  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, `room-${nn}${kw ? '-kw' : ''}.mp4`);
  const file = pack ? out.replace(/\.mp4$/, '.silent.mp4') : out;
  const ff = spawn(ffmpegPath, ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  const done = new Promise((res, rej) => { ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))); });
  const write = (buf) => new Promise((res) => (ff.stdin.write(buf) ? res() : ff.stdin.once('drain', res)));

  const total = Math.round(FPS * DUR);
  let cover = null;
  for (let f = 0; f < total; f++) {
    const tt = f / FPS;
    const cam = camAt(tt);
    const cw = W / cam.z, ch = H / cam.z;
    const left = cam.x - cw / 2, top = cam.y - ch / 2;
    const toScreen = (x, y) => [(x - left) * cam.z, (y - top) * cam.z];

    // product card: visible from late in its move until the next move begins
    let cards = '';
    prods.forEach((p, i) => {
      const a = fade(tt, arrive[i] - 0.25, 0.3) * (1 - fade(tt, leave[i] - 0.05, 0.22));
      if (a <= 0.001) return;
      const [sx, sy] = toScreen(p.px, p.py);
      const pulse = 1 + 0.18 * Math.sin(Math.min(1, (tt - arrive[i] + 0.25) / 0.6) * Math.PI);
      const lines = wrap(p.name.replace(/\s*\(.*?\)\s*/g, ' ').trim(), { font: FN.sansBold, size: 34, maxWidth: cardW - 300, maxLines: 2 });
      const y0 = cardYs[i] + (1 - a) * 50, tx0 = cardX + 260;
      const py0 = y0 + 90 + lines.length * 42 + 20;
      cards += `<g opacity="${a.toFixed(3)}">
        <circle cx="${sx}" cy="${sy}" r="${(34 * pulse).toFixed(1)}" fill="#ffffff" fill-opacity="0.45"/>
        <circle cx="${sx}" cy="${sy}" r="26" fill="${C.walnut}" stroke="#ffffff" stroke-width="4"/>
        ${text(String(p.number), { font: FN.sansBold, size: 26, x: sx, y: sy + 9, anchor: 'middle', fill: '#ffffff' })}
        <rect x="${cardX}" y="${y0}" width="${cardW}" height="${CARD_H}" rx="30" fill="${C.linen}" fill-opacity="0.98"/>
        <rect x="${cardX + 30}" y="${y0 + 28}" width="194" height="194" rx="18" fill="#ffffff"/>
        <image href="${packs[i]}" x="${cardX + 32}" y="${y0 + 30}" width="190" height="190"/>
        ${lines.map((l, k) => text(l, { font: FN.sansBold, size: 34, x: tx0, y: y0 + 80 + k * 42, fill: C.ink })).join('')}
        ${text(priceLabel(p), { font: FN.display, size: 40, x: tx0, y: py0, fill: C.walnut })}
      </g>`;
    });

    const titleA = 1 - fade(tt, TITLE - 0.35, 0.35);
    const endA = fade(tt, endStart, 0.5);
    const tH = 70 + titleLines.length * 62 + (centered ? 44 : 0), tY = safe.y0 + 10;
    const tx1 = centered ? CX : cardX + 58, tx2 = centered ? CX : cardX + 56, tAnchor = centered ? 'middle' : 'start';
    const EX = W / 2, EW = 2 * (safe.x1 - W / 2); // end card: centered on the frame (user 12-14), narrow enough to miss the app buttons
    const noteLines = note ? wrap(note, { font: FN.sans, size: 28, maxWidth: EW, maxLines: 2 }) : [];
    const e = safe.y1 - noteLines.length * 36; // end card baseline
    const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.night}" stop-opacity="0"/><stop offset="0.35" stop-color="${C.night}" stop-opacity="0.78"/><stop offset="1" stop-color="${C.night}" stop-opacity="0.92"/></linearGradient></defs>
      ${cards}
      <g opacity="${titleA.toFixed(3)}">
        <rect x="${cardX + 20}" y="${tY}" width="${cardW - 40}" height="${tH}" rx="26" fill="${C.linen}" fill-opacity="0.97"/>
        ${hook
          // short-form hook: count + look label from frame one (TikTok/Reels judge the first 2-3 seconds)
          ? text(`${room.products.length} ${isEtsy ? 'curated' : 'Amazon'} finds, ${aLook(room.products)}`, { font: FN.sansBold, size: 30, x: tx1, y: tY + 54, anchor: tAnchor, fill: C.walnut, maxWidth: cardW - 116 })
          : text(`Room ${num} by Daily Decor Inspo`, { font: FN.sans, size: 20, x: cardX + 58, y: tY + 52, fill: C.muted })}
        ${titleLines.map((l, i) => text(l, { font: FN.display, size: 56, x: tx2, y: tY + 116 + i * 62, anchor: tAnchor, fill: C.ink })).join('')}
        ${centered ? text('#ad', { font: FN.sansBold, size: 26, x: CX, y: tY + 116 + (titleLines.length - 1) * 62 + 46, anchor: 'middle', fill: C.muted }) : ''}
      </g>
      <g opacity="${endA.toFixed(3)}">
        <rect x="0" y="${e - 520}" width="${W}" height="${H - e + 520}" fill="url(#g)"/>
        ${text(`${room.products.length} ${isEtsy ? 'curated' : 'Amazon'} finds in this room`, { font: FN.sans, size: 30, x: EX, y: e - 230, anchor: 'middle', fill: C.amber, maxWidth: EW })}
        ${text(lookTier(room.products), { font: FN.display, size: 64, x: EX, y: e - 150, anchor: 'middle', fill: C.endInk || '#f6eee3', maxWidth: EW })}
        <rect x="${EX - 270}" y="${e - 100}" width="540" height="80" rx="40" fill="${C.linen}"/>
        ${text(cta, { font: FN.sansBold, size: 30, x: EX, y: e - 49, anchor: 'middle', fill: C.walnut, maxWidth: 500 })}
        ${noteLines.map((l, i) => text(l, { font: FN.sans, size: 28, x: EX, y: e + 30 + i * 36, anchor: 'middle', fill: C.endNote || '#e9dccb' })).join('')}
      </g>
      ${pack && !centered ? `<g opacity="${titleA.toFixed(3)}">${text('#ad', { font: FN.sansBold, size: 30, x: cardX + cardW - 58, y: tY + 54, anchor: 'end', fill: C.walnut })}</g>` : ''}
      ${pack ? captionSvg(chunks, tt, { cx: CX, y: tt >= endStart - 0.2 ? safe.y0 + 140 : cardY - 70, maxWidth: cardW - 40, font: FN.sansBold, hi: C.amber, pill: C.night }) : ''}
      ${progress ? (() => {
        // how much is left: a thin bar over the whole video, one dot per product (lit once the camera got there)
        const bx = cardX + 20, bw = cardW - 40, by = safe.y0 - 46;
        const dots = arrive.map((a) => `<circle cx="${(bx + (bw * a) / DUR).toFixed(1)}" cy="${by + 4}" r="7" fill="${tt >= a ? C.amber : '#ffffff'}" fill-opacity="${tt >= a ? 1 : 0.7}"/>`).join('');
        return `<rect x="${bx}" y="${by}" width="${bw}" height="8" rx="4" fill="#ffffff" fill-opacity="0.35"/><rect x="${bx}" y="${by}" width="${(bw * Math.min(1, tt / DUR)).toFixed(1)}" height="8" rx="4" fill="${C.amber}"/>${dots}`;
      })() : ''}
    </svg>`;

    const frame = await sharp(base)
      .extract({ left: Math.round(left * S), top: Math.round(top * S), width: Math.min(SW, Math.round(cw * S)), height: Math.min(SH, Math.round(ch * S)) })
      .resize(W, H, { kernel: 'lanczos3', fit: 'fill' })
      .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
      .removeAlpha()
      .raw()
      .toBuffer();
    await write(frame);
    if (f === Math.round(FPS * (arrive[0] + 0.4))) cover = frame;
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
  const made = pack && NO_VOICE ? out.replace(/\.mp4$/, '-novoice.mp4') : out; // --no-voice writes <name>-novoice.mp4
  return [path.relative(ROOT, made), DUR.toFixed(1) + ' s', (fs.statSync(made).size / 1e6).toFixed(1) + ' MB', loud];
}

const rooms = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'rooms.json'), 'utf8')).rooms;
const list = wanted.length ? wanted : rooms.map((_, i) => i + 1);
let markerFails = 0;
for (const n of list) {
  const r = rooms[n - 1];
  if (!r) { console.log(`room ${n} not found`); continue; }
  for (const fmt of formats) {
    if (KEYWORD && fmt === 'pin') continue; // keyword end card is for Reels/Shorts/TikTok only
    if (CHECK_MARKERS) {
      const bad = await renderRoom(r, n, fmt, PACK);
      if (bad.length) markerFails++;
      console.log(`room ${n} ${fmt}: ${bad.length ? 'FAIL ' + bad.join('; ') : 'ok'}`);
      continue;
    }
    const target = path.join(FORMATS[fmt].dir, `room-${String(n).padStart(2, '0')}${KEYWORD ? '-kw' : ''}.mp4`);
    if (!FORCE && !PACK && fs.existsSync(target)) continue;
    console.log('tour', fmt, ...(await renderRoom(r, n, fmt, PACK)));
  }
}
if (CHECK_MARKERS) { console.log(`${list.length} rooms, ${markerFails} with a hidden marker`); process.exitCode = markerFails ? 1 : 0; }
