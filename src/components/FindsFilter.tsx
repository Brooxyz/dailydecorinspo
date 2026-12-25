"use client";

import { RUG_GROUPS } from "@/lib/rugSize";
import { Children, useEffect, useState, type ReactNode } from "react";

// Filter pills for /finds/<type>/ (2026-12-08): price tier words (never prices) and the room types the
// picks come from. Cards are rendered on the server and passed in as children, in the same order as `meta`.
// Two native menus side by side (budget, room) and, for rugs, one swipeable row of sizes, so the first piece stays high on
// the page. Linkable: ?tier=budget&room=bedroom. Choices with no matching item are hidden (the active one always stays).

export type FindMeta = { tier: "budget" | "mid" | "splurge"; rooms: string[]; /** rug size group (lib/rugSize.ts); only set on the rugs list */ size?: string };
export type RoomOption = { id: string; label: string };

const TIERS = [
  { id: "budget", label: "Budget" },
  { id: "mid", label: "Mid-range" },
  { id: "splurge", label: "Investment" },
] as const;

export function FilterPill({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap min-h-11 px-4 py-2.5 rounded-btn text-sm font-medium transition-colors cursor-pointer border ${
        active ? "bg-ink text-canvas border-ink" : "bg-surface text-ink-2 border-line hover:text-ink hover:border-muted"
      }`}
    >
      {label}
    </button>
  );
}

const menu = (on: boolean) =>
  `min-w-0 max-sm:flex-1 min-h-11 px-3 rounded-btn border bg-surface text-ink text-base sm:text-sm font-medium cursor-pointer ${on ? "border-ink ring-1 ring-ink" : "border-line hover:border-muted"}`;

export function FindsFilter({ meta, rooms, children }: { meta: FindMeta[]; rooms: RoomOption[]; children: ReactNode }) {
  const cards = Children.toArray(children);
  const [tier, setTier] = useState("all");
  const [room, setRoom] = useState("all");
  const [size, setSize] = useState("all");
  const sizes = RUG_GROUPS.filter((g) => meta.some((m) => m.size === g.id));

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get("tier")?.toLowerCase();
    const r = q.get("room")?.toLowerCase();
    if (t && TIERS.some((x) => x.id === t)) setTier(t);
    if (r && rooms.some((x) => x.id === r)) setRoom(r);
    const s = q.get("size")?.toLowerCase();
    if (s && RUG_GROUPS.some((x) => x.id === s) && meta.some((m) => m.size)) setSize(s);
  }, [rooms, meta]);

  const pick = (nextTier: string, nextRoom: string, nextSize = size) => {
    setTier(nextTier);
    setRoom(nextRoom);
    setSize(nextSize);
    const url = new URL(window.location.href);
    if (nextTier === "all") url.searchParams.delete("tier");
    else url.searchParams.set("tier", nextTier);
    if (nextRoom === "all") url.searchParams.delete("room");
    else url.searchParams.set("room", nextRoom);
    if (nextSize === "all") url.searchParams.delete("size");
    else url.searchParams.set("size", nextSize);
    history.replaceState(null, "", url);
  };

  const tierOk = (m: FindMeta, t: string) => t === "all" || m.tier === t;
  const roomOk = (m: FindMeta, r: string) => r === "all" || m.rooms.includes(r);
  const sizeOk = (m: FindMeta, s: string) => s === "all" || m.size === s;
  const count = (t: string, r: string, s: string) => meta.filter((m) => tierOk(m, t) && roomOk(m, r) && sizeOk(m, s)).length;
  const shown = meta.map((m) => tierOk(m, tier) && roomOk(m, room) && sizeOk(m, size));
  const shownCount = shown.filter(Boolean).length;

  return (
    <>
      <div className="mt-5 sm:mt-8 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6">
        {sizes.length > 0 && (
          <div className="chip-row flex flex-wrap items-center gap-2" role="group" aria-label="Filter rugs by size in feet">
            <FilterPill active={size === "all"} onClick={() => pick(tier, room, "all")} label="All sizes" />
            {sizes.filter((s) => size === s.id || count(tier, room, s.id) > 0).map((s) => (
              <FilterPill key={s.id} active={size === s.id} onClick={() => pick(tier, room, s.id)} label={/^\d|^Up/.test(s.label) ? `${s.label} ft` : s.label} />
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <select aria-label="Filter picks by price level" value={tier} onChange={(e) => pick(e.target.value, room)} className={menu(tier !== "all")}>
            <option value="all">Any budget</option>
            {TIERS.filter((t) => tier === t.id || count(t.id, room, size) > 0).map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
          {rooms.length > 1 && (
            <select aria-label="Filter picks by room" value={room} onChange={(e) => pick(tier, e.target.value)} className={menu(room !== "all")}>
              <option value="all">All rooms</option>
              {rooms.filter((r) => room === r.id || count(tier, r.id, size) > 0).map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {shownCount} of {meta.length} picks
      </p>
      {shownCount === 0 && (
        <p className="mt-8 text-ink-2">
          No picks match these filters.{" "}
          <button type="button" onClick={() => pick("all", "all", "all")} className="underline underline-offset-2 hover:text-ink cursor-pointer">
            Show all picks
          </button>
        </p>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10 mt-8">
        {cards.map((c, i) => (
          <div key={i} hidden={!shown[i]} className="flex flex-col gap-2">
            {c}
          </div>
        ))}
      </div>
    </>
  );
}
