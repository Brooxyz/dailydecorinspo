"use client";

import { useState } from "react";
import { ROOM_GROUPS } from "@/lib/groups";
import { ProductImg } from "@/components/RoomImg";
import { FilterPill } from "@/components/FindsFilter";

export type BudgetFind = { key: string; name: string; image: string; url: string; group: string; type: string; roomSlug: string; roomTitle: string; roomNumber: number };

const STEP = 24;

/** Budget finds from every room, by room group and by type of piece. Every card is in the page's HTML: the ones past the
 *  first 24 are only hidden until "Show more", so search engines see all links; without JavaScript nothing is hidden. */
export function BudgetFindsGrid({ items, types }: { items: BudgetFind[]; types: { slug: string; label: string }[] }) {
  const [group, setGroup] = useState("all");
  const [type, setType] = useState("all");
  const [limit, setLimit] = useState(STEP);
  const inGroup = (i: BudgetFind, g: string) => g === "all" || i.group === g;
  const inType = (i: BudgetFind, t: string) => t === "all" || i.type === t;
  const tabs = ROOM_GROUPS.filter((g) => group === g.id || items.some((i) => i.group === g.id && inType(i, type)));
  const kinds = types.filter((t) => type === t.slug || items.some((i) => i.type === t.slug && inGroup(i, group)));
  const match = items.filter((i) => inGroup(i, group) && inType(i, type));
  const order = new Map(match.map((i, n) => [i.key, n]));
  const pick = (g: string, t: string) => { setGroup(g); setType(t); setLimit(STEP); };
  return (
    <>
      <div className="chip-row mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by room type">
        <FilterPill active={group === "all"} onClick={() => pick("all", type)} label="All rooms" />
        {tabs.map((t) => <FilterPill key={t.id} active={group === t.id} onClick={() => pick(t.id, type)} label={t.label} />)}
      </div>
      <div className="chip-row mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by type of piece">
        <FilterPill active={type === "all"} onClick={() => pick(group, "all")} label="All pieces" />
        {kinds.map((t) => <FilterPill key={t.slug} active={type === t.slug} onClick={() => pick(group, t.slug)} label={t.label} />)}
      </div>
      <p className="sr-only" aria-live="polite">Showing {Math.min(limit, match.length)} of {match.length} budget finds</p>
      <noscript><style>{"[data-more]{display:flex!important}[data-more-button]{display:none!important}"}</style></noscript>
      <div data-cta="budget_finds" className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5 gap-x-3 gap-y-8 sm:gap-x-6">
        {items.map((p) => {
          const n = order.get(p.key);
          const off = n === undefined || n >= limit;
          return (
            <div key={p.key} data-more={off || undefined} className={off ? "hidden flex-col" : "flex flex-col"} data-asin={p.url.match(/\/dp\/([A-Z0-9]{10})/)?.[1]}>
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
          );
        })}
      </div>
      {match.length > limit && (
        <button type="button" data-more-button onClick={() => setLimit(limit + STEP)} className="mt-8 grid place-items-center w-full sm:w-auto min-h-12 px-8 rounded-btn border border-line bg-surface text-ink font-semibold hover:border-muted transition-colors cursor-pointer">
          Show more budget finds
        </button>
      )}
    </>
  );
}
