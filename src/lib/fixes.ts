import fixes from "@/data/fixes.json";
import roomsData from "@/data/rooms.json";
import type { Product } from "@/components/ProductCard";
import { TOOL_TAG, withTag } from "@/lib/affiliate";

// "Renter & Small-Space Fixes" (src/data/fixes.json, launched 2026-12-15 from reports-private/ideas-research-2026-12-15.md).
// Problem-first lists: each pick solves one stated home problem, is an exact, live, in-stock 4.3+ Amazon ASIN
// (proved with agy_run.py amazon-proof, screenshots in room-queue/fixes/live/) and has a pure-white packshot in
// /images/products/fixes/. Product links use the guides tracking ID (TOOL_TAG), like the gift guides.
// `rooms`: slugs of our rooms that show a similar fix (the card links "Seen in: <room>").
type RawFix = {
  asin: string;
  name: string;
  problem: string;
  fit: string;
  description: string;
  image: string;
  priceRange: string;
  rooms?: string[];
};
export type FixList = {
  slug: string;
  title: string;
  seoTitle?: string; // page title for search/AI answers: shopper words + {count} + {year} (src/lib/seoTitle.ts)
  short: string;
  kicker: string;
  intro: string;
  board: string;
  published: string;
  modified?: string; // set when the list or its advice changes
  items: RawFix[];
  advice?: { title: string; items: string[] }; // buying advice under the picks
  more?: { lead: string; label: string; href: string }; // one next-step link under the advice
  faq?: { q: string; a: string }[]; // questions shoppers search, also FAQPage JSON-LD
  groups?: string[]; // quiz space ids (src/lib/groups.ts) this list helps; the quiz result links it
};
export type FixItem = Product & { problem: string; fit: string; rooms: { slug: string; title: string }[] };

export const FIX_LISTS: FixList[] = fixes as FixList[];
export const FIXES_PUBLISHED = "2026-12-15";

const ROOM_TITLES = new Map(roomsData.rooms.map((r) => [r.slug, r.title]));

export function fixItems(l: FixList): FixItem[] {
  return l.items.map((p, i) => ({
    number: i + 1,
    name: p.name,
    description: p.description,
    image: p.image,
    priceRange: p.priceRange,
    asin: p.asin,
    amazonUrl: withTag(`https://www.amazon.com/dp/${p.asin}`, TOOL_TAG),
    problem: p.problem,
    fit: p.fit,
    rooms: (p.rooms ?? []).filter((s) => ROOM_TITLES.has(s)).map((s) => ({ slug: s, title: ROOM_TITLES.get(s)! })),
  }));
}

export const fixShareImage = (slug?: string) => `/images/pins/fixes/${slug ?? "fixes"}.jpg`;
