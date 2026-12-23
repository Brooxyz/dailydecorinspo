// Amazon Associates policy: a site may only show Amazon prices (and star ratings) that come from
// Amazon's API or an Amazon-served link. Ours are typed by hand, so the site never shows them.
// Instead each item gets a word label from its checked price; the live price is one tap away on Amazon.
// priceRange / totalPrice stay in rooms.json for these labels, sorting and the budget picks filter.
// Our own Etsy pieces get a word label too; no price is ever shown.

/** Upper end of a price range like "$25-35" */
export function maxPrice(range: string | undefined): number {
  const nums = (range || "").match(/\d+(?:\.\d+)?/g);
  return nums ? Number(nums[nums.length - 1]) : Infinity;
}

/** Word label for one item: "Budget find" (up to ~$30), "Mid-range" (up to ~$100), "Investment piece" */
export function priceTier(range: string | undefined): string {
  const m = maxPrice(range);
  if (m <= 30) return "Budget find";
  if (m <= 100) return "Mid-range";
  return "Investment piece";
}

/** Label shown in place of a product's price: always a word label */
export function priceLabel(p: { priceRange?: string; store?: string }): string {
  return p.store === "etsy" ? "Handmade investment piece" : priceTier(p.priceRange); // never show a price (CLAUDE.md rule 1), Etsy included
}

type PricedItem = { priceRange?: string; store?: string };

/**
 * Word label for a whole room, from the AVERAGE price of its Amazon items (not the total, so a room
 * with more pieces does not look pricier). A room with one of our own Etsy pieces is always
 * "Investment look": the handmade sink costs far more than everything else in it.
 * "Budget-friendly look" (average up to ~$40), "Mid-range look" (up to ~$70), "Investment look".
 */
export function lookTier(items: PricedItem[] | undefined): string {
  if ((items || []).some((p) => p.store === "etsy")) return "Investment look";
  const prices = (items || []).map((p) => maxPrice(p.priceRange)).filter((n) => Number.isFinite(n));
  const avg = prices.length ? prices.reduce((x, y) => x + y, 0) / prices.length : Infinity;
  if (avg <= 40) return "Budget-friendly look";
  if (avg <= 70) return "Mid-range look";
  return "Investment look";
}

/** Short room label for small spaces (room cards): "Budget", "Mid-range", "Investment" */
export function lookShort(items: PricedItem[] | undefined): string {
  return lookTier(items).replace(/-friendly look$| look$/, "");
}
