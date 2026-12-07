// Voiced short videos (CRO_PLAN 2026-12-06, agreed with Antigravity): one video engine, voice added on top.
// Antigravity writes a voice pack, the existing generators (generate-tour-videos.mjs --voice <id>) use it.
//
// Voice pack: c:/amazon-pinterest/tools/out/voice/<id>/
//   meta.json   { id, room, shortUrl, voice, script, scenes?, music? }
//               scenes: [{ product: <number on the site>, cue: "<first word that names it>" | startMs }, ...,
//                        { endCard: true, cue | startMs }]   order = tour order; cue = first matching word in
//                        words.json after the previous scene (case-insensitive). No scenes: even pacing.
//               music:  optional file name inside the pack folder; ducked under the voice.
//   voice.wav   Kokoro af_heart (default, tools/voice_pack.py) or voice.mp3 from edge-tts (US English)
//   words.json  [{ word, startMs, endMs, br? }] (br: punctuation after the word, the caption breaks there) (Kokoro token timestamps or edge-tts WordBoundary events)
//
// Audio: voice (+ ducked music) is normalized in two passes to -16 LUFS integrated (meta.lufs overrides), -1.5 dBTP.
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import ffmpegPath from 'ffmpeg-static';
import { text, measure } from './pin-text.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const VOICE_DIR = path.join(ROOT, '..', 'tools', 'out', 'voice');
export const MUSIC_DIR = path.join(ROOT, '..', 'tools', 'out', 'music');
const DEFAULT_MUSIC = null; // user 2026-12-07: music is added in each app's own library; bake in only with --music
// --no-voice: same visuals without the voice (user 2026-12-07: not every video needs one); output <name>-novoice.mp4,
// silent unless --music is given (then music is added in the app)
export const NO_VOICE = process.argv.includes('--no-voice');

export function loadPack(id) {
  const dir = fs.existsSync(id) ? id : path.join(VOICE_DIR, id);
  for (const f of ['meta.json', 'words.json'])
    if (!fs.existsSync(path.join(dir, f))) throw new Error(`voice pack ${dir}: ${f} missing`);
  // voice.wav (Kokoro, default since 2026-12-07) or voice.mp3 (edge-tts)
  const audio = ['voice.wav', 'voice.mp3'].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f));
  if (!audio) throw new Error(`voice pack ${dir}: voice.wav / voice.mp3 missing`);
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  const words = JSON.parse(fs.readFileSync(path.join(dir, 'words.json'), 'utf8'))
    .map((w) => ({ word: String(w.word), s: w.startMs / 1000, e: w.endMs / 1000, br: !!w.br }));
  if (!words.length) throw new Error(`voice pack ${dir}: words.json is empty`);
  // hub packs carry one URL per section instead
  if (!meta.shortUrl && meta.format !== 'HUB') throw new Error(`voice pack ${dir}: meta.shortUrl missing`);
  // music (optional; default none, apps add their own): --music <name|none> > meta.music > DEFAULT_MUSIC.
  // A name is looked up in the pack folder first, then tools/out/music/<name>.wav (tools/make_music.py, our own tracks).
  const mi = process.argv.indexOf('--music');
  const want = mi > -1 ? process.argv[mi + 1] : meta.music || DEFAULT_MUSIC;
  let music = null;
  if (want && want !== 'none') {
    music = [path.join(dir, want), path.join(MUSIC_DIR, want), path.join(MUSIC_DIR, `${want}.wav`)].find((f) => fs.existsSync(f));
    if (!music) throw new Error(`music ${want} not found in ${dir} or ${MUSIC_DIR} (run python tools/make_music.py)`);
  }
  return { dir, meta, words, mp3: audio, music, end: words[words.length - 1].e };
}

/** scenes -> [{ product?, endCard?, t (seconds) }] in order */
export function sceneTimes(pack) {
  const out = [];
  let from = 0;
  for (const sc of pack.meta.scenes || []) {
    let t;
    if (typeof sc.startMs === 'number') t = sc.startMs / 1000;
    else if (sc.cue) {
      const cue = sc.cue.toLowerCase();
      const i = pack.words.findIndex((w, k) => k >= from && w.word.toLowerCase().replace(/[^a-z0-9-]/g, '').startsWith(cue.replace(/[^a-z0-9-]/g, '')));
      if (i < 0) throw new Error(`voice pack: cue "${sc.cue}" not found after word ${from}`);
      from = i + 1;
      t = pack.words[i].s;
    } else throw new Error('voice pack: every scene needs cue or startMs');
    out.push({ ...sc, t });
  }
  return out;
}

/** Short caption chunks (max 3 words / ~20 letters, new chunk after a pause) */
export function captionChunks(words) {
  const chunks = [];
  let cur = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const len = cur.reduce((n, x) => n + x.word.length + 1, 0) + w.word.length;
    if (cur.length && (cur.length >= 3 || len > 20 || (prev && (prev.br || w.s - prev.e > 0.18)))) flush();
    cur.push(w);
  });
  flush();
  // a chunk stays up until the next one starts (at most 0.6 s after its last word)
  return chunks.map((ws, i) => {
    const last = ws[ws.length - 1].e;
    return { ws, s: ws[0].s, e: chunks[i + 1] ? Math.min(chunks[i + 1][0].s, last + 0.6) : last + 0.6 };
  });
}

/** SVG for the caption shown at time tt: words on a dark pill, the spoken word in amber */
export function captionSvg(chunks, tt, { cx, y, maxWidth, size = 54, ink = '#ffffff', hi = '#e2aa6c', pill = '#1d1612', font = 'sansBold' }) {
  const c = chunks.find((k) => tt >= k.s && tt < k.e);
  if (!c) return '';
  let s = size;
  const gap = () => measure(' ', font, s);
  const width = () => c.ws.reduce((n, w) => n + measure(w.word, font, s), 0) + gap() * (c.ws.length - 1);
  while (width() > maxWidth && s > 28) s -= 2;
  const w = width();
  let x = cx - w / 2;
  const parts = c.ws.map((wd) => {
    const on = tt >= wd.s && tt < Math.max(wd.e, wd.s + 0.12);
    const p = text(wd.word, { font, size: s, x, y, fill: on ? hi : ink });
    x += measure(wd.word, font, s) + gap();
    return p;
  });
  const pad = s * 0.45;
  return `<rect x="${(cx - w / 2 - pad).toFixed(1)}" y="${(y - s * 0.95).toFixed(1)}" width="${(w + pad * 2).toFixed(1)}" height="${(s * 1.35).toFixed(1)}" rx="${(s * 0.3).toFixed(1)}" fill="${pill}" fill-opacity="0.72"/>${parts.join('')}`;
}

function run(args) {
  return new Promise((res, rej) => {
    const p = spawn(ffmpegPath, args);
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (c) => (c === 0 ? res(err) : rej(new Error('ffmpeg exit ' + c + '\n' + err.slice(-1500)))));
  });
}

/** silent video + pack audio -> outFile; two-pass loudnorm (-16 LUFS default); music ducked under the voice */
export async function muxVoice(silent, pack, outFile) {
  if (NO_VOICE) return muxMusicOnly(silent, pack, outFile.replace(/\.mp4$/, '-novoice.mp4'));
  const inputs = ['-i', pack.mp3, ...(pack.music ? ['-stream_loop', '-1', '-i', pack.music] : [])];
  const F = 'aformat=sample_rates=48000:channel_layouts=stereo';
  // o = index of the voice input (0 when measuring audio alone, 1 when the video is input 0)
  const graph = (o) => pack.music
    ? `[${o}:a]${F},asplit=2[v1][v2];[${o + 1}:a]${F},volume=0.35[m];` +
      '[m][v1]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=450[duck];' +
      '[v2][duck]amix=inputs=2:duration=first:normalize=0[mix]'
    : `[${o}:a]${F}[mix]`;
  // -16 LUFS by default (user 2026-12-06: -14 sounded too loud); meta.lufs overrides
  const LN = `I=${Number(pack.meta.lufs) || -16}:TP=-1.5:LRA=11`;
  const log = await run(['-hide_banner', '-nostats', ...inputs, '-filter_complex', `${graph(0)};[mix]loudnorm=${LN}:print_format=json[out]`, '-map', '[out]', '-f', 'null', '-']);
  const m = JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));
  const second = `loudnorm=${LN}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  await run(['-y', '-hide_banner', '-loglevel', 'error', '-i', silent, ...inputs,
    '-filter_complex', `${graph(1)};[mix]${second},aresample=48000,apad[out]`,
    '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outFile]);
  return { inputLUFS: Number(m.input_i), outputLUFS: Number(m.output_i), truePeak: Number(m.output_tp) };
}

/** silent video + looped music only, 1.5 s fade-out, -16 LUFS (two-pass) */
export async function muxMusicOnly(silent, pack, outFile) {
  if (!pack.music) {
    await run(['-y', '-hide_banner', '-loglevel', 'error', '-i', silent, '-c', 'copy', '-an', '-movflags', '+faststart', outFile]);
    console.log(`no-voice (silent, add music in the app) -> ${outFile}`);
    return { inputLUFS: NaN, outputLUFS: NaN, truePeak: NaN };
  }
  const probe = await run(['-hide_banner', '-i', silent, '-f', 'null', '-']).catch((e) => e.message);
  const d = probe.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const dur = d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 30;
  const LN = `I=${Number(pack.meta.lufs) || -16}:TP=-1.5:LRA=11`;
  const pre = `aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${dur.toFixed(2)},afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, dur - 1.5).toFixed(2)}:d=1.5`;
  const log = await run(['-hide_banner', '-nostats', '-stream_loop', '-1', '-i', pack.music, '-filter_complex', `[0:a]${pre},loudnorm=${LN}:print_format=json[out]`, '-map', '[out]', '-f', 'null', '-']);
  const m = JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));
  const second = `loudnorm=${LN}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  await run(['-y', '-hide_banner', '-loglevel', 'error', '-i', silent, '-stream_loop', '-1', '-i', pack.music,
    '-filter_complex', `[1:a]${pre},${second},aresample=48000,aformat=channel_layouts=stereo[out]`,
    '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outFile]);
  console.log(`music-only -> ${outFile}`);
  return { inputLUFS: Number(m.input_i), outputLUFS: Number(m.output_i), truePeak: Number(m.output_tp) };
}
