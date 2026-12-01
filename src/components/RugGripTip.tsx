import { SITE_TAG, TOOL_TAG, cartUrl } from "@/lib/affiliate";

// Creator Connections campaign (Gorilla Grip rug corners, accepted 2026-12-01, ends 2027-04-01).
// Checked 2026-12-01: in stock, well reviewed. Shown as a tip, not as a room product: it is not visible in room photos.
const ASIN = "B0815BLNX1";

/** Renter tip for rooms with a rug and the rug size guide. `where` picks the tag: rooms use the site tag, guides the guide tag. */
export function RugGripTip({ where = "room" }: { where?: "room" | "guide" }) {
  const href = `https://www.amazon.com/dp/${ASIN}?tag=${where === "guide" ? TOOL_TAG : SITE_TAG}`;
  return (
    <aside className="mt-8 rounded-2xl border border-line bg-surface p-5" data-cta="rug_grip_tip" data-asin={ASIN} data-tier="Budget find">
      <p className="text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <p className="mt-2 font-semibold text-ink">Renter tip: keep rug corners flat</p>
      <p className="mt-1 text-sm text-ink-2 leading-relaxed">
        Curling corners are the first thing that makes a rug look cheap, and they trip people. Reusable rug grippers
        stick to the rug and the floor, lie flat underfoot and peel off clean when you move out.
      </p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer nofollow sponsored"
        className="mt-3 inline-block py-2 px-4 rounded-full border border-accent text-ink font-semibold text-sm hover:bg-surface-2 transition-colors"
      >
        See the reusable rug grippers on Amazon
      </a>
      <a
        href={cartUrl([ASIN])}
        target="_blank"
        rel="noopener noreferrer nofollow sponsored"
        data-cta="rug_grip_cart"
        className="mt-3 ml-2 inline-block py-2 px-4 rounded-full border border-line text-ink font-semibold text-sm hover:bg-surface-2 transition-colors"
      >
        + Cart
      </a>
    </aside>
  );
}
