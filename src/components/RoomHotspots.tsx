"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/components/ProductCard";
import { backupUrl } from "@/lib/affiliate";
import { priceLabel, priceTier } from "@/lib/price";
import { ProductImg } from "@/components/RoomImg";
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
              data-dot={p.number}
              className={`relative grid place-items-center w-7 h-7 sm:w-8 sm:h-8 rounded-full ring-2 text-sm font-semibold shadow-md group-hover/hs:scale-110 ${
                open === p.number ? "bg-white text-piece ring-piece" : "bg-piece text-white ring-white"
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

/** What the card shows. The home page sends no description, so its HTML stays light. */
export type CardPiece = Pick<Product, "number" | "name" | "image" | "tier" | "facts" | "amazonUrl" | "asin" | "store" | "shopUrl" | "hotspot" | "inStock" | "backup"> & { description?: string };

// onJump: "See it in the list" only closes the card; focus follows the #product-N jump, not back to the dot
/** `home`: the card on the home page photo (HeroCarousel, 2026-12-26). It shows the product picture instead of the notes,
 *  links to the room page, carries its own #ad line and is placed by the carousel (`place`). */
export function HotspotCard({ p, onClose, onJump, home }: { p: CardPiece; onClose: () => void; onJump?: () => void; home?: { room: string; place: React.CSSProperties } }) {
  const isEtsy = p.store === "etsy";
  // Same rule as the product card: a sold-out item points to its backup pick
  const soldOut = !isEtsy && p.inStock === false;
  const href = isEtsy ? p.shopUrl : soldOut && p.backup ? backupUrl(p.backup.asin) : p.amazonUrl;
  const { x, y } = p.hotspot ?? { x: 50, y: 50 };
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
  const pos: React.CSSProperties = home ? home.place : !wide
    ? { left: 8, right: "calc(0.5rem - 3.75rem)", bottom: 8 } // reaches over the shelf beside the photo
    : {
        width: "17rem",
        ...(x < 55 ? { left: `calc(${x}% + 28px)` } : { right: `calc(${100 - x}% + 28px)` }),
        ...(y < 25 ? { top: 16 } : y > 75 ? { bottom: 16 } : { top: `${y}%`, translate: "0 -50%" }),
      };

  return (
    <div data-hotspot-card
      data-asin={isEtsy ? undefined : p.asin || p.amazonUrl?.match(/\/dp\/([A-Z0-9]{10})/)?.[1]}
      data-tier={isEtsy ? "etsy" : priceTier(p.tier)}
      data-cta={home ? "home_card" : undefined}
      data-ev-room={home?.room}
      ref={card}
      tabIndex={-1}
      id="hotspot-card"
      role="dialog"
      aria-label={p.name}
      style={{ ...pos, pointerEvents: "auto" }}
      className="hotspot-pop absolute z-30 bg-surface shadow-[0_10px_40px_-8px_rgb(0_0_0/0.45)] p-4 text-left focus:outline-none focus-visible:outline-2 focus-visible:outline-focus"
    >
      <div className="flex items-start gap-3">
        {home ? (
          <span className="relative shrink-0 w-20 h-20 bg-well">
            <ProductImg src={p.image} sizes="80px" alt="" width={80} height={80} className="w-full h-full object-contain p-1.5 mix-blend-multiply" />
            <span className="piece-no absolute left-0.5 top-0.5 w-6 h-6 text-xs">{p.number}</span>
          </span>
        ) : (
          <span className="piece-no w-7 h-7 text-sm">
            {p.number}
          </span>
        )}
        <h3 className="flex-1 min-w-0 font-semibold text-ink text-sm leading-snug">{p.name}</h3>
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
      {p.description && <p className="text-xs text-muted mt-2 leading-relaxed line-clamp-2">{p.description}</p>}
      {!home && <div className="mt-3 flex items-center gap-2 text-xs text-ink-2">
        {isEtsy ? (
          <span className="rounded-btn bg-surface-2 px-2 py-0.5 font-semibold">Handmade, our Etsy shop</span>
        ) : (
          <span>{priceLabel(p)}</span>
        )}
        {!isEtsy && wantsRugGrip(p) && (
          <a
            href={RUG_GRIP.url}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            data-cta="rug_grip_hotspot"
            title="Rug grippers keep the corners flat (Amazon)"
            className="ml-auto flex items-center gap-1.5 pl-0.5 pr-1 py-0.5 font-semibold text-ink underline underline-offset-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={RUG_GRIP.image} alt="" width={18} height={18} className="w-[18px] h-[18px] rounded-full object-contain" />
            Add rug grippers?
          </a>
        )}
      </div>}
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
          className={`min-h-11 grid place-items-center px-4 rounded-btn bg-accent text-accent-ink font-semibold text-sm text-center whitespace-nowrap shrink-0 hover:bg-accent-hover transition-colors ${isEtsy || (soldOut && p.backup) ? "" : "flex-1"}`}
        >
          {isEtsy ? "Shop on Etsy" : soldOut && p.backup ? "See a similar pick" : "Check price on Amazon"}
        </a>
      </div>
      {home ? (
        <>
          <a href={`/room/${home.room}/`} className="mt-1 flex items-center justify-center min-h-11 text-sm font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink">
            See the whole room
          </a>
          <p className="!max-w-none text-xs leading-snug text-muted text-center"><strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.</p>
        </>
      ) : (
        <a href={`#product-${p.number}`} onClick={onJump} className="mt-2 inline-block text-xs text-muted hover:text-ink underline-offset-4 hover:underline">
          See it in the list
        </a>
      )}
    </div>
  );
}
