// Amazon tracking IDs by surface, so Associates reports show which part of the site sells.
// TOOL_TAG is used on product links inside guides, calculators, the palette checker and budget picks.
// It must exist in the Associates account before it is used: an unknown tag earns nothing.
// "dailydecorguide-20" was created in Associates Central (Manage Tracking IDs) on 2026-11-29.
export const SITE_TAG = "dailydecorins-20";
export const TOOL_TAG: string = "dailydecorguide-20";

/** Re-tag a full amazon.com product URL; short amzn.to links carry their own tag and stay as they are */
export function withTag(url: string | undefined, tag: string = TOOL_TAG): string | undefined {
  if (!url || !/^https:\/\/www\.amazon\.com\//.test(url)) return url;
  const u = new URL(url);
  u.searchParams.set("tag", tag);
  return u.toString();
}
