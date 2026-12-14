// One place for the site's own address. A move to a custom domain only needs this value
// (or NEXT_PUBLIC_SITE_URL at build time) to change: metadata, canonical URLs, sitemap, robots
// and JSON-LD all read it.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://thedailydecorinspo.com").replace(/\/$/, "");

/** Short room code from the slug's trailing number: "cozy-sage-coffee-bar-10" -> "10" (used by /r/10 links) */
export function roomCode(slug: string): string {
  return slug.match(/-(\d+)$/)?.[1] ?? "";
}

/** Our social profiles (header, footer and /links read these) */
export const SOCIAL_LINKS = [
  { name: "Pinterest", href: "https://pinterest.com/dailydecorinspo_" },
  { name: "Instagram", href: "https://www.instagram.com/dailydecorinspo0/" },
  { name: "TikTok", href: "https://www.tiktok.com/@dailydecorinspoo" },
  { name: "YouTube", href: "https://www.youtube.com/@dailydecorinspo" },
  { name: "Facebook", href: "https://www.facebook.com/dailydecorinspo0/" },
] as const;

/** Google Analytics 4 measurement ID (public, it is in every page's HTML anyway). Empty = GA off. */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-7JZ6J4VTKK";
