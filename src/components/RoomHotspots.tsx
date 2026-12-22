"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/components/ProductCard";
import { backupUrl } from "@/lib/affiliate";
import { priceLabel, priceTier } from "@/lib/price";
import { RUG_GRIP, wantsRugGrip } from "@/lib/addons";

/** Numbered dots on the room photo. Clicking one opens a small card beside it (it may reach past the
 *  photo's edge and sits on top of the page) with the product's
 *  name, note, price label and the shop button (same link and rel as the product list below).
 *  On phones the card docks to the bottom of the photo so it always fits. */
export function RoomHotspots({ products }: { products: Product[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // Keyboard close (Esc / Close button) returns focus to the dot that opened the card (2026-12-08)
  const closeAndReturn = () => {
    const n = open;
    setOpen(null);
    if (n !== null) setTimeout(() => root.current?.querySelector<HTMLElement>(`a[href="#product-${n}"]`)?.focus());
  };

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAndReturn();
    const onDown = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const active = products.find((p) => p.number === open && p.hotspot);

  return (
    <div ref={root} className="absolute inset-0 z-10" style={{ pointerEvents: "none" }}>
      {products.map((p) =>
        p.hotspot ? (
          <a
            key={p.number}
            href={`#product-${p.number}`}
            onClick={(e) => { e.preventDefault(); setOpen((o) => (o === p.number ? null : p.number)); }}
            aria-label={`${p.number}. ${p.name}, ${priceLabel(p)}`}
            aria-expanded={open === p.number}
            aria-controls="hotspot-card"
            data-ev="hotspot_open"
            data-ev-label={String(p.number)}
            style={{ left: `${p.hotspot.x}%`, top: `${p.hotspot.y}%`, pointerEvents: "auto" }}
            className="group/hs absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center hover:z-20 focus-visible:z-20"
          >
            {/* Small dot so it covers less of the product; the 44px link around it keeps the tap target. */}
            {open === null && <span className="absolute w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/70 animate-ping opacity-50 motion-reduce:hidden" />}
            <span
              className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-full ring-2 ring-white flex items-center justify-center text-xs sm:text-sm font-semibold shadow-md group-hover/hs:scale-110 transition-transform ${
                open === p.number ? "bg-white text-[#1f5260] scale-110" : "bg-[#1f5260]/85 text-white"
              }`}
            >
              {p.number}
            </span>
            {/* Mouse hover: just the product name. Touch screens skip this and open the card on tap. */}
            {open !== p.number && (
              // kept inside the photo: dots near an edge open the label toward the middle; long names wrap to 2 lines
              <span
                className={`pointer-events-none absolute bottom-full mb-2 hidden pointer-fine:block opacity-0 group-hover/hs:opacity-100 transition-opacity w-max max-w-[14rem] rounded-lg bg-surface/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-lg ring-1 ring-line ${
                  p.hotspot.x > 70 ? "right-0" : p.hotspot.x < 30 ? "left-0" : "left-1/2 -translate-x-1/2"
                }`}
              >
                <span className="line-clamp-2">{p.name}</span>
              </span>
            )}
          </a>
        ) : null
      )}

      {active && active.hotspot && <HotspotCard key={active.number} p={active} onClose={closeAndReturn} onJump={() => setOpen(null)} />}
    </div>
  );
}

// onJump: "See it in the list" only closes the card; focus follows the #product-N jump, not back to the dot
function HotspotCard({ p, onClose, onJump }: { p: Product; onClose: () => void; onJump: () => void }) {
  const isEtsy = p.store === "etsy";
  // Same rule as the product card: a sold-out item points to its backup pick
  const soldOut = !isEtsy && p.inStock === false;
  const href = isEtsy ? p.shopUrl : soldOut && p.backup ? backupUrl(p.backup.asin) : p.amazonUrl;
  const { x, y } = p.hotspot!;
  // Phones: dock to the bottom of the photo. Larger screens: beside the dot, on the side with more
  // room, vertically centred on it but kept inside the photo.
  const [wide, setWide] = useState(false);
  // Focus moves into the card when it opens, so keyboard and screen-reader users land on it
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => { card.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const m = window.matchMedia("(min-width: 640px)");
    const set = () => setWide(m.matches);
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, []);
  const pos: React.CSSProperties = !wide
    ? { left: 12, right: 12, bottom: 12 }
    : {
        width: "17rem",
        ...(x < 55 ? { left: `calc(${x}% + 28px)` } : { right: `calc(${100 - x}% + 28px)` }),
        ...(y < 25 ? { top: 16 } : y > 75 ? { bottom: 16 } : { top: `${y}%`, translate: "0 -50%" }),
      };

  return (
    <div data-hotspot-card
      data-asin={isEtsy ? undefined : p.asin || p.amazonUrl?.match(/\/dp\/([A-Z0-9]{10})/)?.[1]}
      data-tier={isEtsy ? "etsy" : priceTier(p.priceRange)}
      ref={card}
      tabIndex={-1}
      id="hotspot-card"
      role="dialog"
      aria-label={p.name}
      style={{ ...pos, pointerEvents: "auto" }}
      className="hotspot-pop absolute z-30 rounded-2xl bg-surface border border-line shadow-2xl p-4 text-left focus:outline-none focus-visible:outline-2 focus-visible:outline-accent"
    >
      <div className="flex items-start gap-3">
        <span className="w-7 h-7 shrink-0 rounded-full bg-[#1f5260] text-white text-xs font-semibold flex items-center justify-center">
          {p.number}
        </span>
        <h3 className="flex-1 font-semibold text-ink text-sm leading-snug">{p.name}</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2.5 -mt-2.5 w-11 h-11 shrink-0 rounded-full text-muted hover:text-ink hover:bg-surface-2 flex items-center justify-center transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {p.facts && <p className="text-xs font-medium text-ink-2 mt-2">{p.facts.join(", ")}</p>}
      <p className="text-xs text-muted mt-2 leading-relaxed line-clamp-2">{p.description}</p>
      <div className="mt-3 flex items-center gap-2 text-xs text-ink-2">
        {isEtsy ? (
          <span className="rounded-full bg-surface-2 px-2 py-0.5 font-semibold">Handmade, our Etsy shop</span>
        ) : (
          <span className="rounded-full bg-surface-2 px-2 py-0.5 font-semibold">{priceLabel(p)}</span>
        )}
        {!isEtsy && wantsRugGrip(p.name) && (
          <a
            href={RUG_GRIP.url}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            data-cta="rug_grip_hotspot"
            title="Rug grippers keep the corners flat (Amazon)"
            className="ml-auto flex items-center gap-1.5 rounded-full border border-line bg-white pl-0.5 pr-2.5 py-0.5 font-semibold text-[#14232b] hover:border-muted transition-colors"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={RUG_GRIP.image} alt="" width={18} height={18} className="w-[18px] h-[18px] rounded-full object-contain" />
            Add rug grippers?
          </a>
        )}
      </div>
      {soldOut && (
        <p className="mt-2 text-xs text-ink-2">
          {p.backup ? `Out of stock right now. Similar pick: ${p.backup.name}.` : "Out of stock right now; check back soon."}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between gap-3">
        {/* the plain Amazon case needs no side label: the button says it (one line, report 2026-12-16 "See photos & price" wrapped) */}
        {(isEtsy || (soldOut && p.backup)) && (
          <span className="min-w-0 text-xs text-muted">{isEtsy ? "Handmade on Etsy" : "Similar in-stock pick"}</span>
        )}
        <a
          href={href}
          target="_blank"
          rel={isEtsy ? "noopener noreferrer" : "noopener noreferrer nofollow sponsored"}
          className={`py-2 px-4 rounded-full bg-accent text-accent-ink font-semibold text-sm text-center whitespace-nowrap shrink-0 hover:bg-accent-hover transition-colors ${isEtsy || (soldOut && p.backup) ? "" : "flex-1"}`}
        >
          {isEtsy ? "Shop on Etsy" : soldOut && p.backup ? "See a similar pick" : "Check price on Amazon"}
        </a>
      </div>
      <a href={`#product-${p.number}`} onClick={onJump} className="mt-2 inline-block text-xs text-muted hover:text-ink underline-offset-4 hover:underline">
        See it in the list
      </a>
    </div>
  );
}
