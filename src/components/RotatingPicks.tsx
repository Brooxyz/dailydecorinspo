"use client";

import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { daySeed, loadSeen, markSeen, pickFresh, seeded } from "@/lib/rotate";
import { track } from "@/lib/analytics";

export type { RotItem } from "@/lib/rotate";
import type { RotItem } from "@/lib/rotate";

/**
 * A small rotating product strip (2026-12-16): "More gift ideas" on gift guides, "Fresh picks today" on the home page.
 * The static HTML holds the first `count` items of the pool (no JS, no empty box). After hydration the same slots get
 * a new draw, so nothing shifts: mode "fresh" prefers items this browser has not seen; mode "daily" is one draw per
 * calendar day. Card links keep the tag the page passes in (`amazonUrl` is already tagged).
 */
export function RotatingPicks({
  pool,
  count = 4,
  mode = "fresh",
  where,
  gripTag,
}: {
  pool: RotItem[];
  count?: number;
  mode?: "fresh" | "daily";
  where: string;
  gripTag?: string;
}) {
  const id = (p: RotItem) => p.asin || p.image;
  const [items, setItems] = useState<RotItem[]>(() => pool.slice(0, count));
  const [round, setRound] = useState(0);

  useEffect(() => {
    const rand = mode === "daily" && round === 0 ? seeded(daySeed()) : Math.random;
    const seen = mode === "daily" && round === 0 ? new Set<string>() : loadSeen();
    const next = pickFresh(pool, count, id, seen, rand);
    setItems(next);
    markSeen(next.map(id));
  }, [round]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6">
        {items.map((p, i) => (
          <div key={id(p)} className="flex flex-col gap-2 min-w-0">
            <ProductCard product={{ ...p, number: i + 1 }} gripTag={gripTag} hideNumber stack noId />
            {!p.roomSlug ? <span className="min-h-8" /> : (
              <a href={`/room/${p.roomSlug}/`} className="text-xs leading-4 min-h-8 line-clamp-2 text-ink-2 hover:text-ink underline underline-offset-2">
                See it styled in: {p.roomTitle}
              </a>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => { setRound((n) => n + 1); track("picks_shuffle", { where }); }}
        className="mt-5 rounded-btn border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-muted"
      >
        Show me different picks
      </button>
    </div>
  );
}
