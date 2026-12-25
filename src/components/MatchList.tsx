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
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-6">
        {items.slice(0, limit).map((m) => (
          <div key={m.key} className="flex flex-col">
            <a href={m.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="block relative bg-white overflow-hidden aspect-square">
              <ProductImg src={m.image} sizes="(min-width: 640px) 220px, 42vw" alt={m.name} loading="lazy" className="w-full h-full object-contain p-2 mix-blend-multiply" />
              {badges[m.key] && (
                <span className="absolute top-1.5 left-1.5 rounded-btn bg-ink text-canvas text-xs font-semibold px-2 py-0.5">
                  {badges[m.key]}
                </span>
              )}
            </a>
            <span className="mt-2 text-sm font-semibold text-ink leading-snug line-clamp-3">{m.name}</span>
            <span className="mt-1 mb-auto text-xs text-ink-2">
              {m.tier && priceTier(m.tier)}
            </span>
            <a href={m.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="mt-2 grid place-items-center min-h-11 px-2 text-center rounded-btn bg-accent text-accent-ink text-[0.8125rem] sm:text-sm font-semibold leading-tight hover:bg-accent-hover transition-colors">
              See it on Amazon
            </a>
            {m.roomSlug && <a href={`/room/${m.roomSlug}/`} className="mt-2 text-xs leading-4 min-h-8 text-muted underline underline-offset-2 line-clamp-2">
              Styled in: {m.roomTitle}
            </a>}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted mt-2">#ad: As an Amazon Associate, I earn from qualifying purchases.</p>
    </div>
  );
}
