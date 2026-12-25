import type { GiftGuide } from "@/lib/gifts";
import { PrimeTrial } from "@/components/PrimeTrial";
import { ChristmasShipCue } from "@/components/ChristmasShipCue";
import { ProductImg } from "@/components/RoomImg";

// "Who is it for?" tiles: one per gift guide, showing the guide's first packshots. Used on the home page (compact row)
// and on /gifts/ (bigger cards with a 2x2 collage). Packshots are pure white, on the cream well like the room product cards.
export function GiftTile({ g, size = "lg" }: { g: GiftGuide; size?: "sm" | "lg" }) {
  // lg: a full 2x2 needs 4 pictures; with fewer, show 2 side by side (or 1) so no cell is ever blank
  const count = size === "lg" ? (g.items.length >= 4 ? 4 : g.items.length >= 2 ? 2 : 1) : 1;
  const pics = g.items.slice(0, count);
  const gridCls = size !== "lg" || count === 1 ? "" : count === 2 ? "grid grid-cols-2 grid-rows-1" : "grid grid-cols-2 grid-rows-2";
  return (
    <a
      href={`/gifts/${g.slug}/`}
      data-cta={size === "sm" ? "gift_tile_home" : "gift_tile"}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-2.5 hover:border-muted transition-colors focus-visible:outline-2 focus-visible:outline-accent"
    >
      {/* each picture sits in its own relative cell with an absolutely placed image, so a lazy image that has not
          loaded yet (no intrinsic size) can never collapse its row or column */}
      <div className={`rounded-xl bg-well overflow-hidden aspect-square ${gridCls}`}>
        {pics.map((p) => (
          <span key={p.image} className={`relative block ${count === 1 || size !== "lg" ? "w-full h-full" : "min-h-0 min-w-0"}`}>
            <ProductImg
              src={p.image}
              sizes={size === "lg" ? "(min-width: 1024px) 140px, 25vw" : "(min-width: 1024px) 200px, 45vw"}
              alt=""
              loading="lazy"
              width={400}
              height={400}
              className={`absolute inset-0 w-full h-full object-contain mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300 motion-reduce:transition-none ${size === "lg" && count > 1 ? "p-1" : "p-2"}`}
            />
          </span>
        ))}
      </div>
      <span className={`block px-1 pt-3 font-semibold text-ink leading-snug ${size === "lg" ? "text-base" : "text-sm"}`}>{g.label}</span>
      {size === "lg" ? (
        <span className="block px-1 pt-1 pb-1 text-sm text-ink-2 leading-snug">
          {g.title}, {g.items.length} gifts
        </span>
      ) : (
        <span className="block px-1 pt-0.5 pb-1 text-xs text-muted">{g.items.length} gifts</span>
      )}
    </a>
  );
}

/** Home page strip: swipe row on phones, one row of tiles on desktop. */
/** "Not sure what to get?" card that opens the gift quiz (home strip and /gifts/). */
export function GiftQuizCard({ className = "" }: { className?: string }) {
  return (
    <a
      href="/gift-quiz/"
      data-cta="gift_quiz_card"
      className={`flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm hover:border-muted transition-colors ${className}`}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-accent">
        <rect x="3" y="8" width="18" height="4" rx="1" />
        <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
        <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
      </svg>
      <span className="flex-1">
        <span className="block font-semibold text-ink">Not sure what to get them?</span>
        <span className="block text-ink-2">Take the 3-question gift quiz</span>
      </span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-muted"><path d="M9 18l6-6-6-6" /></svg>
    </a>
  );
}

export function GiftFinderStrip({ guides, buildMs }: { guides: GiftGuide[]; buildMs: number }) {
  // people first, then occasions (stocking stuffers, housewarming, holiday decor)
  const ordered = [...guides.filter((g) => g.group === "person"), ...guides.filter((g) => g.group === "type")];
  return (
    <section aria-labelledby="find-a-gift" className="max-w-6xl page-wrap mx-auto px-4 pb-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id="find-a-gift" className="font-display text-2xl sm:text-3xl text-ink">Find a gift</h2>
          <p className="text-sm text-ink-2 mt-1">Pick who it&apos;s for. Every gift links to the exact version shown on Amazon.</p>
        </div>
        <a href="/gifts/" className="shrink-0 text-sm font-semibold text-accent hover:text-accent-hover underline underline-offset-4">
          All gift guides
        </a>
      </div>
      {/* Disclosure above the home page's first affiliate link (the Prime line below) */}
      <p className="mt-2 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <PrimeTrial where="home" className="mt-1" />
      <ChristmasShipCue buildMs={buildMs} className="mt-1" />
      <GiftQuizCard className="mt-5 sm:max-w-md" />
      <div className="mt-4 -mx-4 px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] pb-2 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-9 lg:overflow-visible">
        {ordered.map((g) => (
          <div key={g.slug} className="snap-start shrink-0 w-[38%] sm:w-[23%] lg:w-auto">
            <GiftTile g={g} size="sm" />
          </div>
        ))}
      </div>
    </section>
  );
}
