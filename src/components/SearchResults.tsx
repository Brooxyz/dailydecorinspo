"use client";

import { useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { SITE_TAG, TOOL_TAG } from "@/lib/affiliate";
import type { Found, SearchItem } from "@/lib/search";

const FIRST = 8;

/** A search hit as a normal product card, with the tracking tag of the place it comes from */
export const asProduct = (p: SearchItem) => ({
  number: p.o ?? 0, name: p.n, shortName: p.s, facts: p.f, description: p.d ?? "", image: p.i, asin: p.a, tier: p.t,
  ...(p.e ? { store: "etsy" as const, shopUrl: p.e } : { amazonUrl: `https://www.amazon.com/dp/${p.a}?tag=${p.g ? TOOL_TAG : SITE_TAG}` }),
});

const link = "inline-flex items-center min-h-11 px-4 rounded-btn border border-line bg-surface text-sm font-semibold text-ink hover:border-muted transition-colors";

/** What was searched, and the lists and guides for it; with nothing found, the ways on */
export function SearchLinks({ found, query, pieceTypes }: { found: Found; query: string; pieceTypes: { slug: string; label: string }[] }) {
  const { items, links, rooms, shown, instead } = found;
  const none = !items.length && !rooms.length && !links.length;
  return (
    <div className="mt-6">
      <p role="status" className="text-ink-2">
        {none ? <>Nothing here matches &quot;{query.trim()}&quot; yet.</>
          : instead ? <>We don&apos;t have &quot;{instead}&quot; yet. These come closest.</>
          : shown ? <>Showing results for <strong className="text-ink">{shown}</strong>.</>
          : <>Results for <strong className="text-ink">{query.trim()}</strong></>}
      </p>
      {links.length > 0 && (
        <nav aria-label="Pages for this search" className="mt-3 flex flex-wrap gap-2">
          {links.map((l) => <a key={l.h} href={l.h} className={link}>{l.l}</a>)}
        </nav>
      )}
      {none && (
        <>
          <p className="mt-6 text-ink-2">Or go straight to a type of piece:</p>
          <nav aria-label="Shop by piece" className="mt-3 flex flex-wrap gap-2">
            {pieceTypes.map((t) => <a key={t.slug} href={`/finds/${t.slug}/`} className={link}>{t.label}</a>)}
          </nav>
          <p className="mt-6 text-ink-2">
            Planning a whole room? <a href="/room-planner/" className="text-ink underline underline-offset-4">Try the room planner</a>. Looking for a present?{" "}
            <a href="/gift-quiz/" className="text-ink underline underline-offset-4">Take the gift quiz</a>. Not sure of the size?{" "}
            <a href="/guides/" className="text-ink underline underline-offset-4">Open the size guides</a>.
          </p>
        </>
      )}
    </div>
  );
}

/** The pieces themselves, as normal product cards */
export function SearchPieces({ found, query, titles }: { found: Found; query: string; titles: Map<string, string> }) {
  const [all, setAll] = useState("");
  const { items } = found;
  if (!items.length) return null;
  const list = all === query ? items.slice(0, 48) : items.slice(0, FIRST);
  return (
        <section aria-labelledby="found-pieces" className="mt-8">
          <h3 id="found-pieces" className="font-display text-2xl text-ink">Pieces</h3>
          <p className="mt-2 text-sm text-muted">
            <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
          </p>
          <div data-cta="search_results" className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
            {list.map((p) => (
              <div key={p.i} className="flex flex-col gap-2">
                <ProductCard product={asProduct(p)} hideNumber stack gripTag={p.g ? TOOL_TAG : undefined} level={4} />
                {p.r && titles.has(p.r) && (
                  <a href={`/room/${p.r}/#product-${p.o}`} className="text-sm leading-snug line-clamp-2 text-ink-2 hover:text-ink underline underline-offset-2">
                    See it styled in: {titles.get(p.r)}
                  </a>
                )}
              </div>
            ))}
          </div>
          {all !== query && items.length > FIRST && (
            <button type="button" onClick={() => setAll(query)} className="mt-8 grid place-items-center w-full sm:w-auto min-h-12 px-8 rounded-btn border border-line bg-surface text-ink font-semibold hover:border-muted transition-colors cursor-pointer">
              Show more pieces
            </button>
          )}
        </section>
  );
}
