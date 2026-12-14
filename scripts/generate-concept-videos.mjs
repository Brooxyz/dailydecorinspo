// Concept test videos (1080x1920, English), three formats from the Gemini ideas:
//   room-cart   : "a whole room on Amazon, every piece linked" -> 5 pieces -> phone screen: add all to cart -> Room #NN
//   style-quiz  : "which room would you live in? 1-4" -> 4 rooms -> phone screen: the 30-second quiz -> comment your number
//   cheap-fixes : "3 mistakes that make a room look cheaper" -> fix + pieces each -> phone screen: budget finds
// Phone-screen parts are real screenshots of the built site (social/concepts/shots/*.png, taken with headless Chrome
// at 500 CSS px x 2.16 = 1080 px wide, light theme). No prices, no ratings; #ad on every end card.
//
// usage: node scripts/generate-concept-videos.mjs [room-cart|room-cart:35|style-quiz|cheap-fixes ...] [--format social|bio|both]
//   social -> social/concepts/<slug>.mp4 ("Every link in our profile", TikTok)
//   bio    -> social/concepts-bio/<slug>.mp4 ("Every link in bio", Reels / Shorts)
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import ffmpegPath from 'ffmpeg-static';
import { text, wrap } from './pin-text.mjs';
import { watchEndcards } from './endcard-check.mjs';
watchEndcards(); // end card centred within 4 px (tools/endcard_check.py), fails the run otherwise

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 1080, H = 1920, FPS = 30, CX = W / 2;
const C = { cream: '#faf6f0', oat: '#efe5d6', ink: '#2b1d14', ink2: '#5e4636', walnut: '#7a4a2b', amber: '#e2aa6c', night: '#2b1d14', light: '#f6eee3' };
const SHOTS = path.join(ROOT, 'social', 'concepts', 'shots');
const rooms = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'rooms.json'), 'utf8')).rooms;
const palettes = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'palettes.json'), 'utf8'));

const FORMATS = {
  social: { dir: path.join(ROOT, 'social', 'concepts'), cta: 'dailydecorinspo.vercel.app' },
  bio: { dir: path.join(ROOT, 'social', 'concepts-bio'), cta: 'dailydecorinspo.vercel.app' },
};
const args = process.argv.slice(2);
const fi = args.indexOf('--format');
const fmtArg = fi >= 0 ? args[fi + 1] : 'both';
const formats = fmtArg === 'both' ? ['social', 'bio'] : [fmtArg];
const only = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--format');

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const svg = (inner) => Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`);
const shortName = (n) => n.replace(/\s*\([^)]*\)/g, '').replace(/,.*$/, '').trim();
const code = (slug) => slug.match(/-(\d+)$/)[1];
const room = (slug) => rooms.find((r) => r.slug === slug);
const product = (slug, re) => {
  const p = room(slug).products.find((x) => re.test(x.name));
  if (!p) throw new Error(`no product ${re} in ${slug}`);
  return p;
};

// ---------- shared drawing ----------
const plain = (color) => sharp({ create: { width: W, height: H, channels: 3, background: color } }).png().toBuffer();
const cache = new Map();
async function decoded(file) {
  if (!cache.has(file)) {
    const buf = await sharp(file).toBuffer();
    const m = await sharp(buf).metadata();
    cache.set(file, { buf, w: m.width, h: m.height });
  }
  return cache.get(file);
}
/** Room photo filling the frame, slowly zooming from z0 to z1 around (fx, fy) in 0..1 */
async function roomFrame(slug, k, z0 = 1, z1 = 1.12, fx = 0.5, fy = 0.5) {
  const { buf, w, h } = await decoded(path.join(ROOT, 'public', room(slug).roomImage));
  const baseH = h, baseW = Math.round(h * W / H);
  const z = z0 + (z1 - z0) * smooth(k);
  const ww = Math.round(Math.min(w, baseW) / z), wh = Math.round(baseH / z);
  const left = Math.round(Math.min(w - ww, Math.max(0, fx * w - ww / 2)));
  const top = Math.round(Math.min(h - wh, Math.max(0, fy * h - wh / 2)));
  return sharp(buf).extract({ left, top, width: ww, height: wh }).resize(W, H, { fit: 'fill' }).png().toBuffer();
}
/** Packshot on a white tile, `size` px */
const packshot = (img, size) => sharp(path.join(ROOT, 'public', img)).resize(size, size, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).toBuffer();

// Phone: rounded frame, screen 860x1600 at (110, 190); the screenshot is cropped (1080 wide) and scaled in
const PH = { x: 110, y: 170, w: 860, h: 1600 };
async function phone(shot, top, extra = '') {
  const { buf, h } = await decoded(path.join(SHOTS, shot + '.png'));
  const cropH = Math.round(1080 * PH.h / PH.w);
  const t = Math.max(0, Math.min(h - cropH, Math.round(top)));
  const screen = await sharp(buf).extract({ left: 0, top: t, width: 1080, height: Math.min(cropH, h - t) }).resize(PH.w, PH.h, { fit: 'fill' }).png().toBuffer();
  const mask = Buffer.from(`<svg width="${PH.w}" height="${PH.h}"><rect width="${PH.w}" height="${PH.h}" rx="56" fill="#fff"/></svg>`);
  const rounded = await sharp(screen).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  return {
    under: `<rect x="${PH.x - 18}" y="${PH.y - 18}" width="${PH.w + 36}" height="${PH.h + 36}" rx="72" fill="#16110e"/>`,
    screen: { input: rounded, left: PH.x, top: PH.y },
    over: extra,
    toScreen: (yInShot) => PH.y + ((yInShot - t) / cropH) * PH.h, // shot y -> frame y
  };
}
/** Finger tap: ring that grows and fades, at frame coords */
const tap = (x, y, k) => (k <= 0 || k >= 1 ? '' : `<circle cx="${x}" cy="${y}" r="${(34 + 46 * k).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="8" opacity="${(1 - k).toFixed(2)}"/><circle cx="${x}" cy="${y}" r="30" fill="#ffffff" fill-opacity="${(0.55 * (1 - k)).toFixed(2)}"/>`);
/** Caption band at the top or bottom */
function caption(lines, y, { size = 56, fill = '#fff8f0', bg = C.night, alpha = 0.86 } = {}) {
  const ls = lines.flatMap((l) => wrap(l, { font: 'sansBold', size, maxWidth: 900, maxLines: 3 }));
  const lh = size * 1.22, hgt = ls.length * lh + 56;
  let s = `<rect x="60" y="${y}" width="${W - 120}" height="${hgt}" rx="36" fill="${bg}" fill-opacity="${alpha}"/>`;
  ls.forEach((l, i) => (s += text(l, { font: 'sansBold', size, x: CX, y: y + 28 + size + i * lh - size * 0.18, anchor: 'middle', fill })));
  return s;
}
function endCard(lines, sub, cta, a) {
  let s = '';
  let y = 640;
  lines.forEach((l) => {
    wrap(l, { font: 'display', size: 84, maxWidth: 940, maxLines: 2 }).forEach((w) => {
      s += text(w, { font: 'display', size: 84, x: CX, y, anchor: 'middle', fill: C.light });
      y += 96;
    });
  });
  if (sub) s += text(sub, { font: 'sans', size: 36, x: CX, y: y + 10, anchor: 'middle', fill: '#e9dccb', maxWidth: 940 });
  s += `<rect x="${CX - 320}" y="${y + 70}" width="640" height="100" rx="50" fill="${C.cream}"/>`;
  s += text(cta, { font: 'sansBold', size: 40, x: CX, y: y + 134, anchor: 'middle', fill: C.walnut, maxWidth: 580 });
  s += text('#ad  ·  Affiliate links. Room photos are AI-styled; the products are real.', { font: 'sans', size: 24, x: CX, y: 1480, anchor: 'middle', fill: '#cdbba6', maxWidth: 900 });
  return `<g opacity="${a.toFixed(3)}">${s}</g>`;
}

// ---------- videos ----------
// Each scene: { d: seconds, draw: async (t, k) => { base, layers } }  (t = seconds into scene, k = t / d)

// Hook wording per room (room-cart format); others fall back to "cozy room".
const CART_HOOKS = {
  18: 'cozy Christmas corner', 19: 'holiday bar cart', 23: 'winter reading nook', 24: 'cozy room', 30: 'hot cocoa station',
  35: 'cozy Christmas bedroom', 36: 'festive Christmas table', 37: "New Year's Eve bar", 38: 'holiday guest room', 40: 'smart kitchen counter',
};
function roomCart(cta, num = '24') {
  const slug = rooms.find((r) => code(r.slug) === String(num).padStart(2, '0'))?.slug;
  if (!slug) throw new Error(`no room ${num}`);
  const n = Number(num);
  // room 24 keeps its hand-written lines; other rooms use the first 5 numbered pieces (hotspot order)
  const picks = n === 24
    ? [/Fir Artificial Christmas Tree/, /Velvet Ribbon Bows/, /Cable Knit Christmas Stockings/, /Nutcrackers/, /LED Taper Candles/].map((re) => product(slug, re))
    : [...room(slug).products].sort((a, b) => a.number - b.number).slice(0, 5);
  const lines = n === 24 ? ['A full fir tree', 'Burgundy velvet bows', 'Cable knit stockings', 'Wooden nutcrackers', 'Flameless taper candles'] : null;
  const shotName = `room${n}`;
  const shotInfo = JSON.parse(fs.readFileSync(path.join(SHOTS, shotName + '.json'), 'utf8'));
  const hook = CART_HOOKS[n] ?? 'cozy room';
  const night = plain(C.night), oat = plain(C.oat);
  const tiles = Promise.all(picks.map((p) => packshot(p.image, 640)));
  return [
    { d: 2.4, draw: async (t, k) => ({ base: await roomFrame(slug, k, 1.0, 1.1), layers: [svg(caption(['POV: you found a whole', hook, 'on Amazon, every piece linked'], 1290, { size: 54 }))] }) },
    ...picks.map((p, i) => ({
      d: 1.5,
      draw: async (t, k) => {
        const a = ease(t / 0.25), sz = Math.round(640 * (0.94 + 0.06 * ease(t / 0.5)));
        const s = `<rect x="${CX - 350}" y="330" width="700" height="700" rx="48" fill="#fff"/>` +
          `<rect x="${CX - 60}" y="250" width="120" height="52" rx="26" fill="${C.night}" fill-opacity="0.85"/>` +
          text(`${p.number}`, { font: 'sansBold', size: 30, x: CX, y: 286, anchor: 'middle', fill: '#fff8f0' }) +
          `<g opacity="${a.toFixed(2)}">` + (lines
            ? text(lines[i], { font: 'display', size: 74, x: CX, y: 1180, anchor: 'middle', fill: C.ink, maxWidth: 940 }) +
              text(shortName(p.name), { font: 'sans', size: 34, x: CX, y: 1250, anchor: 'middle', fill: C.ink2, maxWidth: 900 })
            : wrap(shortName(p.name), { font: 'display', size: 64, maxWidth: 940, maxLines: 3 })
                .map((l, j) => text(l, { font: 'display', size: 64, x: CX, y: 1170 + j * 76, anchor: 'middle', fill: C.ink, maxWidth: 940 })).join('')) + '</g>';
        return { base: await oat, layers: [svg(s), { input: await sharp((await tiles)[i]).resize(sz, sz).toBuffer(), left: Math.round(CX - sz / 2), top: Math.round(680 - sz / 2), blend: 'multiply' }] };
      },
    })),
    {
      d: 4.6,
      draw: async (t) => {
        // scroll from the photo to the cart box, then tap "Add all items to your Amazon cart" (y 3148-3242 in the shot)
        const top = 200 + (shotInfo.cartY - 745 - 200) * smooth(t / 2.2);
        const ph = await phone(shotName, top);
        const ty = ph.toScreen(shotInfo.cartY);
        const s = ph.under;
        const over = tap(CX, ty, (t - 2.6) / 0.7) + caption(['No hunting for links.', 'Add the whole look to your cart', 'in one tap.'], 1470, { size: 46 });
        return { base: await oat, layers: [svg(s), ph.screen, svg(over)] };
      },
    },
    { d: 3.2, draw: async (t) => ({ base: await night, layers: [svg(endCard([`Room #${code(slug)}`, room(slug).title], 'Every piece linked, one tap to your Amazon cart', cta, ease(t / 0.35)))] }) },
  ];
}

function styleQuiz(cta) {
  const want = [['light-airy', 'Light & airy'], ['warm-wood', 'Warm wood'], ['greenery', 'Greenery & sage'], ['moody', 'Moody & dark']];
  const seasonal = (r) => /christmas|holiday|festive|new year/i.test(r.title + ' ' + r.tags.join(' '));
  const used = new Set();
  const picks = want.map(([id, label]) => {
    // living spaces only: a bathroom, vanity or laundry room is an odd answer to "which room would you live in?"
    const livable = (x) => !['bathroom', 'vanity', 'laundry-room'].includes(x.category);
    const r = [...rooms].reverse().find((x) => !seasonal(x) && livable(x) && !used.has(x.slug) && (palettes[x.slug]?.moods ?? []).includes(id));
    used.add(r.slug);
    return { slug: r.slug, label };
  });
  const night = plain(C.night), oat = plain(C.oat);
  const quarter = (slug) => roomFrame(slug, 0, 1.15, 1.15).then((b) => sharp(b).resize(W / 2 - 15, H / 2 - 15, { fit: 'cover' }).toBuffer());
  const quarters = Promise.all(picks.map((p) => quarter(p.slug)));
  return [
    {
      d: 2.6,
      draw: async (t) => {
        const q = await quarters;
        const layers = q.map((b, i) => ({ input: b, left: (i % 2) * (W / 2 + 15), top: Math.floor(i / 2) * (H / 2 + 15) }));
        let s = '';
        q.forEach((_, i) => {
          const x = (i % 2) * (W / 2 + 15) + 70, y = Math.floor(i / 2) * (H / 2 + 15) + 90;
          s += `<circle cx="${x}" cy="${y}" r="44" fill="${C.cream}"/>` + text(String(i + 1), { font: 'display', size: 56, x, y: y + 19, anchor: 'middle', fill: C.ink });
        });
        s += caption(['Which room would you', 'actually live in?', '1, 2, 3 or 4?'], 760, { size: 56 });
        return { base: await night, layers: [...layers, svg(s)] };
      },
    },
    ...picks.map((p, i) => ({
      d: 1.6,
      draw: async (t, k) => ({
        base: await roomFrame(p.slug, k, 1.0, 1.08),
        layers: [svg(`<rect x="70" y="1440" width="${W - 140}" height="150" rx="40" fill="${C.cream}" fill-opacity="0.95"/>` + text(`${i + 1}. ${p.label}`, { font: 'display', size: 72, x: CX, y: 1540, anchor: 'middle', fill: C.ink }))],
      }),
    })),
    {
      d: 4.4,
      draw: async (t) => {
        // quiz: question 1 -> tap "Living & Reading" -> question 2 -> tap "Warm wood" -> results
        const stage = t < 1.1 ? 'quiz1' : t < 2.2 ? 'quiz2' : 'quiz4';
        const top = stage === 'quiz4' ? 520 + 700 * smooth((t - 2.2) / 1.6) : 60;
        const ph = await phone(stage, top);
        const taps = stage === 'quiz1' ? tap(CX, ph.toScreen(984), (t - 0.5) / 0.6) : stage === 'quiz2' ? tap(CX, ph.toScreen(984), (t - 1.6) / 0.6) : '';
        return { base: await oat, layers: [svg(ph.under), ph.screen, svg(taps + caption(["Still can't decide?", 'Take the 30-second room quiz'], 1500, { size: 50 }))] };
      },
    },
    { d: 3.2, draw: async (t) => ({ base: await night, layers: [svg(endCard(['Drop your number below', '1, 2, 3 or 4?'], 'Every room is shoppable, piece by piece', cta, ease(t / 0.35)))] }) },
  ];
}

function cheapFixes(cta) {
  const night = plain(C.night), oat = plain(C.oat);
  const sets = [
    { title: '1. Harsh overhead light', fix: 'Fix: layer warm lamps (2700K bulbs)', items: [product('cozy-boucle-reading-nook-03', /Arc Floor Lamp/), product('cozy-winter-reading-nook-23', /Tripod Floor Lamp/)], shot: null },
    { title: '2. Curtains hung too low', fix: 'Fix: hang them high and wide', items: [product('cozy-minimalist-bedroom-01', /Linen Curtains/)], shot: { name: 'curtain', top: 4380 } },
    { title: "3. A rug that's too small", fix: 'Fix: front legs of the sofa on the rug', items: [product('japandi-home-office-corner-15', /Jute Rug/)], shot: { name: 'rug', top: 1130 } },
  ];
  const tiles = Promise.all(sets.map((s) => Promise.all(s.items.map((p) => packshot(p.image, 420)))));
  const crop = (name, top) => decoded(path.join(SHOTS, name + '.png')).then(({ buf }) => sharp(buf).extract({ left: 0, top, width: 1080, height: 760 }).resize(860, 605).png().toBuffer());
  const crops = Promise.all(sets.map((s) => (s.shot ? crop(s.shot.name, s.shot.top) : null)));
  return [
    { d: 2.8, draw: async (t, k) => ({ base: await roomFrame('japandi-home-office-corner-15', k, 1.0, 1.1), layers: [svg(caption(['3 mistakes that make', 'a room look cheaper', '(and the easy Amazon fixes)'], 1260, { size: 54 }))] }) },
    ...sets.map((set, i) => ({
      d: 5.0,
      draw: async (t) => {
        const a = ease(t / 0.3), b = ease((t - 1.6) / 0.35);
        let s = text(set.title, { font: 'display', size: 74, x: CX, y: 250, anchor: 'middle', fill: C.ink, maxWidth: 960 });
        const layers = [];
        const tl = (await tiles)[i];
        const cr = (await crops)[i];
        if (cr) {
          s += `<rect x="${CX - 440}" y="330" width="880" height="625" rx="36" fill="#fff"/>`;
          layers.push({ input: cr, left: CX - 430, top: 340 });
        }
        const ty = cr ? 1010 : 420, n = tl.length, tw = 420, gap = 40;
        const x0 = CX - (n * tw + (n - 1) * gap) / 2;
        tl.forEach((buf, j) => {
          s += `<rect x="${x0 + j * (tw + gap) - 10}" y="${ty - 10}" width="${tw + 20}" height="${tw + 20}" rx="36" fill="#fff" opacity="${b.toFixed(2)}"/>`;
          if (b > 0.05) layers.push({ input: buf, left: Math.round(x0 + j * (tw + gap)), top: ty, blend: 'multiply' });
        });
        const fy = cr ? 1560 : 1020;
        s += `<g opacity="${b.toFixed(2)}"><rect x="90" y="${fy}" width="${W - 180}" height="120" rx="60" fill="${C.walnut}"/>` +
          text(set.fix, { font: 'sansBold', size: 44, x: CX, y: fy + 76, anchor: 'middle', fill: '#fff8f0', maxWidth: W - 240 }) + '</g>';
        if (!cr) set.items.forEach((p, j) => (s += `<g opacity="${b.toFixed(2)}">${text(shortName(p.name), { font: 'sans', size: 30, x: x0 + j * (tw + gap) + tw / 2, y: ty + tw + 60, anchor: 'middle', fill: C.ink2, maxWidth: tw })}</g>`));
        return { base: await oat, layers: [svg(`<g opacity="${a.toFixed(2)}">${s}</g>`), ...layers] };
      },
    })),
    {
      d: 3.8,
      draw: async (t) => {
        const ph = await phone('budget', 200 + 2600 * smooth(t / 3.4));
        return { base: await oat, layers: [svg(ph.under), ph.screen, svg(caption(['Every budget find from our rooms', 'plus free size guides, in one place'], 1500, { size: 46 }))] };
      },
    },
    { d: 3.0, draw: async (t) => ({ base: await night, layers: [svg(endCard(['Budget finds + size guides'], 'Every piece checked by hand, linked to Amazon', cta, ease(t / 0.35)))] }) },
  ];
}

const VIDEOS = { 'room-cart': roomCart, 'style-quiz': styleQuiz, 'cheap-fixes': cheapFixes };

async function render(slug, fmt) {
  const { dir, cta } = FORMATS[fmt];
  const [kind, num] = slug.split(':');
  const scenes = num ? VIDEOS[kind](cta, num) : VIDEOS[slug](cta);
  if (num) slug = `${kind}-${num}`;
  const DUR = scenes.reduce((a, s) => a + s.d, 0);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${slug}.mp4`);
  const ff = spawn(ffmpegPath, ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
  const write = (b) => new Promise((res) => (ff.stdin.write(b) ? res() : ff.stdin.once('drain', res)));
  const total = Math.round(DUR * FPS);
  let cover = null;
  for (let f = 0; f < total; f++) {
    let t = f / FPS, i = 0;
    while (i < scenes.length - 1 && t >= scenes[i].d) t -= scenes[i++].d;
    const { base, layers } = await scenes[i].draw(t, t / scenes[i].d);
    const comp = layers.map((l) => (Buffer.isBuffer(l) ? { input: l, left: 0, top: 0 } : l));
    const frame = await sharp(base).composite(comp).removeAlpha().raw().toBuffer();
    await write(frame);
    if (f === 0) cover = frame;
  }
  ff.stdin.end();
  await done;
  await sharp(cover, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 88 }).toFile(file.replace(/\.mp4$/, '-cover.jpg'));
  return [path.relative(ROOT, file), DUR.toFixed(1) + ' s', (fs.statSync(file).size / 1e6).toFixed(1) + ' MB'];
}

// room-cart:NN renders the room-cart format for room NN (shot first: node scripts/room-shot.mjs NN)
for (const slug of only.length ? only : Object.keys(VIDEOS))
  for (const fmt of formats) console.log('concept', fmt, ...(await render(slug, fmt)));
