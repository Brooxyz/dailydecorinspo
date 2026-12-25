import type { Saved } from "@/lib/visitor";
import type { SearchItem } from "@/lib/search";

// Compact share links for the Saved list: /saved/?r=1.5.12&p=3-1.3-2&a=B0XXXXXXXX
//   r = room numbers (the NN of /images/rooms/room-NN.jpg, same as the short /r/NN link), joined by "."
//   p = products of a room as <roomNumber>-<productNumber>, joined by "."
//   a = pieces that belong to no room (fixes, gifts, room planner) by ASIN, joined by "."
// Resolved against the room list and the search index, so the link carries no slugs or image paths and stays short.
type R = { slug: string; roomImage: string };
const roomNo = (r: R) => {
  const m = /room-(\d+)\./.exec(r.roomImage);
  return m ? String(parseInt(m[1], 10)) : "";
};

export function encodeSaved(s: Saved, rooms: R[], items: SearchItem[]): string {
  const no = (slug: string) => { const r = rooms.find((x) => x.slug === slug); return r ? roomNo(r) : ""; };
  const mine = s.products.map((img) => items.find((x) => x.i === img)).filter((x) => x !== undefined);
  const r = s.rooms.map(no).filter(Boolean);
  const p = mine.filter((x) => x.r).map((x) => `${no(x.r!)}-${x.o}`);
  const a = mine.filter((x) => !x.r && x.a).map((x) => x.a!);
  const q = new URLSearchParams();
  if (r.length) q.set("r", r.join("."));
  if (p.length) q.set("p", p.join("."));
  if (a.length) q.set("a", a.join("."));
  return q.toString().replace(/%2E/gi, ".").replace(/%2D/gi, "-");
}

export const isShared = (search: string) => /[?&](r|p|a)=/.test(search);

/** Returns the shared list from a query string, or null when it has none (or nothing resolves). */
export function decodeSaved(search: string, rooms: R[], items: SearchItem[]): Saved | null {
  if (!isShared(search)) return null;
  const q = new URLSearchParams(search);
  const parts = (k: string) => (q.get(k) || "").split(".").filter(Boolean);
  const slugOf = (n: string) => rooms.find((x) => roomNo(x) === String(parseInt(n, 10)))?.slug;
  const out: Saved = { rooms: [], products: [] };
  const put = (l: string[], v: string | undefined) => { if (v && !l.includes(v)) l.push(v); };
  for (const n of parts("r")) put(out.rooms, slugOf(n));
  for (const part of parts("p")) {
    const [rn, pn] = part.split("-"), slug = slugOf(rn);
    put(out.products, slug && items.find((x) => x.r === slug && x.o === parseInt(pn, 10))?.i);
  }
  for (const a of parts("a")) put(out.products, items.find((x) => x.a === a && !x.r)?.i);
  return out.rooms.length || out.products.length ? out : null;
}
