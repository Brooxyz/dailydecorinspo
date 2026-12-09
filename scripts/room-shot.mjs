// Phone-width screenshot of a live room page for the room-cart videos (zero tokens, local Chrome over CDP).
//   node scripts/room-shot.mjs 35 36 38   -> social/concepts/shots/roomNN.png (1080 px wide) + roomNN.json { cartY, height }
// cartY = vertical centre of the "Add all to cart" button in screenshot pixels, so the video can tap it.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'social', 'concepts', 'shots');
const SITE = 'https://dailydecorinspo.vercel.app';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const CSS_W = 500, DPR = 1080 / CSS_W, PORT = 9333;
const nums = process.argv.slice(2).filter((a) => /^\d+$/.test(a));
if (!nums.length) throw new Error('usage: node scripts/room-shot.mjs <room number> ...');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'roomshot-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });

async function target() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('Chrome did not start');
}

const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
const events = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    const { res, rej } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? rej(new Error(m.error.message)) : res(m.result);
  } else if (m.method) events.push(m.method);
});
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: CSS_W, height: 1000, deviceScaleFactor: DPR, mobile: true });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
fs.mkdirSync(OUT, { recursive: true });

for (const n of nums) {
  events.length = 0;
  await send('Page.navigate', { url: `${SITE}/${n}` });
  for (let i = 0; i < 80 && !events.includes('Page.loadEventFired'); i++) await sleep(250);
  // scroll down and back so lazy images load, then measure
  await evalJs(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); await new Promise(r => setTimeout(r, 600)); })()`);
  const m = await evalJs(`(() => {
    const a = [...document.querySelectorAll('a')].find(x => /add all/i.test(x.textContent));
    const r = a ? a.getBoundingClientRect() : null;
    return { cart: r ? r.top + scrollY + r.height / 2 : null, h: document.documentElement.scrollHeight, theme: document.documentElement.className };
  })()`);
  if (m.cart == null) throw new Error(`room ${n}: no "Add all" button`);
  const h = Math.min(m.h, 3600); // the cart box sits in the first screens; keep the file small
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: CSS_W, height: h, scale: 1 } });
  const file = path.join(OUT, `room${n}.png`);
  fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
  const info = { cartY: Math.round(m.cart * DPR), height: Math.round(h * DPR) };
  fs.writeFileSync(file.replace(/\.png$/, '.json'), JSON.stringify(info));
  console.log('shot', path.relative(ROOT, file), info, m.theme);
}
ws.close();
chrome.kill();
