// One place for the site's own address. A move to a custom domain only needs this value
// (or NEXT_PUBLIC_SITE_URL at build time) to change: metadata, canonical URLs, sitemap, robots
// and JSON-LD all read it.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://thedailydecorinspo.com").replace(/\/$/, "");

/** Short room code from the slug's trailing number: "cozy-sage-coffee-bar-10" -> "10" (used by /r/10 links) */
export function roomCode(slug: string): string {
  return slug.match(/-(\d+)$/)?.[1] ?? "";
}

/** Our social profiles, in the order they are shown (footer, phone menu, /about/, /links/ and the structured data read these) */
export const SOCIAL_LINKS = [
  { name: "Pinterest", href: "https://pinterest.com/dailydecorinspo_" },
  { name: "Instagram", href: "https://www.instagram.com/dailydecorinspo0/" },
  { name: "YouTube", href: "https://www.youtube.com/@dailydecorinspo" },
  { name: "Facebook", href: "https://www.facebook.com/dailydecorinspo0/" },
  { name: "TikTok", href: "https://www.tiktok.com/@dailydecorinspoo" },
  { name: "Threads", href: "https://www.threads.com/@dailydecorinspo0" },
] as const;

/** Google Analytics 4 measurement ID (public, it is in every page's HTML anyway). Empty = GA off. */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-7JZ6J4VTKK";

/** <title> with the site name only when it still fits Google's ~60-character title display (item 4,
 *  reports-private/iyilestirme-listesi-2026-12-20.md); the page's own words come first and are never cut. */
export function seoTitle(title: string, sep = " — ", extra = ""): string {
  // `extra` ("(Amazon Finds)", "(14 Picks)") only while Google still shows it whole
  if (extra && `${title} ${extra}`.length <= 60) title = `${title} ${extra}`;
  const full = `${title}${sep}Daily Decor Inspo`;
  return full.length <= 60 ? full : title;
}

/** Meta description cut at a word boundary to ~155 characters (Google shows about that much). */
export function metaDescription(text: string, max = 155): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}…`;
}
