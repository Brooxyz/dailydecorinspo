import { checkedPrice, roomsData } from "@/lib/catalog";
import roundups from "@/data/roundups.json";
import type { Product } from "@/components/ProductCard";
import { withTag } from "@/lib/affiliate";

export type Roundup = Omit<(typeof roundups)[number], "last"> & { last?: string[] };
export type RoundupItem = Product & { roomSlug: string; roomTitle: string };

export const ROUNDUPS: Roundup[] = roundups;
export const ROUNDUP_LIMIT = 12;

/** Amazon items whose checked price tops out at or under `max`. `first`: chosen by hand; it holds the pieces shown on the
 *  list's Pinterest pin, so whoever taps the pin finds them. Then the rooms of the list's categories take turns (newest room
 *  of each first), so one room never fills the top. `last`: pieces on the pin from outside those categories. */
export function roundupItems(r: Roundup): RoundupItem[] {
  const all: (RoundupItem & { cat: string })[] = [...roomsData.rooms].reverse().flatMap((room) =>
    (room.products as Product[])
      .filter((p) => p.store !== "etsy" && checkedPrice(p.image) <= r.max)
      .map((p) => ({ ...p, amazonUrl: withTag(p.amazonUrl), roomSlug: room.slug, roomTitle: room.title, cat: room.category })));
  const id = (p: Product) => p.asin || p.amazonUrl?.match(/\/dp\/([A-Z0-9]{10})/)?.[1] || p.name;
  // a piece used in two rooms links to the room of this list's own categories
  const named = (list: string[] = []) => list.flatMap((a) => {
    const hits = all.filter((p) => id(p) === a);
    return (hits.find((p) => r.categories.includes(p.cat)) ?? hits[0]) || [];
  });
  const first = named(r.first), last = named(r.last);
  const seen = new Set([...first, ...last].map(id));
  const queues = r.categories.map((c) => all.filter((p) => p.cat === c));
  const mix: RoundupItem[] = [];
  while (queues.some((l) => l.length))
    for (const l of queues) {
      const p = l.splice(0, l.findIndex((x) => !seen.has(id(x))) + 1 || l.length).pop();
      if (p && !seen.has(id(p))) { seen.add(id(p)); mix.push(p); }
    }
  return [...first, ...mix.slice(0, Math.max(0, ROUNDUP_LIMIT - first.length - last.length)), ...last].map((p) => {
    const { cat: _, ...rest } = p as RoundupItem & { cat?: string };
    return rest;
  });
}
