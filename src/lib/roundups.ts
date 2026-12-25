import { checkedPrice, roomsData } from "@/lib/catalog";
import roundups from "@/data/roundups.json";
import type { Product } from "@/components/ProductCard";
import { withTag } from "@/lib/affiliate";

export type Roundup = (typeof roundups)[number];
export type RoundupItem = Product & { roomSlug: string; roomTitle: string };

export const ROUNDUPS: Roundup[] = roundups;
export const ROUNDUP_LIMIT = 12;

/** Amazon items from rooms in the roundup's categories whose checked price tops out at or under `max`, newest rooms first. */
export function roundupItems(r: Roundup): RoundupItem[] {
  const seen = new Set<string>();
  const items: RoundupItem[] = [];
  for (const room of [...roomsData.rooms].reverse()) {
    if (!r.categories.includes(room.category)) continue;
    for (const p of room.products as Product[]) {
      if (p.store === "etsy" || checkedPrice(p.image) > r.max) continue;
      const key = p.asin || p.amazonUrl || p.name;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({ ...p, amazonUrl: withTag(p.amazonUrl), roomSlug: room.slug, roomTitle: room.title });
    }
  }
  return items.slice(0, ROUNDUP_LIMIT);
}
