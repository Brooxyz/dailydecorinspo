"use client";

import { useState } from "react";

import { cartUrl } from "@/lib/affiliate";

export type CartItem = { number: number; name: string; asin: string };

/** "Add all to cart" button plus a fold-out list to pick only some of the room's Amazon items.
 *  Amazon's documented cart form puts the chosen items in the shopper's cart under our tag. */
export function RoomCart({ items, allLabel }: { items: CartItem[]; allLabel: string }) {
  const [picked, setPicked] = useState<Set<string>>(() => new Set(items.map((i) => i.asin)));
  const chosen = items.filter((i) => picked.has(i.asin)).map((i) => i.asin);
  const toggle = (asin: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(asin)) next.delete(asin);
      else next.add(asin);
      return next;
    });

  return (
    <div className="mt-4 space-y-3">
      <a
        href={cartUrl(items.map((i) => i.asin))}
        target="_blank"
        rel="noopener noreferrer nofollow sponsored"
        className="block w-full text-center py-3 px-4 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
      >
        {allLabel}
      </a>
      <details className="group rounded-xl border border-line bg-surface">
        <summary className="cursor-pointer list-none px-4 py-2.5 text-sm font-medium text-ink-2 hover:text-ink flex items-center justify-between">
          Only want some pieces? Choose them
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="transition-transform group-open:rotate-180">
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="px-4 pb-4">
          <div className="flex gap-4 text-xs mb-2">
            <button type="button" className="underline underline-offset-2 text-ink-2 hover:text-ink" onClick={() => setPicked(new Set(items.map((i) => i.asin)))}>
              Select all
            </button>
            <button type="button" className="underline underline-offset-2 text-ink-2 hover:text-ink" onClick={() => setPicked(new Set())}>
              Clear
            </button>
          </div>
          <ul className="space-y-1.5">
            {items.map((i) => (
              <li key={i.asin}>
                <label className="flex items-start gap-2.5 text-sm text-ink cursor-pointer">
                  <input type="checkbox" className="mt-0.5 accent-[var(--accent)]" checked={picked.has(i.asin)} onChange={() => toggle(i.asin)} />
                  <span>
                    <span className="text-muted mr-1">{i.number}.</span>
                    {i.name}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          {chosen.length > 0 ? (
            <a
              href={cartUrl(chosen)}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="mt-3 block w-full text-center py-2.5 px-4 rounded-full border border-accent text-ink font-semibold text-sm hover:bg-surface-2 transition-colors"
            >
              Add {chosen.length} selected {chosen.length === 1 ? "item" : "items"} to your Amazon cart
            </a>
          ) : (
            <p className="mt-3 text-sm text-muted">Tick at least one piece.</p>
          )}
        </div>
      </details>
      <p className="text-xs text-muted leading-relaxed">
        Tip: add pieces to your Amazon cart now to save the look, then come back and decide later.
      </p>
    </div>
  );
}
