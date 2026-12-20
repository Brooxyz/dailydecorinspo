"use client";

import { Children, useEffect, useState, type ReactNode } from "react";

// Filter pills for /finds/<type>/ (2026-12-08): price tier words (never prices) and the room types the
// picks come from. Cards are rendered on the server and passed in as children, in the same order as `meta`.
// On phones the room row scrolls sideways (one line) instead of wrapping into a tall block.
// Linkable: ?tier=budget&room=bedroom. Pills with no matching item are hidden (the active one always stays).

export type FindMeta = { tier: "budget" | "mid" | "splurge"; rooms: string[] };
export type RoomOption = { id: string; label: string };

const TIERS = [
  { id: "budget", label: "Budget" },
  { id: "mid", label: "Mid-range" },
  { id: "splurge", label: "Splurge" },
] as const;

function Pill({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count?: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap min-h-11 px-4 py-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer border ${
        active ? "bg-accent text-accent-ink border-accent" : "bg-surface text-ink-2 border-line hover:text-ink hover:border-muted"
      }`}
    >
      {label}
      {count !== undefined && (
        <>
          <span className="sr-only">,</span>
          <span className={`ml-1.5 text-xs ${active ? "opacity-80" : "text-muted"}`}>{count}</span>
        </>
      )}
    </button>
  );
}

export function FindsFilter({ meta, rooms, children }: { meta: FindMeta[]; rooms: RoomOption[]; children: ReactNode }) {
  const cards = Children.toArray(children);
  const [tier, setTier] = useState("all");
  const [room, setRoom] = useState("all");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get("tier")?.toLowerCase();
    const r = q.get("room")?.toLowerCase();
    if (t && TIERS.some((x) => x.id === t)) setTier(t);
    if (r && rooms.some((x) => x.id === r)) setRoom(r);
  }, [rooms]);

  const pick = (nextTier: string, nextRoom: string) => {
    setTier(nextTier);
    setRoom(nextRoom);
    const url = new URL(window.location.href);
    if (nextTier === "all") url.searchParams.delete("tier");
    else url.searchParams.set("tier", nextTier);
    if (nextRoom === "all") url.searchParams.delete("room");
    else url.searchParams.set("room", nextRoom);
    history.replaceState(null, "", url);
  };

  const tierOk = (m: FindMeta, t: string) => t === "all" || m.tier === t;
  const roomOk = (m: FindMeta, r: string) => r === "all" || m.rooms.includes(r);
  const tierCount = (t: string) => meta.filter((m) => tierOk(m, t) && roomOk(m, room)).length;
  const roomCount = (r: string) => meta.filter((m) => roomOk(m, r) && tierOk(m, tier)).length;
  const shown = meta.map((m) => tierOk(m, tier) && roomOk(m, room));
  const shownCount = shown.filter(Boolean).length;

  return (
    <>
      <div className="mt-8 flex flex-col gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter picks by price level">
          <Pill active={tier === "all"} onClick={() => pick("all", room)} label="All" count={tierCount("all")} />
          {TIERS.filter((t) => tier === t.id || tierCount(t.id) > 0).map((t) => (
            <Pill key={t.id} active={tier === t.id} onClick={() => pick(t.id, room)} label={t.label} count={tierCount(t.id)} />
          ))}
        </div>
        {rooms.length > 1 && (
          <div className="flex flex-wrap gap-2 relative max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:-mx-4 max-sm:px-4 max-sm:pb-1 [scrollbar-width:thin]" role="group" aria-label="Filter picks by room">
            <Pill active={room === "all"} onClick={() => pick(tier, "all")} label="All rooms" />
            {rooms
              .filter((r) => room === r.id || roomCount(r.id) > 0)
              .map((r) => (
                <Pill key={r.id} active={room === r.id} onClick={() => pick(tier, r.id)} label={r.label} count={roomCount(r.id)} />
              ))}
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {shownCount} of {meta.length} picks
      </p>
      {shownCount === 0 && (
        <p className="mt-8 text-ink-2">
          No picks match both filters.{" "}
          <button type="button" onClick={() => pick("all", "all")} className="underline underline-offset-2 hover:text-ink cursor-pointer">
            Show all picks
          </button>
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 gap-3 sm:gap-6 mt-6">
        {cards.map((c, i) => (
          <div key={i} hidden={!shown[i]} className="flex flex-col gap-2">
            {c}
          </div>
        ))}
      </div>
    </>
  );
}
