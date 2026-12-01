import fs from "node:fs";
import path from "node:path";

import { SITE_TAG, TOOL_TAG, cartUrl } from "@/lib/affiliate";

// Creator Connections campaign (Gorilla Grip rug corners, accepted 2026-12-01, ends 2027-04-01, +20% bonus).
// Checked 2026-12-01: in stock, 4.5 stars, 32k+ reviews. Not visible in room photos, so it is a "pairs well with" card,
// not a numbered room product (exact-match rule).
const ASIN = "B0815BLNX1";
// Our own white packshot (made in Gemini, room-queue/extras/rug-grippers-TASK.md). Shown once the file exists.
const IMG = "/images/products/extras/rug-grippers.jpg";
const hasImg = fs.existsSync(path.join(process.cwd(), "public", IMG));

/** Product card for rooms with a rug and the rug size guide. `where` picks the tag: rooms use the site tag, guides the guide tag. */
export function RugGripTip({ where = "room" }: { where?: "room" | "guide" }) {
  const href = `https://www.amazon.com/dp/${ASIN}?tag=${where === "guide" ? TOOL_TAG : SITE_TAG}`;
  return (
    <aside
      className="mt-8 rounded-2xl border-2 border-accent/60 bg-surface p-4 sm:p-5"
      data-cta="rug_grip_tip"
      data-asin={ASIN}
      data-tier="Budget find"
      aria-labelledby="rug-grip-title"
    >
      <p className="text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <div className="mt-3 flex gap-4 items-center">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-white border border-line overflow-hidden flex items-center justify-center"
          tabIndex={-1}
          aria-hidden="true"
        >
          {hasImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={IMG} alt="" width={112} height={112} loading="lazy" className="w-full h-full object-contain" />
          ) : (
            <svg width="56" height="56" viewBox="0 0 48 48" fill="none" aria-hidden="true" >
              {/* rug corner held flat by a gripper pad */}
              <path d="M8 40V14c0-3 3-6 6-6h26" stroke="#c39a74" strokeWidth="5" strokeLinecap="round" />
              <rect x="6" y="6" width="14" height="14" rx="3" fill="#2b1d14" />
            </svg>
          )}
        </a>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-sage">Pairs well with this {where === "guide" ? "guide" : "room"}</p>
          <h2 id="rug-grip-title" className="mt-0.5 font-display text-xl text-ink leading-snug">Keep rug corners flat</h2>
          <p className="mt-1 text-sm text-ink-2 leading-relaxed">
            Reusable rug grippers stick to the rug and the floor, lie flat underfoot and peel off clean when you move out.
            Curled corners make a rug look cheap and trip people.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className="flex-1 min-w-[12rem] text-center py-2.5 px-4 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
        >
          See the rug grippers on Amazon
        </a>
        <a
          href={cartUrl([ASIN])}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          data-cta="rug_grip_cart"
          className="py-2.5 px-4 rounded-full border border-accent text-ink font-semibold text-sm hover:bg-surface-2 transition-colors"
        >
          + Cart
        </a>
        <span className="w-full text-xs text-muted">Budget find · renter friendly</span>
      </div>
    </aside>
  );
}
