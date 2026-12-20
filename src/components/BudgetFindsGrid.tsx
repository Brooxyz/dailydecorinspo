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
            className={`min-h-11 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
              group === t.id ? "bg-accent text-accent-ink border-accent" : "bg-surface text-ink-2 border-line hover:text-ink hover:border-muted"
            }`}
          >
            {t.label}
            <span className="sr-only">,</span>
            <span className="ml-1.5 text-xs opacity-75">{t.id === "all" ? items.length : items.filter((i) => i.group === t.id).length}</span>
          </button>
        ))}
      </div>
      <div data-cta="budget_finds" className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5 gap-4 sm:gap-6">
        {shown.map((p) => (
          <div key={p.key} className="rounded-2xl border border-line bg-surface p-3 flex flex-col" data-asin={p.url.match(/\/dp\/([A-Z0-9]{10})/)?.[1]}>
            <a href={p.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="block aspect-square rounded-xl bg-well overflow-hidden">
              <ProductImg src={p.image} sizes="(min-width: 1024px) 260px, 45vw" alt={p.name} loading="lazy" className="w-full h-full object-contain p-3 mix-blend-multiply" />
            </a>
            <p className="mt-3 text-sm font-semibold text-ink leading-snug line-clamp-2">{p.name}</p>
            <a href={`/room/${p.roomSlug}/#product-${p.roomNumber}`} className="mt-0.5 py-1 text-xs text-muted hover:text-ink line-clamp-1">
              From {p.roomTitle}
            </a>
            <div className="mt-auto pt-3 flex items-center justify-between gap-2">
              <span className="text-xs text-ink-2">Budget find</span>
              <a href={p.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="text-xs font-semibold text-accent underline underline-offset-2">
                Check price on Amazon
              </a>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
