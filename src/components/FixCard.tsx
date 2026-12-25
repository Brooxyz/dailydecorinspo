import { ProductCard } from "@/components/ProductCard";
import { TOOL_TAG } from "@/lib/affiliate";
import type { FixItem } from "@/lib/fixes";

/** One fix: the problem in one plain line, then the product card, the fit note and the rooms that show it. */
export function FixCard({ item }: { item: FixItem }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold text-ink leading-snug px-1 min-h-[2.5rem]">
        <span className="text-ink-2">Problem:</span> {item.problem}
      </p>
      <ProductCard product={item} gripTag={TOOL_TAG} hideNumber />
      <p className="text-xs text-ink-2 leading-relaxed px-1">
        <span className="font-semibold text-ink">Fit check:</span> {item.fit}
      </p>
      {item.rooms.length > 0 && (
        <p className="text-xs text-ink-2 px-1 leading-relaxed">
          Seen in:{" "}
          {item.rooms.map((r, i) => (
            <span key={r.slug}>
              {i > 0 && ", "}
              <a href={`/room/${r.slug}/`} className="underline underline-offset-2 hover:text-ink">
                {r.title}
              </a>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
