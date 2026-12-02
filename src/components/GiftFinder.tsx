import type { GiftGuide } from "@/lib/gifts";

// "Who is it for?" tiles: one per gift guide, showing the guide's first packshots. Used on the home page (compact row)
// and on /gifts/ (bigger cards with a 2x2 collage). Packshots are pure white, on the cream well like the room product cards.
export function GiftTile({ g, size = "lg" }: { g: GiftGuide; size?: "sm" | "lg" }) {
  const pics = g.items.slice(0, size === "lg" ? 4 : 1);
  return (
    <a
      href={`/gifts/${g.slug}/`}
      data-cta={size === "sm" ? "gift_tile_home" : "gift_tile"}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-2.5 hover:border-muted transition-colors focus-visible:outline-2 focus-visible:outline-accent"
    >
      <div className={`rounded-xl bg-well overflow-hidden aspect-square ${size === "lg" ? "grid grid-cols-2 grid-rows-2" : ""}`}>
        {pics.map((p) => (
          <img
            key={p.image}
            src={p.image}
            alt=""
            loading="lazy"
            className="w-full h-full object-contain p-2 mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300 motion-reduce:transition-none"
          />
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
export function GiftFinderStrip({ guides }: { guides: GiftGuide[] }) {
  // people first, then occasions (stocking stuffers, housewarming, holiday decor)
  const ordered = [...guides.filter((g) => g.group === "person"), ...guides.filter((g) => g.group === "type")];
  return (
    <section aria-labelledby="find-a-gift" className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 pb-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id="find-a-gift" className="font-display text-2xl sm:text-3xl text-ink">Find a gift</h2>
          <p className="text-sm text-ink-2 mt-1">Pick who it&apos;s for. Every gift is checked in stock on Amazon.</p>
        </div>
        <a href="/gifts/" className="shrink-0 text-sm font-semibold text-accent hover:text-accent-hover underline underline-offset-4">
          All gift guides
        </a>
      </div>
      <div className="mt-5 -mx-4 px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] pb-2 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-9 lg:overflow-visible">
        {ordered.map((g) => (
          <div key={g.slug} className="snap-start shrink-0 w-[38%] sm:w-[23%] lg:w-auto">
            <GiftTile g={g} size="sm" />
          </div>
        ))}
      </div>
    </section>
  );
}
