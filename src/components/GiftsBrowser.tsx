"use client";

import { useState } from "react";
import type { GiftGuide, GiftItem } from "@/lib/gifts";
import { priceTier } from "@/lib/price";

// Persona tabs over the gift guides. "Budget finds" lists single picks (budget label) across all guides.
const TABS: { id: string; label: string; slugs?: string[] }[] = [
  { id: "all", label: "All" },
  { id: "homebody", label: "Cozy Homebody", slugs: ["cozy-gifts", "cozy-stocking-stuffers", "gifts-for-book-lovers", "self-care-gifts"] },
  { id: "wfh", label: "WFH Minimalist", slugs: ["desk-and-dorm-gifts"] },
  { id: "housewarming", label: "Housewarming", slugs: ["housewarming-gifts", "christmas-decor-gifts"] },
  { id: "kitchen", label: "Kitchen & Coffee", slugs: ["gifts-for-the-home-cook"] },
  { id: "budget", label: "Budget Finds" },
];

function GuideCard({ g }: { g: GiftGuide }) {
  return (
    <a href={`/gifts/${g.slug}/`} className="group rounded-2xl border border-line bg-surface p-4 hover:border-muted transition-colors">
      <div className="grid grid-cols-3 gap-2">
        {g.items.slice(0, 3).map((p) => (
          <div key={p.asin ?? p.name} className="aspect-square rounded-xl bg-well overflow-hidden">
            <img src={p.image} alt="" loading="lazy" className="w-full h-full object-contain p-2 mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300" />
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold text-sage">{g.kicker}</p>
      <p className="font-display text-xl text-ink leading-snug mt-1">{g.title}</p>
      <p className="text-sm text-ink-2 mt-2">{g.items.length} picks</p>
    </a>
  );
}

export function GiftsBrowser({ guides, budget }: { guides: GiftGuide[]; budget: (GiftItem & { guide: string })[] }) {
  const [tab, setTab] = useState("all");
  const current = TABS.find((t) => t.id === tab)!;
  const person = guides.filter((g) => g.group === "person");
  const type = guides.filter((g) => g.group === "type");
  const grid = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-4";

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter gift guides">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
              tab === t.id ? "bg-accent text-accent-ink border-accent" : "bg-surface text-ink-2 border-line hover:text-ink hover:border-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "all" && (
        <>
          <h2 className="font-display text-2xl text-ink mt-10">Gifts by person</h2>
          <div className={grid}>{person.map((g) => <GuideCard key={g.slug} g={g} />)}</div>
          <h2 className="font-display text-2xl text-ink mt-12">Stocking stuffers, housewarming and decor</h2>
          <div className={grid}>{type.map((g) => <GuideCard key={g.slug} g={g} />)}</div>
        </>
      )}

      {current.slugs && (
        <div className={`${grid} mt-8`}>
          {guides.filter((g) => current.slugs!.includes(g.slug)).map((g) => <GuideCard key={g.slug} g={g} />)}
        </div>
      )}

      {tab === "budget" && (
        <div data-cta="budget_finds" className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {budget.map((p) => (
            <div key={`${p.guide}-${p.image}`} className="rounded-2xl border border-line bg-surface p-3 flex flex-col">
              <div className="aspect-square rounded-xl bg-well overflow-hidden">
                <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-contain p-3 mix-blend-multiply" />
              </div>
              <p className="mt-3 text-sm font-semibold text-ink leading-snug line-clamp-2">{p.name}</p>
              <p className="text-xs text-ink-2 mt-1">{priceTier(p.priceRange)}</p>
              <a
                href={p.amazonUrl}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                className="mt-auto pt-3 text-xs font-semibold text-accent underline underline-offset-2"
              >
                See photos & price on Amazon
              </a>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
