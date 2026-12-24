// Amazon tracking IDs by surface, so Associates reports show which part of the site sells.
// TOOL_TAG is used on product links inside guides, calculators, the palette checker and budget picks.
// It must exist in the Associates account before it is used: an unknown tag earns nothing.
// "dailydecorguide-20" was created in Associates Central (Manage Tracking IDs) on 2026-11-29.
export const SITE_TAG = "dailydecorins-20";
export const TOOL_TAG: string = "dailydecorguide-20";

// Channel tags: a visitor who arrives with ?src=<key> (the link in our TikTok / YouTube / Instagram bio)
// gets that channel's tag on every Amazon link for 24h (Amazon's own cookie window), so Associates reports
// show which social channel sells. ChannelTag.tsx applies it in the browser.
// Only list tags that already exist in Associates Central (Manage Tracking IDs): an unknown tag earns nothing.
// Created in Associates Central (Manage Tracking IDs) on 2026-11-30. Bio links: ?src=tiktok / ?src=youtube / ?src=instagram
export const CHANNEL_TAGS: Record<string, string> = {
  tiktok: "dailydecortt-20",
  youtube: "dailydecoryt-20",
  instagram: "dailydecorig-20",
  facebook: "dailydecorfb-20",
};

/** Re-tag a full amazon.com product URL; short amzn.to links carry their own tag and stay as they are */
export function withTag(url: string | undefined, tag: string = TOOL_TAG): string | undefined {
  if (!url || !/^https:\/\/www\.amazon\.com\//.test(url)) return url;
  const u = new URL(url);
  u.searchParams.set("tag", tag);
  return u.toString();
}

// dailydecorcart-20 = separate Associates tracking ID so cart-button sales show up on their own.
// ChannelTag.tsx swaps both tag params for a social channel's tag when the visitor came from a bio link.
export const CART_TAG = "dailydecorcart-20";

/** Amazon's documented add-to-cart form URL for several ASINs, one of each */
export function cartUrl(asins: string[], many: number[] = []): string {
  return (
    `https://www.amazon.com/gp/aws/cart/add.html?AssociateTag=${CART_TAG}&tag=${CART_TAG}&` +
    asins.map((a, i) => `ASIN.${i + 1}=${a}&Quantity.${i + 1}=${many[i] ?? 1}`).join("&")
  );
}

/** Amazon link for a product's in-stock backup pick (ChannelTag swaps the tag for social visitors) */
export function backupUrl(asin: string): string {
  return `https://www.amazon.com/dp/${asin}?tag=${SITE_TAG}`;
}
