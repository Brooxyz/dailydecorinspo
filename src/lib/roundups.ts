import roomsData from "@/data/rooms.json";
import roundups from "@/data/roundups.json";
import type { Product } from "@/components/ProductCard";
import { withTag } from "@/lib/affiliate";

export type Roundup = (typeof roundups)[number];
export type RoundupItem = Product & { roomSlug: string; roomTitle: string };

export const ROUNDUPS: Roundup[] = roundups;
export const ROUNDUP_LIMIT = 12;

/** Upper end of a price range like "$25-35" */
export function maxPrice(range: string): number {
  const nums = range.match(/\d+(?:\.\d+)?/g);
  return nums ? Number(nums[nums.length - 1]) : Infinity;
}

/** Amazon items from rooms in the roundup's categories whose price tops out at or under `max`, best rated first. */
export function roundupItems(r: Roundup): RoundupItem[] {
  const seen = new Set<string>();
  const items: RoundupItem[] = [];
  for (const room of roomsData.rooms) {
    if (!r.categories.includes(room.category)) continue;
    for (const p of room.products as Product[]) {
      if (p.store === "etsy" || maxPrice(p.priceRange) > r.max) continue;
      const key = p.asin || p.amazonUrl || p.name;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({ ...p, amazonUrl: withTag(p.amazonUrl), roomSlug: room.slug, roomTitle: room.title });
    }
  }
  return items
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || maxPrice(a.priceRange) - maxPrice(b.priceRange))
    .slice(0, ROUNDUP_LIMIT);
}
