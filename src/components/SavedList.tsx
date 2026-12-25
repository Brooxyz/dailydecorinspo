"use client";

import { RoomCard } from "@/components/RoomCard";
import { ProductCard } from "@/components/ProductCard";
import { asProduct } from "@/components/SearchResults";
import type { CardRoom } from "@/lib/catalog";
import { useSearch } from "@/lib/useSearch";
import type { SearchItem } from "@/lib/search";
import { KeepHandy } from "@/components/KeepHandy";
import { EmailSignup } from "@/components/EmailSignup";
import { useEffect, useRef, useState } from "react";
import { useSaved, mergeSaved, type Saved } from "@/lib/visitor";
import { encodeSaved, decodeSaved, isShared } from "@/lib/shareList";
import { SITE_URL } from "@/lib/site";
import { track } from "@/lib/analytics";
import { cartUrl } from "@/lib/affiliate";

/** Copy / share the list as a link, so it survives leaving an in-app browser (Pinterest, Instagram, TikTok). */
function ShareListBar({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), []);
  const url = `${SITE_URL}/saved/?${code}`;

  useEffect(() => {
    if (manual) inputRef.current?.select();
  }, [manual]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setManual(false);
      setTimeout(() => setCopied(false), 2500);
      track("share_list", { method: "copy" });
    } catch {
      setManual(true);
    }
  };
  const share = async () => {
    try {
      await navigator.share({ title: "My Daily Decor Inspo list", url });
      track("share_list", { method: "share" });
    } catch {
      /* dismissed */
    }
  };
  const btn = "inline-flex items-center justify-center min-h-11 px-5 rounded-btn border border-line bg-surface text-sm font-semibold text-ink hover:border-muted transition-colors";
  return (
    <div className="panel p-5 max-w-xl">
      <p className="text-sm text-ink-2 leading-relaxed">
        Saved items live only in this browser. Copy a link to your list to open it anywhere, or send it to yourself.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={copy} className={btn} aria-live="polite">
          {copied ? "Link copied" : "Copy link to my list"}
        </button>
        {canShare && (
          <button type="button" onClick={share} className={btn}>
            Share / send to myself
          </button>
        )}
      </div>
      {manual && (
        <div className="mt-3">
          <label htmlFor="saved-link" className="text-xs text-muted">Copy this link:</label>
          <input id="saved-link" ref={inputRef} readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 text-base sm:text-xs text-ink" />
        </div>
      )}
    </div>
  );
}

export function SavedList({ rooms }: { rooms: CardRoom[] }) {
  const own = useSaved();
  // Pieces are looked up in the search index, which knows every piece with a heart: rooms, fixes, gifts, room planner
  const [link, setLink] = useState(false);
  const { data, failed } = useSearch(!!own?.products.length || link);
  const items: SearchItem[] = data?.index.items ?? [];
  // A shared list arrives as /saved/?r=..&p=..; read client-side because the page is a static export
  const [shared, setShared] = useState<Saved | null>(null);
  const [merged, setMerged] = useState(false);
  useEffect(() => {
    setLink(isShared(window.location.search));
  }, []);
  useEffect(() => {
    if (data && link) setShared(decodeSaved(window.location.search, rooms, data.index.items));
  }, [data, link, rooms]);
  if (!own || (!data && !failed && (link || own.products.length > 0))) return <div className="min-h-[40vh]" />;
  const saved = shared ?? own;

  const leaveShared = () => {
    window.history.replaceState(null, "", "/saved/");
    setShared(null);
  };
  const saveShared = () => {
    if (!shared) return;
    mergeSaved(shared);
    track("save_shared_list", { rooms: shared.rooms.length, products: shared.products.length });
    setMerged(true);
    leaveShared();
  };

  const savedRooms = saved.rooms.map((s) => rooms.find((r) => r.slug === s)).filter((r) => r !== undefined);
  const savedProducts = saved.products
    .map((img) => items.find((x) => x.i === img))
    .filter((x) => x !== undefined)
    .map((x) => ({ p: asProduct(x), room: rooms.find((r) => r.slug === x.r) }));

  if (!savedRooms.length && !savedProducts.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface-2 p-8 sm:p-12 text-center max-w-xl mx-auto">
        <p className="font-display text-2xl text-ink">Nothing saved yet</p>
        <p className="mt-3 text-ink-2 leading-relaxed">
          Tap the heart on any room or product to keep it here, then come back when you are ready to shop.
        </p>
        <a href="/#rooms" className="mt-6 inline-block px-6 py-3 rounded-btn bg-ink text-canvas font-semibold text-sm hover:bg-ink-2 transition-colors">
          Browse the rooms
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-14">
      {shared ? (
        <div className="panel p-5 max-w-xl">
          <p className="text-sm text-ink-2 leading-relaxed">You are viewing a list someone shared. It is read-only until you save it.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={saveShared} className="inline-flex items-center min-h-11 px-5 rounded-btn bg-ink text-canvas text-sm font-semibold hover:bg-ink-2 transition-colors">
              Save these to this browser
            </button>
            <button type="button" onClick={leaveShared} className="inline-flex items-center min-h-11 px-5 rounded-btn border border-line bg-surface text-sm font-semibold text-ink hover:border-muted transition-colors">
              View my own list
            </button>
          </div>
        </div>
      ) : (
        merged && <p role="status" className="text-sm font-semibold text-ink">Saved to this browser.</p>
      )}
      {/* FTC: one disclosure above every saved link and the cart button (round 2) */}
      <p className="text-xs text-ink-2">
        <strong>#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      {savedRooms.length > 0 && (
        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink mb-5">Rooms</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-8 sm:gap-x-6">
            {savedRooms.map((r) => <RoomCard key={r.slug} room={r} />)}
          </div>
        </section>
      )}
      {savedProducts.length > 0 && (
        <section>
          {(() => {
            // Every saved Amazon piece that is in stock, in one Amazon cart (dailydecorcart-20; ChannelTag
            // swaps in a social channel's tag for visitors who came from a bio link)
            const asins = [
              ...new Set(
                savedProducts
                  .map(({ p }) => p.asin)
                  .filter((a): a is string => Boolean(a))
              ),
            ];
            if (!asins.length) return null;
            return (
              <div data-cta="saved_multi_cart" className="mb-8 panel p-5 max-w-xl">
                <a
                  href={cartUrl(asins)}
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  className="block w-full text-center py-3 px-4 rounded-btn bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
                >
                  Add all saved items to Amazon cart ({asins.length} {asins.length === 1 ? "item" : "items"})
                </a>
                <p className="mt-2 text-xs text-muted leading-relaxed">
                  Tip: add your saved picks to your Amazon cart to keep them in one place and decide later.
                </p>
              </div>
            );
          })()}
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink mb-5">Pieces</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {savedProducts.map(({ p, room }) => (
              <div key={p.image} className="flex flex-col gap-2">
                <ProductCard product={p} hideNumber stack />
                {room && (
                  <a href={`/room/${room.slug}/#product-${p.number}`} className="py-1 text-sm text-ink-2 hover:text-ink underline underline-offset-2">
                    From {room.title}
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      {/* The list first, then how to keep it (2026-12-25: the box used to push a saved room off a short phone screen) */}
      {!shared && <ShareListBar code={encodeSaved(own, rooms, items)} />}
      <div className="panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-ink-2 text-sm leading-relaxed max-w-lg">
          Saved items live in this browser. Keep the site one tap away to check back for new rooms.
        </p>
        <KeepHandy />
      </div>
      <EmailSignup compact />
    </div>
  );
}
