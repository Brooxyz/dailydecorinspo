import "server-only";
import raw from "@/data/rooms.json";
import type { Tier } from "@/lib/price";

// The rooms as the site may use them. rooms.json also keeps the price range and rating noted when a piece was checked
// (our tools need them); Amazon's rules do not let a site show or use them, so they stop here: pages and client code
// get `tier` (budget / mid / splurge) and `look` instead. "server-only" breaks the build if a client file imports this.

/** Upper end of a price range like "$25-35" */
export function maxPrice(range: string | undefined): number {
  const nums = (range || "").match(/\d+(?:\.\d+)?/g);
  return nums ? Number(nums[nums.length - 1]) : Infinity;
}

/** Up to ~$30 budget, up to ~$100 mid, above that splurge */
export const tierOf = (range: string | undefined): Tier => {
  const m = maxPrice(range);
  return m <= 30 ? "budget" : m <= 100 ? "mid" : "splurge";
};

type RawProduct = (typeof raw.rooms)[number]["products"][number];

/**
 * Word label for a whole room, from the AVERAGE price of its Amazon items (not the total, so a room with more pieces
 * does not look pricier). A room with one of our own Etsy pieces is always "Investment look": the handmade sink costs
 * far more than everything else in it.
 */
function lookOf(items: { priceRange?: string; store?: string }[]): string {
  if (items.some((p) => p.store === "etsy")) return "Investment look";
  const prices = items.map((p) => maxPrice(p.priceRange)).filter((n) => Number.isFinite(n));
  const avg = prices.length ? prices.reduce((x, y) => x + y, 0) / prices.length : Infinity;
  return avg <= 40 ? "Budget-friendly look" : avg <= 70 ? "Mid-range look" : "Investment look";
}

const MAX = new Map<string, number>(); // by packshot path, unique per room product
const clean = (p: RawProduct) => {
  const { priceRange, rating, ...rest } = p as RawProduct & { priceRange?: string; rating?: number | null };
  void rating;
  MAX.set(p.image, maxPrice(priceRange));
  return { ...rest, tier: tierOf(priceRange) };
};

export const roomsData = {
  rooms: raw.rooms.map((r) => {
    const { totalPrice, products, ...rest } = r;
    void totalPrice;
    return { ...rest, look: lookOf(products as RawProduct[]), products: (products as RawProduct[]).map(clean) };
  }),
};

export type Room = (typeof roomsData.rooms)[number];

/** Build-time only: for "lowest first" choices. Never pass the number on. */
export const checkedPrice = (image: string): number => MAX.get(image) ?? Infinity;

/** What a room card needs, so lists sent to the browser stay small */
export type CardRoom = ReturnType<typeof cardRoom>;
export const cardRoom = (r: Room) => ({
  id: r.id, slug: r.slug, title: r.title, subtitle: r.subtitle, category: r.category, roomImage: r.roomImage,
  createdAt: r.createdAt, tags: r.tags, look: r.look,
  products: r.products.slice(0, 3).map((p) => ({ number: p.number, image: p.image })),
});
