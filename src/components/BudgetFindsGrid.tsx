"use client";

import { useState } from "react";
import { ROOM_GROUPS } from "@/lib/groups";
import { ProductImg } from "@/components/RoomImg";

export type BudgetFind = { key: string; name: string; image: string; url: string; group: string; roomSlug: string; roomTitle: string; roomNumber: number };

/** Budget finds from every room, filterable by room group (client-side, static export friendly) */
export function BudgetFindsGrid({ items }: { items: BudgetFind[] }) {
  const [group, setGroup] = useState("all");
  const tabs = [{ id: "all", label: "All" }, ...ROOM_GROUPS.filter((g) => items.some((i) => i.group === g.id))];
  const shown = group === "all" ? items : items.filter((i) => i.group === group);
  return (
    <>
      <div className="chip-row mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by room type">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={group === t.id}
            onClick={() => setGroup(t.id)}
            className={`min-h-11 px-4 py-2 rounded-btn text-sm font-medium border transition-colors ${
              group === t.id ? "bg-ink text-canvas border-ink" : "bg-surface text-ink-2 border-line hover:text-ink hover:border-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div data-cta="budget_finds" className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5 gap-x-3 gap-y-8 sm:gap-x-6">
        {shown.map((p) => (
          <div key={p.key} className="flex flex-col" data-asin={p.url.match(/\/dp\/([A-Z0-9]{10})/)?.[1]}>
            <a href={p.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="block aspect-square bg-well overflow-hidden">
              <ProductImg src={p.image} sizes="(min-width: 1024px) 260px, 45vw" alt={p.name} loading="lazy" className="w-full h-full object-contain p-3 mix-blend-multiply" />
            </a>
            <p className="mt-3 text-sm font-semibold text-ink leading-snug line-clamp-3">{p.name}</p>
            <a href={`/room/${p.roomSlug}/#product-${p.roomNumber}`} className="mt-0.5 py-1 block text-xs text-muted hover:text-ink">
              <span className="line-clamp-1">From {p.roomTitle}</span>
            </a>
            <div className="mt-auto pt-1">
              <p className="text-xs text-ink-2">Budget find</p>
              <a href={p.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="mt-2 grid place-items-center min-h-11 px-2 text-center rounded-btn bg-accent text-accent-ink text-[0.8125rem] sm:text-sm font-semibold leading-tight hover:bg-accent-hover transition-colors">
                Check price on Amazon
              </a>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
