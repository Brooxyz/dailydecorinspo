import { findsBySlug, liveFindTypes } from "@/lib/finds";
import { ProductImg } from "@/components/RoomImg";

export const metadata = {
  title: "Shop by Piece: Amazon Rugs, Lamps, Shelves & More — Daily Decor Inspo",
  description: "Every rug, lamp, shelf and throw from our styled rooms, grouped by type with direct Amazon links.",
  alternates: { canonical: "/finds/" },
};

// Index of every piece-type roundup (/finds/<type>/), added 2026-12-08 so /finds/ is not a 404
export default function FindsIndex() {
  const finds = findsBySlug();
  const types = liveFindTypes();
  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Shop by piece</h1>
      <p className="text-ink-2 mt-3 max-w-2xl md:max-w-[34rem]">
        Every rug, lamp and shelf from our styled rooms, grouped into {types.length} types and sorted by rating.
        Pick a type to see the pieces and the rooms they were styled in.
      </p>
      <div className="mt-5 bg-surface-2 rounded-2xl p-4 max-w-2xl">
        <p className="text-xs text-ink-2 leading-relaxed">
          <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases.
        </p>
      </div>
      <h2 className="sr-only">Piece types</h2>
      <ul className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5 gap-4">
        {types.map((t) => {
          const items = finds[t.slug] || [];
          const cover = items[0];
          return (
            <li key={t.slug}>
              <a href={`/finds/${t.slug}/`} className="group block rounded-2xl border border-line bg-surface p-3 hover:border-muted transition-colors">
                <div className="aspect-square rounded-xl bg-well overflow-hidden flex items-center justify-center">
                  {cover && (
                    <ProductImg src={cover.image} sizes="(min-width: 1024px) 260px, 40vw" alt="" loading="lazy" className="w-[82%] h-[82%] object-contain mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300" />
                  )}
                </div>
                <p className="mt-3 font-semibold text-ink text-sm">{t.label}</p>
                <p className="text-xs text-muted">{items.length} picks</p>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
