import gifts from "@/data/gifts.json";
import type { Product } from "@/components/ProductCard";
import { withTag } from "@/lib/affiliate";

// Christmas gift guides: hand-picked Amazon best-sellers (verified in stock, 4.3+ stars, exact variant).
// Product links use the guides tracking ID (TOOL_TAG), like the budget picks, so gift sales show up separately.
export type GiftGuide = (typeof gifts)[number];

export const GIFT_GUIDES: GiftGuide[] = gifts;

export function giftItems(g: GiftGuide): Product[] {
  return g.items.map((p, i) => ({
    number: i + 1,
    name: p.name,
    description: p.description,
    image: p.image,
    priceRange: p.priceRange,
    asin: p.asin,
    amazonUrl: withTag(`https://www.amazon.com/dp/${p.asin}`),
  }));
}
