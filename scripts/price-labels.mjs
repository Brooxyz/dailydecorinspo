// Same labels as src/lib/price.ts, for pin / video / carousel scripts.
// Amazon Associates policy: Amazon prices and star ratings may only come from Amazon's API, so no
// pin, video or caption shows them. Items get a word label; our own Etsy pieces may keep their price.

export const maxPrice = (range) => {
  const nums = String(range || '').match(/\d+(?:\.\d+)?/g);
  return nums ? Number(nums[nums.length - 1]) : Infinity;
};

/** "Budget find" (up to ~$30), "Mid-range" (up to ~$100), "Investment piece" */
export const priceTier = (range) => {
  const m = maxPrice(range);
  return m <= 30 ? 'Budget find' : m <= 100 ? 'Mid-range' : 'Investment piece';
};

/** Shown where a price used to be: Etsy keeps its own price, Amazon items get a word label */
export const priceLabel = (p) => (p.store === 'etsy' ? p.priceRange || '' : priceTier(p.priceRange));

/** "Budget-friendly look" (up to ~$300), "Mid-range look" (up to ~$600), "Investment look" */
export const lookTier = (total) => {
  const m = maxPrice(total);
  return m <= 300 ? 'Budget-friendly look' : m <= 600 ? 'Mid-range look' : 'Investment look';
};
