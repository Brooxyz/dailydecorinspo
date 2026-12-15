import { FIX_LISTS, fixItems } from "@/lib/fixes";
import { ProductImg } from "@/components/RoomImg";

/** "Renter fixes for this room": the /fixes/ picks whose `rooms` name this room (a similar fix is in its photo). */
export function RoomFixes({ slug }: { slug: string }) {
  const rows = FIX_LISTS.flatMap((l) => fixItems(l).filter((p) => p.rooms.some((r) => r.slug === slug)).map((p) => ({ l, p }))).slice(0, 3);
  if (!rows.length) return null;
  return (
    <div className="mt-8 rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-display text-xl text-ink">Renter fixes for a room like this</h2>
      <p className="text-sm text-ink-2 mt-1">No drill, no remodel. Picked from our fixes lists.</p>
      <ul className="mt-4 space-y-3">
        {rows.map(({ l, p }) => (
          <li key={p.asin}>
            <a href={`/fixes/${l.slug}/#product-${p.number}`} className="group flex items-center gap-3">
              <span className="w-14 h-14 shrink-0 rounded-xl bg-well flex items-center justify-center overflow-hidden">
                <ProductImg src={p.image} sizes="56px" alt="" loading="lazy" className="w-[84%] h-[84%] object-contain mix-blend-multiply" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink leading-snug group-hover:text-accent">{p.problem}</span>
                <span className="block text-xs text-muted mt-0.5">{l.short}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
