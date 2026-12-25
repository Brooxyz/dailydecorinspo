import gifts from "@/data/gifts.json";
import type { Product } from "@/components/ProductCard";
import { withTag } from "@/lib/affiliate";
import { tierOf } from "@/lib/catalog";

// Gift guides (src/data/gifts.json), by recipient and occasion. Two kinds of picks:
// - new Amazon best-sellers, verified in stock / 4.3+ / exact variant, with their own packshots in /images/gifts/
// - pieces from our rooms (they carry `room` + `roomTitle`), reusing the room packshots; the card links to the room
// Product links use the guides tracking ID (TOOL_TAG), like the budget picks, so gift sales show up separately.
type RawItem = {
  asin: string | null;
  name: string;
  description: string;
  image: string;
  priceRange: string;
  rating?: number | null;
  room?: string;
  roomTitle?: string;
  amazonUrl?: string;
};
// group: "person" (gifts for someone) or "type" (stocking stuffers, housewarming, decor); the /gifts/ index shows two sections
export type GiftGuide = { slug: string; title: string; seoTitle?: string; label: string; group: "person" | "type"; kicker: string; intro: string; board: string; items: RawItem[] };
export type GiftItem = Product & { room?: string; roomTitle?: string };

export const GIFT_GUIDES: GiftGuide[] = gifts as GiftGuide[];

/** People first on the hub and the home strip; the coffee guide sits next to the cook guide (it was two screens down) */
export const giftPeople = (): GiftGuide[] => {
  const people = GIFT_GUIDES.filter((g) => g.group === "person" && g.slug !== "gifts-for-coffee-lovers");
  const coffee = GIFT_GUIDES.filter((g) => g.slug === "gifts-for-coffee-lovers");
  return [...people.slice(0, 2), ...coffee, ...people.slice(2)];
};

export function giftItems(g: GiftGuide): GiftItem[] {
  return g.items.map((p, i) => ({
    number: i + 1,
    name: p.name,
    description: p.description,
    image: p.image,
    tier: tierOf(p.priceRange),
    asin: p.asin ?? undefined,
    amazonUrl: p.asin ? withTag(`https://www.amazon.com/dp/${p.asin}`) : withTag(p.amazonUrl),
    room: p.room,
    roomTitle: p.roomTitle,
  }));
}
