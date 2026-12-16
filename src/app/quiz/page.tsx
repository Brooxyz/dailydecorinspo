import type { Metadata } from "next";
import roomsData from "@/data/rooms.json";
import palettes from "@/data/palettes.json";
import type { Product } from "@/components/ProductCard";
import { lookTier, maxPrice, priceTier } from "@/lib/price";
import { SITE_TAG } from "@/lib/affiliate";
import { groupOf, isSeasonal } from "@/lib/groups";
import { roomCode } from "@/lib/site";
import { categoryLabel } from "@/lib/categories";
import { RoomQuiz, type QuizRoom, type QuizLink } from "@/components/RoomQuiz";
import { FIX_LISTS } from "@/lib/fixes";
import { ROUNDUPS } from "@/lib/roundups";

// Theme moods from the room text (2026-12-16): Valentine's / Galentine's rooms and winter rooms get their own vibe
const themeMoods = (r: { title: string; subtitle?: string; tags?: string[] }) => {
  const t = `${r.title} ${r.subtitle ?? ""} ${(r.tags ?? []).join(" ")}`;
  return [...(/valentine|galentine|date night|romantic/i.test(t) ? ["romantic"] : []), ...(/winter|hot cocoa|snow/i.test(t) ? ["winter"] : [])];
};

export const metadata: Metadata = {
  title: "Find Your Amazon Room Style in 30 Seconds — Daily Decor Inspo",
  description: "Three quick questions (space, vibe, budget) and we match you with styled rooms you can shop piece by piece on Amazon.",
  alternates: { canonical: "/quiz/" },
};

export default function QuizPage() {
  const rooms: QuizRoom[] = roomsData.rooms.map((r) => ({
    slug: r.slug,
    title: r.title,
    image: r.roomImage,
    code: roomCode(r.slug),
    group: groupOf(r.category),
    // "festive" is not a palette mood: every Christmas / holiday room gets it, so new ones join the quiz on their own
    moods: [...((palettes as Record<string, { moods?: string[] }>)[r.slug]?.moods ?? []), ...(isSeasonal(r) ? ["festive"] : []), ...themeMoods(r)],
    tier: lookTier(r.products as Product[]),
    category: categoryLabel(r.category),
    // Shop-now pieces under each result (2026-12-08): in-stock Amazon items, room order, cheapest-first for budget answers
    pieces: (r.products as Product[])
      .map((p) => ({ p, asin: p.asin || p.amazonUrl?.match(/\/dp\/([A-Z0-9]{10})/)?.[1] || "" }))
      .filter(({ p, asin }) => p.store !== "etsy" && p.inStock !== false && asin)
      .map(({ p, asin }) => ({
        name: p.name,
        image: p.image,
        asin,
        href: `https://www.amazon.com/dp/${asin}?tag=${SITE_TAG}`,
        label: priceTier(p.priceRange),
        max: Number.isFinite(maxPrice(p.priceRange)) ? maxPrice(p.priceRange) : 9999,
        number: p.number,
      })),
  }));
  // "More for this space" under the result: fixes lists and budget picks for the chosen space (2026-12-16)
  const links: Record<string, QuizLink[]> = {};
  for (const l of FIX_LISTS) for (const g of l.groups ?? []) (links[g] ||= []).push({ href: `/fixes/${l.slug}/`, label: l.short });
  for (const r of ROUNDUPS)
    for (const g of new Set(r.categories.map(groupOf))) (links[g] ||= []).push({ href: `/picks/${r.slug}/`, label: r.title });
  return (
    <section className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Find your Amazon room style in 30 seconds</h1>
      <p className="text-ink-2 mt-3 leading-relaxed">Three quick taps and we&apos;ll show you the rooms that fit your space, vibe and budget.</p>
      {/* Disclosure above the first affiliate link (the result now has Amazon buttons) */}
      <p className="mt-3 text-xs text-ink-2">
        <strong>#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <div className="mt-8">
        <RoomQuiz rooms={rooms} links={links} />
      </div>
    </section>
  );
}
