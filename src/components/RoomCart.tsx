"use client";

import { useState } from "react";

import { cartUrl } from "@/lib/affiliate";
import { ProductImg } from "@/components/RoomImg";

export type CartItem = { number: number; name: string; asin: string; image?: string };

/** "Add all to cart" button plus a fold-out list to pick only some of the Amazon items.
 *  Amazon's documented cart form puts the chosen items in the shopper's cart under our tag.
 *  mode "gift": no add-all button, nothing pre-ticked, gift wording. */
export function RoomCart({
  items,
  allLabel = "",
  starter = [],
  mode = "room",
}: {
  items: CartItem[];
  allLabel?: string;
  starter?: string[];
  mode?: "room" | "gift";
}) {
  const gift = mode === "gift";
  const [picked, setPicked] = useState<Set<string>>(() => new Set(gift ? [] : items.map((i) => i.asin)));
  const chosen = items.filter((i) => picked.has(i.asin)).map((i) => i.asin);
  const toggle = (asin: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(asin)) next.delete(asin);
      else next.add(asin);
      return next;
    });
  const starterSet = starter.filter((a) => items.some((i) => i.asin === a)).slice(0, 3);

  return (
    <div className="mt-4 space-y-3">
      {!gift && (
        <a
          href={cartUrl(items.map((i) => i.asin))}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          data-cta="add_all_cart"
          className="block w-full text-center py-3 px-4 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
        >
          {allLabel}
        </a>
      )}
      {!gift && starterSet.length >= 2 && (
        <a
          href={cartUrl(starterSet)}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          data-cta="starter_cart"
          className="block w-full text-center py-2.5 px-4 rounded-full border border-accent text-ink font-semibold text-sm hover:bg-surface-2 transition-colors"
        >
          Start with the top {starterSet.length} budget picks
        </a>
      )}
      <details className="group rounded-xl border border-line bg-surface">
        <summary className="cursor-pointer list-none px-4 py-2.5 text-sm font-medium text-ink-2 hover:text-ink flex items-center justify-between">
          {gift ? "Pick gifts to add to your Amazon cart" : "Only want some pieces? Choose them"}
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
                <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
                  <input type="checkbox" className="accent-[var(--accent)] shrink-0" checked={picked.has(i.asin)} onChange={() => toggle(i.asin)} />
                  {i.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <ProductImg src={i.image} sizes="32px" alt="" width={32} height={32} loading="lazy" className="w-8 h-8 rounded-md object-contain bg-white border border-line shrink-0" />
                  )}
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
              data-cta={gift ? "gift_picker_cart" : "selected_cart"}
              className="mt-3 block w-full text-center py-2.5 px-4 rounded-full border border-accent text-ink font-semibold text-sm hover:bg-surface-2 transition-colors"
            >
              Add {chosen.length} selected {chosen.length === 1 ? (gift ? "gift" : "item") : gift ? "gifts" : "items"} to your Amazon cart
            </a>
          ) : (
            <p className="mt-3 text-sm text-muted">{gift ? "Tick the gifts you like." : "Tick at least one piece."}</p>
          )}
        </div>
      </details>
      <p className="text-xs text-muted leading-relaxed">
        {gift
          ? "Tip: adding gifts to your cart saves your list; check live prices and delivery dates on Amazon before you buy."
          : "Tip: add pieces to your Amazon cart now to save the look, then come back and decide later."}
      </p>
    </div>
  );
}
