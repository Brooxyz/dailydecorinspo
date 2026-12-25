// Amazon Associates policy: a site may only show Amazon prices and may only use customer ratings that come from
// Amazon's API or an Amazon-served link. Ours are typed by hand, so they never leave the build:
// lib/catalog.ts turns each checked price into one of three levels, and only that level reaches a page or a script.
// This file is safe for client components; it knows levels and words, never numbers.

export type Tier = "budget" | "mid" | "splurge";

const TIER: Record<Tier, string> = { budget: "Budget find", mid: "Mid-range", splurge: "Investment piece" };

/** Word label for one item */
export const priceTier = (tier: Tier | undefined): string => (tier ? TIER[tier] : "");

/** Label shown in place of a product's price: always a word label (our own Etsy pieces included) */
export const priceLabel = (p: { tier?: Tier; store?: string }): string =>
  p.store === "etsy" ? "Handmade investment piece" : priceTier(p.tier);

/** Short room label for small spaces (room cards): "Budget", "Mid-range", "Investment" */
export const lookShort = (look: string): string => look.replace(/-friendly look$| look$/, "");
