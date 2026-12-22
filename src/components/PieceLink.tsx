import { ProductImg } from "@/components/RoomImg";
import { pieceByAsin } from "@/lib/fixes";

/** Small product row (photo + name) for text-first pages. Amazon link with the guides tracking ID. */
export function PieceLink({ asin, label }: { asin: string; label?: string }) {
  const p = pieceByAsin(asin);
  return (
    <a
      href={p.url}
      target="_blank"
      rel="noopener noreferrer nofollow sponsored"
      data-asin={asin}
      data-cta="piece_link"
      className="group flex items-center gap-3 min-h-14 rounded-xl border border-line-strong bg-surface p-2 pr-3 hover:border-accent transition-colors"
    >
      <span className="w-12 h-12 shrink-0 rounded-lg bg-well flex items-center justify-center overflow-hidden">
        <ProductImg src={p.image} sizes="48px" alt="" width={48} height={48} loading="lazy" className="w-full h-full object-contain p-1 mix-blend-multiply" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink leading-snug line-clamp-2">{label ?? p.name}</span>
        <span className="block text-xs text-accent mt-0.5 group-hover:underline underline-offset-2">Check price on Amazon</span>
      </span>
    </a>
  );
}
