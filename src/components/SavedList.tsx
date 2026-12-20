"use client";

import roomsData from "@/data/rooms.json";
import { RoomCard } from "@/components/RoomCard";
import { ProductCard, type Product } from "@/components/ProductCard";
import { KeepHandy } from "@/components/KeepHandy";
import { EmailSignup } from "@/components/EmailSignup";
import { useEffect, useRef, useState } from "react";
import { useSaved, mergeSaved, type Saved } from "@/lib/visitor";
import { encodeSaved, decodeSaved } from "@/lib/shareList";
import { SITE_URL } from "@/lib/site";
import { track } from "@/lib/analytics";
import { cartUrl } from "@/lib/affiliate";

const rooms = roomsData.rooms;

/** Copy / share the list as a link, so it survives leaving an in-app browser (Pinterest, Instagram, TikTok). */
function ShareListBar({ list }: { list: Saved }) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), []);
  const url = `${SITE_URL}/saved/?${encodeSaved(list)}`;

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
  const btn = "inline-flex items-center justify-center min-h-11 px-5 rounded-full border border-line bg-surface text-sm font-semibold text-ink hover:border-muted transition-colors";
  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-5 max-w-xl">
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
          <input id="saved-link" ref={inputRef} readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink" />
        </div>
      )}
    </div>
  );
}

export function SavedList() {
  const own = useSaved();
  // A shared list arrives as /saved/?r=..&p=..; read client-side because the page is a static export
  const [shared, setShared] = useState<Saved | null>(null);
  const [merged, setMerged] = useState(false);
  useEffect(() => {
    setShared(decodeSaved(window.location.search));
  }, []);
  if (!own) return <div className="min-h-[40vh]" />;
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
    .map((img) => {
      for (const r of rooms) {
        const p = (r.products as Product[]).find((x) => x.image === img);
        if (p) return { p, room: r };
      }
      return undefined;
    })
    .filter((x) => x !== undefined);

  if (!savedRooms.length && !savedProducts.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface-2 p-8 sm:p-12 text-center max-w-xl mx-auto">
        <p className="font-display text-2xl text-ink">Nothing saved yet</p>
        <p className="mt-3 text-ink-2 leading-relaxed">
          Tap the heart on any room or product to keep it here, then come back when you are ready to shop.
        </p>
        <a href="/#rooms" className="mt-6 inline-block px-6 py-3 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors">
          Browse the rooms
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-14">
      {shared ? (
        <div className="rounded-2xl border border-line bg-surface-2 p-5 max-w-xl">
          <p className="text-sm text-ink-2 leading-relaxed">You are viewing a list someone shared. It is read-only until you save it.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={saveShared} className="inline-flex items-center min-h-11 px-5 rounded-full bg-accent text-accent-ink text-sm font-semibold hover:bg-accent-hover transition-colors">
              Save these to this browser
            </button>
            <button type="button" onClick={leaveShared} className="inline-flex items-center min-h-11 px-5 rounded-full border border-line bg-surface text-sm font-semibold text-ink hover:border-muted transition-colors">
              View my own list
            </button>
          </div>
        </div>
      ) : (
        <>
          {merged && <p role="status" className="text-sm font-semibold text-ink">Saved to this browser.</p>}
          <ShareListBar list={own} />
        </>
      )}
      {/* FTC: one disclosure above every saved link and the cart button (round 2) */}
      <p className="text-xs text-ink-2">
        <strong>#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      {savedRooms.length > 0 && (
        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink mb-5">Rooms <span className="text-muted text-lg">{savedRooms.length}</span></h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
                  .filter(({ p }) => p.store !== "etsy" && p.inStock !== false)
                  .map(({ p }) => p.asin || (p.amazonUrl || "").match(/\/dp\/([A-Z0-9]{10})/)?.[1])
                  .filter((a): a is string => Boolean(a))
              ),
            ];
            if (!asins.length) return null;
            return (
              <div data-cta="saved_multi_cart" className="mb-8 rounded-2xl border border-line bg-surface-2 p-5 max-w-xl">
                <a
                  href={cartUrl(asins)}
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  className="block w-full text-center py-3 px-4 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
                >
                  Add all saved items to Amazon cart ({asins.length} {asins.length === 1 ? "item" : "items"})
                </a>
                <p className="mt-2 text-xs text-muted leading-relaxed">
                  Tip: add your saved picks to your Amazon cart to keep them in one place and decide later.
                </p>
              </div>
            );
          })()}
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink mb-5">Pieces <span className="text-muted text-lg">{savedProducts.length}</span></h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {savedProducts.map(({ p, room }) => (
              <div key={p.image} className="flex flex-col gap-2">
                <ProductCard product={p} stack />
                <a href={`/room/${room.slug}/#product-${p.number}`} className="text-xs text-muted hover:text-ink underline-offset-4 hover:underline px-1">
                  From {room.title}
                </a>
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="rounded-2xl bg-surface-2 border border-line p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-ink-2 text-sm leading-relaxed max-w-lg">
          Saved items live in this browser. Keep the site one tap away to check back for new rooms.
        </p>
        <KeepHandy />
      </div>
      <EmailSignup compact />
    </div>
  );
}
