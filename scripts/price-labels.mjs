// Same labels as src/lib/price.ts, for pin / video / carousel scripts (Etsy pieces: short "Investment piece" here,
// "Handmade investment piece" on the site, because the pin badge is narrow).
// Amazon Associates policy: Amazon prices and star ratings may only come from Amazon's API, so no
// pin, video or caption shows them. Every item gets a word label, our own Etsy pieces included.

export const maxPrice = (range) => {
  const nums = String(range || '').match(/\d+(?:\.\d+)?/g);
  return nums ? Number(nums[nums.length - 1]) : Infinity;
};

/** "Budget find" (up to ~$30), "Mid-range" (up to ~$100), "Investment piece" */
export const priceTier = (range) => {
  const m = maxPrice(range);
  return m <= 30 ? 'Budget find' : m <= 100 ? 'Mid-range' : 'Investment piece';
};

/** Shown where a price used to be: always a word label (Etsy prices go stale too, seen 2026-12-23) */
export const priceLabel = (p) => (p.store === 'etsy' ? 'Investment piece' : priceTier(p.priceRange));

/** Room label from the AVERAGE price of its Amazon items (same rule as src/lib/price.ts):
 *  "Budget-friendly look" (avg up to ~$40), "Mid-range look" (up to ~$70), "Investment look" (also every room with an Etsy piece) */
export const lookTier = (items) => {
  if ((items || []).some((p) => p.store === 'etsy')) return 'Investment look';
  const prices = (items || []).map((p) => maxPrice(p.priceRange)).filter(Number.isFinite);
  const avg = prices.length ? prices.reduce((x, y) => x + y, 0) / prices.length : Infinity;
  return avg <= 40 ? 'Budget-friendly look' : avg <= 70 ? 'Mid-range look' : 'Investment look';
};

/** "a budget-friendly look" / "an investment look" */
export const aLook = (items) => {
  const l = lookTier(items).toLowerCase();
  return (/^[aeiou]/.test(l) ? 'an ' : 'a ') + l;
};
