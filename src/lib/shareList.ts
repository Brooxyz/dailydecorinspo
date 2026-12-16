import roomsData from "@/data/rooms.json";
import type { Saved } from "@/lib/visitor";

// Compact share links for the Saved list: /saved/?r=1.5.12&p=3-1.3-2
//   r = room numbers (the NN of /images/rooms/room-NN.jpg, same as the short /r/NN link), joined by "."
//   p = products as <roomNumber>-<productNumber>, joined by "."
// Resolved against rooms.json, so the link carries no slugs or image paths and stays short.
const rooms = roomsData.rooms;
const roomNo = (r: (typeof rooms)[number]) => {
  const m = /room-(\d+)\./.exec(r.roomImage);
  return m ? String(parseInt(m[1], 10)) : "";
};

export function encodeSaved(s: Saved): string {
  const r = s.rooms.map((slug) => rooms.find((x) => x.slug === slug)).filter((x) => !!x).map((x) => roomNo(x!)).filter(Boolean);
  const p: string[] = [];
  for (const img of s.products) {
    for (const room of rooms) {
      const prod = room.products.find((x) => x.image === img);
      if (prod) {
        p.push(`${roomNo(room)}-${prod.number}`);
        break;
      }
    }
  }
  const q = new URLSearchParams();
  if (r.length) q.set("r", r.join("."));
  if (p.length) q.set("p", p.join("."));
  return q.toString().replace(/%2E/gi, ".").replace(/%2D/gi, "-");
}

/** Returns the shared list from a query string, or null when it has none (or nothing resolves). */
export function decodeSaved(search: string): Saved | null {
  const q = new URLSearchParams(search);
  const rp = q.get("r");
  const pp = q.get("p");
  if (!rp && !pp) return null;
  const out: Saved = { rooms: [], products: [] };
  for (const n of (rp || "").split(".")) {
    const room = rooms.find((x) => roomNo(x) === String(parseInt(n, 10)));
    if (room && !out.rooms.includes(room.slug)) out.rooms.push(room.slug);
  }
  for (const part of (pp || "").split(".")) {
    const [rn, pn] = part.split("-");
    const room = rooms.find((x) => roomNo(x) === String(parseInt(rn, 10)));
    const prod = room?.products.find((x) => String(x.number) === String(parseInt(pn, 10)));
    if (prod && !out.products.includes(prod.image)) out.products.push(prod.image);
  }
  return out.rooms.length || out.products.length ? out : null;
}
