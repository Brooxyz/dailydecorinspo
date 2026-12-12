import type { Match } from "@/lib/matches";
import { priceTier } from "@/lib/price";
import { ProductImg } from "@/components/RoomImg";

/** Compact product cards under a calculator or the palette checker. `badges` marks cards (by key). */
export function MatchList({
  title, note, items, badges = {}, limit = 6, cta = "size_guide_embed",
}: { title: string; note?: string; items: Match[]; badges?: Record<string, string>; limit?: number; cta?: string }) {
  if (!items.length) return null;
  return (
    <div className="mt-6" data-cta={cta}>
      <p className="font-display text-xl text-ink">{title}</p>
      {note && <p className="text-sm text-ink-2 mt-1 leading-relaxed">{note}</p>}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.slice(0, limit).map((m) => (
          <div key={m.key} className="rounded-xl border border-line bg-surface p-2.5 flex flex-col">
            <a href={m.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="block relative rounded-lg bg-well overflow-hidden aspect-square">
              <ProductImg src={m.image} sizes="96px" alt={m.name} loading="lazy" className="w-full h-full object-contain p-2 mix-blend-multiply" />
              {badges[m.key] && (
                <span className="absolute top-1.5 left-1.5 rounded-full bg-accent text-accent-ink text-xs font-semibold px-2 py-0.5">
                  {badges[m.key]}
                </span>
              )}
            </a>
            <span className="mt-2 text-xs font-semibold text-ink leading-snug line-clamp-2">{m.name}</span>
            <span className="mt-1 text-xs text-ink-2">
              {priceTier(m.priceRange)}
            </span>
            <a href={m.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="mt-2 text-xs font-semibold text-accent underline underline-offset-2">
              See it on Amazon
            </a>
            <a href={`/room/${m.roomSlug}/`} className="mt-1 text-xs text-muted underline underline-offset-2 line-clamp-1">
              Styled in: {m.roomTitle}
            </a>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted mt-2">#ad: As an Amazon Associate, I earn from qualifying purchases.</p>
    </div>
  );
}
