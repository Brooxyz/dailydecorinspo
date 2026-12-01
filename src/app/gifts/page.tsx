import { GIFT_GUIDES, giftItems } from "@/lib/gifts";
import { GiftsBrowser } from "@/components/GiftsBrowser";
import { priceTier } from "@/lib/price";

export const metadata = {
  title: "Christmas Gift Guides — Daily Decor Inspo",
  description:
    "Cozy Christmas gift ideas for everyone on your list: home cooks, coffee and book lovers, new parents, kids, students, plus stocking stuffers and housewarming gifts.",
  alternates: { canonical: "/gifts/" },
};

export default function GiftsIndex() {
  // Budget tab: every "Budget find" pick across the guides, each product once
  const seen = new Set<string>();
  const budget = GIFT_GUIDES.flatMap((g) => giftItems(g).map((p) => ({ ...p, guide: g.slug })))
    .filter((p) => priceTier(p.priceRange) === "Budget find" && !seen.has(p.image) && (seen.add(p.image), true));
  return (
    <section className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Christmas gift guides</h1>
      <p className="text-ink-2 mt-3 max-w-2xl leading-relaxed">
        Gifts people actually keep: Amazon best-sellers and favorite pieces from the rooms we styled, each checked in stock,
        in the exact version shown.
      </p>

      <GiftsBrowser guides={GIFT_GUIDES} budget={budget} />

      <p className="mt-10 text-xs text-ink-2">
        <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases.
      </p>
    </section>
  );
}
