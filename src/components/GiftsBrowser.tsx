"use client";

import { useState } from "react";
import type { GiftItem } from "@/lib/gifts";
import { priceTier } from "@/lib/price";
import { ProductImg } from "@/components/RoomImg";

// Budget finds on /gifts/: the first 8 show, the rest open with one tap.
export function BudgetGifts({ items }: { items: (GiftItem & { guide: string })[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, 8);
  return (
    <>
      <div data-cta="budget_finds" className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5 gap-x-3 gap-y-8 sm:gap-x-6">
        {shown.map((p) => (
          <a
            key={`${p.guide}-${p.image}`}
            href={p.amazonUrl}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            className="group flex flex-col"
          >
            <div className="aspect-square bg-well overflow-hidden">
              <ProductImg src={p.image} sizes="(min-width: 1024px) 260px, 45vw" alt={p.name} loading="lazy" className="w-full h-full object-contain p-3 mix-blend-multiply" />
            </div>
            <span className="mt-2.5 text-sm font-semibold text-ink leading-snug line-clamp-3">{p.name}</span>
            <span className="text-xs text-ink-2 mt-1">{priceTier(p.priceRange)}</span>
            <span className="mt-auto pt-2">
              <span className="grid place-items-center min-h-11 px-2 text-center rounded-btn bg-accent text-accent-ink text-[0.8125rem] sm:text-sm font-semibold leading-tight group-hover:bg-accent-hover transition-colors">Check price on Amazon</span>
            </span>
          </a>
        ))}
      </div>
      {items.length > 8 && (
        <button
          type="button"
          onClick={() => setAll(!all)}
          aria-expanded={all}
          className="mt-5 px-5 py-2.5 rounded-btn border border-line bg-surface text-sm font-semibold text-ink hover:border-muted transition-colors"
        >
          {all ? "Show fewer" : "Show all budget finds"}
        </button>
      )}
    </>
  );
}
