import type { Metadata } from "next";
import { roomsData } from "@/lib/catalog";
import type { Product } from "@/components/ProductCard";
import { liveFindTypes, typeOf } from "@/lib/finds";
import { groupOf } from "@/lib/groups";
import { BudgetFindsGrid, type BudgetFind } from "@/components/BudgetFindsGrid";
import { Related } from "@/components/Related";

export const metadata: Metadata = {
  title: "Budget Home Decor Finds on Amazon (From Our Styled Rooms)",
  description:
    "Every budget-friendly piece from our styled rooms in one place: Amazon finds for bedrooms, kitchens, bathrooms, reading nooks and more, each checked by hand.",
  alternates: { canonical: "/budget-finds/" },
};

export default function BudgetFindsPage() {
  // Amazon pieces labelled "Budget find" (in stock), newest rooms first, each product once
  const seen = new Set<string>();
  const items: BudgetFind[] = [...roomsData.rooms]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .flatMap((r) =>
      (r.products as Product[])
        .filter((p) => p.store !== "etsy" && p.inStock !== false && p.amazonUrl && p.tier === "budget")
        .map((p) => ({
          key: `${r.slug}-${p.number}`,
          name: p.name,
          image: p.image,
          url: p.amazonUrl!,
          group: groupOf(r.category),
          type: typeOf(p.name) ?? "",
          roomSlug: r.slug,
          roomTitle: r.title,
          roomNumber: p.number,
        }))
    )
    .filter((i) => !seen.has(i.image) && (seen.add(i.image), true));

  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Budget finds from our rooms</h1>
      <p className="text-ink-2 mt-3 max-w-2xl md:max-w-[34rem] leading-relaxed">
        The most affordable pieces from every room we styled, in one place. Each one is the exact item shown in its room,
        checked by hand; tap through for today&apos;s price on Amazon or see it styled in the room.
      </p>
      {/* Disclosure above the first affiliate link (site audit 2026-12-08) */}
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <BudgetFindsGrid items={items} types={liveFindTypes().map(({ slug, label }) => ({ slug, label }))} />
      <Related path="/budget-finds/" />
      <p className="mt-10 text-xs text-ink-2">
        <strong>#ad</strong> As an Amazon Associate, I earn from qualifying purchases.{" "}
        <a href="/disclosure/" className="underline underline-offset-2">Disclosure</a>
      </p>
    </section>
  );
}
