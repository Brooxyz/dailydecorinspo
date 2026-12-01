"use client";

import { useEffect, useRef, useState } from "react";

export type StudioRoom = {
  slug: string; title: string; image: string; code: string; pieces: number;
  names: string[]; colors: string[]; category: string; tier: string; why: string;
};

const W = 1000, H = 1500;
const C = { cream: "#faf6f0", ink: "#2b1d14", walnut: "#7a4a2b" };
const TEMPLATES = [
  { id: "t1", label: "Full room hook" },
  { id: "t2", label: "Get the look" },
  { id: "t3", label: "Color palette" },
  { id: "t4", label: "Big type hook" },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}

/** Draw `img` to fill the box (object-fit: cover) */
function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s, sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

/** Word-wrap `text` into lines no wider than `max` */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(/\s+/)) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) {
      out.push(line);
      line = w;
    } else line = t;
  }
  if (line) out.push(line);
  return out;
}

function pill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, bg: string, fg: string, font: string) {
  ctx.font = `600 30px ${font}`;
  const w = ctx.measureText(text).width + 44;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 56, 28);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 22, y + 29);
  ctx.textBaseline = "alphabetic";
}

function draw(ctx: CanvasRenderingContext2D, t: string, room: StudioRoom, title: string, img: HTMLImageElement, display: string, body: string) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, H);
  const site = "dailydecorinspo.vercel.app";

  if (t === "t1") {
    cover(ctx, img, 0, 0, W, H);
    const g = ctx.createLinearGradient(0, H - 560, 0, H);
    g.addColorStop(0, "rgba(23,18,15,0)");
    g.addColorStop(1, "rgba(23,18,15,0.85)");
    ctx.fillStyle = g;
    ctx.fillRect(0, H - 560, W, 560);
    pill(ctx, `Room #${room.code}`, 50, 50, "rgba(255,255,255,0.92)", C.ink, body);
    ctx.fillStyle = "#fff";
    ctx.font = `500 76px ${display}`;
    const lines = wrap(ctx, title, W - 100).slice(0, 3);
    lines.forEach((l, i) => ctx.fillText(l, 50, H - 130 - (lines.length - 1 - i) * 86));
    ctx.font = `500 30px ${body}`;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText(`Shop every piece · ${site}`, 50, H - 60);
  }

  if (t === "t2") {
    cover(ctx, img, 0, 0, W, 900);
    pill(ctx, `Room #${room.code}`, 50, 50, "rgba(255,255,255,0.92)", C.ink, body);
    ctx.fillStyle = C.ink;
    ctx.font = `500 58px ${display}`;
    ctx.fillText("Get the look", 60, 990);
    room.names.slice(0, 4).forEach((n, i) => {
      const y = 1062 + i * 72;
      ctx.fillStyle = C.walnut;
      ctx.beginPath();
      ctx.arc(80, y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `600 24px ${body}`;
      ctx.textAlign = "center";
      ctx.fillText(String(i + 1), 80, y + 9);
      ctx.textAlign = "left";
      ctx.fillStyle = C.ink;
      ctx.font = `400 34px ${body}`;
      // drop a "(...)" size note, and end a line that does not fit with an ellipsis
      const short = n.replace(/\s*\(.*\)\s*$/, "");
      const ls = wrap(ctx, short, W - 200);
      ctx.fillText(ls.length > 1 ? `${ls[0].replace(/[,;:]$/, "")}…` : ls[0], 122, y + 12);
    });
    ctx.fillStyle = C.walnut;
    ctx.font = `600 34px ${body}`;
    ctx.fillText(`Shop all ${room.pieces} pieces · ${site}`, 60, H - 60);
  }

  if (t === "t3") {
    cover(ctx, img, 60, 60, W - 120, 1000);
    ctx.fillStyle = C.ink;
    ctx.font = `500 56px ${display}`;
    ctx.fillText(title.length > 30 ? "This room's palette" : title, 60, 1150);
    room.colors.slice(0, 5).forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(120 + i * 190, 1270, 70, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(43,29,20,0.15)";
      ctx.lineWidth = 3;
      ctx.stroke();
    });
    ctx.fillStyle = C.walnut;
    ctx.font = `600 34px ${body}`;
    ctx.fillText(`Save this palette · Room #${room.code}`, 60, H - 110);
    ctx.font = `500 30px ${body}`;
    ctx.fillText(site, 60, H - 60);
  }

  if (t === "t4") {
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, W, 560);
    ctx.fillStyle = "#fff8f0";
    ctx.font = `500 92px ${display}`;
    const lines = wrap(ctx, title || "Shop This Cozy Look on Amazon", W - 120).slice(0, 4);
    lines.forEach((l, i) => ctx.fillText(l, 60, 150 + i * 100));
    cover(ctx, img, 0, 560, W, H - 560);
    pill(ctx, `Room #${room.code} · ${room.pieces} Amazon finds`, 50, H - 110, "rgba(255,255,255,0.92)", C.ink, body);
  }
}

/** Internal tool: four 1000x1500 pin designs per room, drawn in the browser, saved as PNG. */
export function PinStudio({ rooms, siteUrl }: { rooms: StudioRoom[]; siteUrl: string }) {
  const [slug, setSlug] = useState(rooms[rooms.length - 1]?.slug ?? "");
  const room = rooms.find((r) => r.slug === slug) ?? rooms[0];
  const [title, setTitle] = useState(room.title);
  const [copied, setCopied] = useState("");
  const refs = useRef<Record<string, HTMLCanvasElement | null>>({});

  useEffect(() => setTitle(room.title), [room.title]);

  useEffect(() => {
    let live = true;
    const display = getComputedStyle(document.querySelector("h1") || document.body).fontFamily || "Georgia, serif";
    const body = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
    (async () => {
      await document.fonts?.ready;
      const img = await loadImage(room.image);
      if (!live) return;
      TEMPLATES.forEach((t) => {
        const ctx = refs.current[t.id]?.getContext("2d");
        if (ctx) draw(ctx, t.id, room, title, img, display, body);
      });
    })();
    return () => {
      live = false;
    };
  }, [room, title]);

  const download = (id: string) => {
    const cv = refs.current[id];
    if (!cv) return;
    const a = document.createElement("a");
    a.download = `room-${room.code}-${id}.png`;
    a.href = cv.toDataURL("image/png");
    a.click();
  };

  const texts = (id: string) => {
    const url = `${siteUrl}/r/${room.code}/?utm_source=pinterest&utm_medium=pin_${id}`;
    const pinTitle =
      id === "t3" ? `${room.title} Color Palette` : id === "t2" ? `${room.title}: Get the Look (${room.pieces} Amazon Finds)` : `${room.title} Ideas (Shop the Exact Items)`;
    const tag = `#${room.category.replace(/[^a-z]/gi, "").toLowerCase()}`;
    const desc = `${room.why.split(". ")[0]}. Every piece is linked: ${room.pieces} Amazon finds for a ${room.tier.toLowerCase()}. ${tag} #homedecor #amazonfinds #amazonhome\n\n#ad As an Amazon Associate, I earn from qualifying purchases.`;
    return { pinTitle, desc, url };
  };

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {}
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-4 items-end">
        <label className="text-sm text-ink-2">
          Room
          <select value={slug} onChange={(e) => setSlug(e.target.value)} className="block mt-1 rounded-xl border border-line bg-surface px-3 py-2 text-ink">
            {rooms.map((r) => (
              <option key={r.slug} value={r.slug}>
                #{r.code} {r.title}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-ink-2 flex-1 min-w-[16rem]">
          Headline (pins 1 and 4; pin 3 shows it when short)
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="block mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 text-ink" />
        </label>
      </div>

      <div className="mt-8 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
        {TEMPLATES.map((t) => {
          const tx = texts(t.id);
          return (
            <div key={t.id} className="rounded-2xl border border-line bg-surface p-3">
              <p className="text-sm font-semibold text-ink mb-2">{t.label}</p>
              <canvas
                ref={(el) => {
                  refs.current[t.id] = el;
                }}
                width={W}
                height={H}
                className="w-full h-auto rounded-xl border border-line"
              />
              <button type="button" onClick={() => download(t.id)} className="mt-3 w-full rounded-full bg-accent text-accent-ink py-2 text-sm font-semibold">
                Download PNG (1000x1500)
              </button>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {[
                  ["Title", tx.pinTitle],
                  ["Description", tx.desc],
                  ["URL", tx.url],
                ].map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => copy(`${t.id}-${k}`, v)}
                    className="rounded-full border border-line py-1.5 text-[11px] font-semibold text-ink-2 hover:text-ink"
                  >
                    {copied === `${t.id}-${k}` ? "Copied" : `Copy ${k.toLowerCase()}`}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
