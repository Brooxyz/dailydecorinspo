// End-card centring check, shared by every video generator (VIDEO_RULES.md: end card centred on the frame).
// Call watchEndcards() once at the top of a generator: when the script finishes, every .mp4 it wrote under
// social/ or public/videos/ is measured by tools/endcard_check.py (link pill / text-line centre vs x = W/2,
// max 4 px on a 1080-wide frame). An off-centre video prints FAIL and sets the exit code to 1.
// Skip with --no-endcard-check. Needs python + ffmpeg + opencv (already on this PC).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SF = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TOOL = path.resolve(SF, '..', 'tools', 'endcard_check.py');
const VIDEO_TOOL = path.resolve(SF, '..', 'tools', 'video_check.py');
const DIRS = ['social', 'public/videos'];

function newVideos(dir, since, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) newVideos(p, since, out);
    else if (e.name.endsWith('.mp4') && !e.name.endsWith('.silent.mp4') && fs.statSync(p).mtimeMs >= since) out.push(p);
  }
  return out;
}

export function watchEndcards() {
  if (process.argv.includes('--no-endcard-check') || !fs.existsSync(TOOL)) return;
  const since = Date.now() - 1000;
  let done = false;
  process.on('beforeExit', () => {
    if (done) return;
    done = true;
    const files = DIRS.flatMap((d) => newVideos(path.join(SF, d), since));
    if (!files.length) return;
    const r = spawnSync('python', [TOOL, ...files, '--summary'], { encoding: 'utf8' });
    const lines = (r.stdout || '').trim().split('\n');
    const bad = lines.filter((l) => l.startsWith('OFF'));
    console.log(`end card check: ${lines[lines.length - 1] || 'no output'}`);
    bad.forEach((l) => console.log(`  FAIL ${l}`));
    if (bad.length || r.status === null) process.exitCode = 1;
    // Size, length, sound and black screen (tools/video_check.py); a silent render is only a warning.
    if (!fs.existsSync(VIDEO_TOOL)) return;
    const v = spawnSync('python', [VIDEO_TOOL, ...files, '--summary'], { encoding: 'utf8' });
    console.log((v.stdout || '').trim() || 'video check: no output');
    if (v.status !== 0) process.exitCode = 1;
  });
}
