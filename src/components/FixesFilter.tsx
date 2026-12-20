"use client";

import { useEffect, useState, type ReactNode } from "react";

export type FixCardSlot = { key: string; groups: string[]; node: ReactNode };

/** Space filter pills for the fixes hub. The cards are rendered on the server and all show by default,
 *  so with JavaScript off every list is visible; the pills appear only once the page is interactive. */
export function FixesFilter({ pills, cards }: { pills: { id: string; label: string }[]; cards: FixCardSlot[] }) {
  const [active, setActive] = useState("all");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const shown = cards.filter((c) => active === "all" || c.groups.includes(active));
  return (
    <>
      {/* rendered on the server too (invisible until the buttons work), so the list does not jump when they appear */}
      {(
        <div role="group" aria-label="Filter fixes by space" aria-hidden={!ready} className={`chip-row mt-8 flex flex-wrap gap-2 ${ready ? "" : "invisible"}`}>
          {[{ id: "all", label: "All" }, ...pills].map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={active === p.id}
              onClick={() => setActive(p.id)}
              className={`min-h-11 px-4 rounded-full border text-sm font-semibold transition-colors ${
                active === p.id ? "bg-accent text-accent-ink border-accent" : "bg-surface text-ink-2 border-line hover:border-muted hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" role="status" aria-live="polite">{ready ? `${shown.length} lists shown` : ""}</p>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {shown.map((c) => (
          <div key={c.key} className="contents">{c.node}</div>
        ))}
      </div>
    </>
  );
}
