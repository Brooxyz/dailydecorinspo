"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import roomsData from "@/data/rooms.json";
import { RoomCard } from "@/components/RoomCard";
import { RoomImg } from "@/components/RoomImg";
import palettes from "@/data/palettes.json";
import { KeepHandy } from "@/components/KeepHandy";
import { ROOM_GROUPS } from "@/lib/groups";
import { seasonOf, seasonalOrder, type Season } from "@/lib/season";

type Room = (typeof roomsData.rooms)[number];

const GROUPS = ROOM_GROUPS;

// Palette moods measured from each room photo (scripts/extract_palettes.py); swatches are representative
const MOODS = [
  { id: "light-airy", label: "Light & airy", swatch: ["#f1ebe2", "#e0d3c1"] },
  { id: "warm-wood", label: "Warm wood", swatch: ["#c39a74", "#7a5238"] },
  { id: "greenery", label: "Greenery & sage", swatch: ["#a7b49a", "#5f7357"] },
  { id: "moody", label: "Moody & dark", swatch: ["#5b5550", "#2a2420"] },
  { id: "warm-neutral", label: "Warm neutral", swatch: ["#e6dccd", "#b9a48c"] },
];

// User 12-17: up to 14 room cards, then a "See all" card in the last grid cell (3x3 collage of rooms not shown yet).
// Rooms per width so the card closes a full row: 1/3/5 columns 14, 2 columns 13, 4 columns 11.
const FIRST_SHOWN = 14;
const MID_AFTER = 14; // the email signup follows the "See all" card

export function RoomsExplorer({ initialRooms, midSlot, buildMs }: { initialRooms: Room[]; midSlot?: ReactNode; buildMs: number }) {
  // Seasonal order (lib/season.ts): first paint uses the build date, then the visitor's own date decides
  const [season, setSeason] = useState<Season>(() => seasonOf(buildMs));
  useEffect(() => setSeason(seasonOf(Date.now())), []);
  const ordered = seasonalOrder(initialRooms, season);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedMood, setSelectedMood] = useState("all");
  const [query, setQuery] = useState("");
  const [notFound, setNotFound] = useState("");
  // /?q=... (from the /links page search) pre-fills the box
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("q");
    if (fromUrl) setQuery(fromUrl);
    // /r/<code> with an unknown code redirects here with ?notfound=<code>
    const missing = new URLSearchParams(window.location.search).get("notfound");
    if (missing) setNotFound(missing.slice(0, 20));
    // Linkable filter: /?cat=kitchen#rooms opens that tab (pins and videos can link one type)
    const cat = new URLSearchParams(window.location.search).get("cat");
    if (cat && [...GROUPS.map((g) => g.id), "more"].includes(cat)) {
      setSelectedCategory(cat);
      setShowAll(true);
    }
  }, []);
  const [showAll, setShowAll] = useState(false);
  const pickCategory = (id: string) => {
    setSelectedCategory(id);
    const url = new URL(window.location.href);
    if (id === "all") url.searchParams.delete("cat");
    else url.searchParams.set("cat", id);
    window.history.replaceState(null, "", url);
  };

  // Six broad tabs instead of one per category (16 chips with one room each were hard to scan).
  // Each card still shows its exact category. A category missing from GROUPS lands in "More rooms".
  const groupOf = (cat: string) => GROUPS.find((g) => g.cats.includes(cat))?.id ?? "more";
  const counts = initialRooms.reduce<Record<string, number>>((acc, r) => {
    const g = groupOf(r.category);
    acc[g] = (acc[g] || 0) + 1;
    return acc;
  }, {});
  const tabs = [
    { id: "all", label: "All rooms", count: initialRooms.length },
    ...[...GROUPS, { id: "more", label: "More rooms", cats: [] as string[] }]
      .filter((g) => counts[g.id])
      .map((g) => ({ id: g.id, label: g.label, count: counts[g.id] })),
  ];

  // "New": the three newest rooms, if they were added within a week of the latest one
  const latest = Math.max(...initialRooms.map((r) => Date.parse(r.createdAt)));
  const newSlugs = new Set(
    [...initialRooms]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 3)
      .filter((r) => latest - Date.parse(r.createdAt) <= 7 * 864e5)
      .map((r) => r.slug)
  );

  const moodOf = (slug: string) => (palettes as Record<string, { moods?: string[] }>)[slug]?.moods ?? [];
  const moodCounts = MOODS.map((m) => ({ ...m, count: initialRooms.filter((r) => moodOf(r.slug).includes(m.id)).length })).filter((m) => m.count);

  // Quick find: a room code from a video ("04", "room 4", "ROOM04") or words from the title
  const q = query.trim().toLowerCase();
  const codeQ = q.match(/^(?:room\s*)?#?0*(\d{1,3})$/)?.[1];
  const matchesQuery = (room: Room) => {
    if (!q) return true;
    if (codeQ) return Number(room.slug.match(/-(\d+)$/)?.[1]) === Number(codeQ);
    const hay = `${room.title} ${room.subtitle} ${room.category} ${room.tags.join(" ")}`.toLowerCase();
    return q.split(/\s+/).every((w) => hay.includes(w));
  };
  // A search looks through every room, ignoring the type and palette filters
  const filteredRooms = q
    ? ordered.filter(matchesQuery)
    : ordered.filter(
        (room) =>
          (selectedCategory === "all" || groupOf(room.category) === selectedCategory) &&
          (selectedMood === "all" || moodOf(room.slug).includes(selectedMood))
      );

  // Limit only the plain, unfiltered list; any search, type or palette filter shows every match
  const limited = !showAll && !q && selectedCategory === "all" && selectedMood === "all" && filteredRooms.length > FIRST_SHOWN;

  // 9 rooms for the collage: from the ones not shown yet, re-picked on every visit (after hydration, so SSR stays stable)
  const hiddenPool = filteredRooms.slice(FIRST_SHOWN);
  const [pick, setPick] = useState<number[]>(() => hiddenPool.slice(0, 9).map((_, k) => k));
  useEffect(() => {
    const idx = hiddenPool.map((_, k) => k);
    for (let k = idx.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
    setPick(idx.slice(0, 9));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hiddenPool.length]);
  const showAllButton = (
    <button
      type="button"
      onClick={(e) => {
        // user 12-17: the card disappears, so bring the first newly opened room to the top of the screen
        const grid = e.currentTarget.parentElement!;
        const cards = () => Array.from(grid.children).filter((c) => c.matches("[data-room-card]")) as HTMLElement[];
        const shown = cards().filter((c) => c.offsetParent !== null).length;
        setShowAll(true);
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const target = cards()[shown];
          if (!target) return;
          const y = target.getBoundingClientRect().top + window.scrollY - 96; // below the sticky header
          window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
        }));
      }}
      aria-label={`Show all ${filteredRooms.length} rooms`}
      className="group relative w-full h-full min-h-[420px] rounded-2xl overflow-hidden border border-line hover:border-muted bg-surface text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="absolute inset-0 grid grid-cols-3 grid-rows-[repeat(3,minmax(0,1fr))] gap-0.5 bg-black">
        {pick.map((k) => hiddenPool[k] && (
          <div key={hiddenPool[k].id} className="relative overflow-hidden">
            <RoomImg
              src={hiddenPool[k].roomImage}
              sizes="140px"
              alt=""
              width={1000}
              height={1500}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-black/35 group-hover:bg-black/25 transition-colors" />
      <div className="relative h-full flex flex-col items-center justify-center text-center p-6">
       <div className="rounded-2xl bg-black/60 backdrop-blur-sm px-6 py-6 flex flex-col items-center shadow-2xl">
        <span className="font-display text-white text-4xl leading-none">{filteredRooms.length}</span>
        <span className="font-display text-white text-2xl leading-tight mt-1">rooms to shop</span>
        <span className="text-white/80 text-sm mt-2">{hiddenPool.length} more beyond this page</span>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent text-accent-ink px-5 min-h-11 font-semibold text-sm shadow-lg group-hover:gap-3 transition-all">
          Show all rooms <span aria-hidden="true">&rarr;</span>
        </span>
       </div>
      </div>
    </button>
  );

  return (
    <>
      <section className="max-w-6xl page-wrap mx-auto px-4 pt-4 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-5">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">The rooms</h2>
            {season !== "none" && (
              <p className="mt-1 text-sm text-ink-2">
                {season === "christmas" ? "Christmas rooms first, then the newest." : "January reset rooms first, then the newest."}
              </p>
            )}
          </div>
          <label className="relative w-full sm:max-w-[16rem]">
            <span className="sr-only">Find a room by code or name</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Room code or name"
              className="w-full rounded-full border border-line bg-surface pl-10 pr-4 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-muted"
            />
          </label>
        </div>
        {notFound && (
          <p role="status" className="mb-4 rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2">
            We couldn&apos;t find room &quot;{notFound}&quot;. Here are all our rooms: search by name or code above.
          </p>
        )}
        {/* Phones: one swipeable row (the wrapped chips took ~a full screen before the first room); wraps from sm up. `relative` keeps the sr-only spans inside the scroll box: without it they widened the page to ~1000px and the header menu opened off-screen (12-16) */}
        <div className="relative flex gap-2 max-sm:-mx-4 max-sm:px-4 max-sm:overflow-x-auto max-sm:pb-1 sm:flex-wrap" role="group" aria-label="Filter rooms by type">
          {tabs.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => pickCategory(cat.id)}
                className={`shrink-0 whitespace-nowrap px-4 py-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer border ${
                  isActive
                    ? "bg-accent text-accent-ink border-accent"
                    : "bg-surface text-ink-2 border-line hover:text-ink hover:border-muted"
                }`}
              >
                {cat.label}
                <span className="sr-only">,</span>
                <span className={`ml-1.5 text-xs ${isActive ? "opacity-80" : "text-muted"}`}>{cat.count}</span>
              </button>
            );
          })}
        </div>
        <div className="relative mt-3 flex items-center gap-2 max-sm:-mx-4 max-sm:px-4 max-sm:overflow-x-auto max-sm:pb-1 sm:flex-wrap" role="group" aria-label="Filter rooms by color palette">
          <span className="shrink-0 text-sm text-muted mr-1">Palette</span>
          {[{ id: "all", label: "Any", swatch: [] as string[], count: 0 }, ...moodCounts].map((m) => {
            const isActive = selectedMood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedMood(m.id)}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                  isActive ? "bg-surface-2 text-ink border-accent" : "bg-surface text-ink-2 border-line hover:text-ink hover:border-muted"
                }`}
              >
                {m.swatch.length > 0 && (
                  <span className="flex h-3.5 w-6 overflow-hidden rounded-full border border-line" aria-hidden="true">
                    {m.swatch.map((c) => (
                      <span key={c} className="flex-1" style={{ background: c }} />
                    ))}
                  </span>
                )}
                {m.label}
                {m.count > 0 && <span className="text-xs text-muted">{m.count}</span>}
              </button>
            );
          })}
        </div>
        {q && filteredRooms.length === 0 && (
          <p className="mt-4 text-sm text-ink-2">
            No room matches &quot;{query}&quot;.{" "}
            <button type="button" className="underline underline-offset-2" onClick={() => setQuery("")}>
              Show all rooms
            </button>
          </p>
        )}
        {!q && filteredRooms.length === 0 && (
          <p className="mt-4 text-sm text-ink-2">
            No room in this type has that palette yet.{" "}
            <button type="button" className="underline underline-offset-2" onClick={() => setSelectedMood("all")}>
              Show any palette
            </button>
          </p>
        )}
      </section>

      <section className="max-w-6xl page-wrap mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 gap-6">
          {filteredRooms.map((room, i) => {
            // before "Show all": only the first FIRST_SHOWN cards (the rest stay in the HTML for SEO)
            // full rows with the "See all" card last: 2 columns 13 rooms, 4 columns 11 (sm 2 col, lg 3, xl 4, 3xl 5)
            const edgeHide = !limited ? "" : i === 13 ? "sm:max-lg:hidden xl:max-3xl:hidden" : i >= 11 && i < 13 ? "xl:max-3xl:hidden" : "";
            const mobileHidden = limited && i >= FIRST_SHOWN ? "hidden" : "";
            return (
              <Fragment key={room.id}>
                <RoomCard room={room} isNew={newSlugs.has(room.slug)} className={mobileHidden || edgeHide} phoneBlank={!!mobileHidden} dataCard />
                {midSlot && limited && i === Math.min(MID_AFTER, filteredRooms.length) - 1 && (
                  <>
                    {/* user 12-17: "Show all" sits right under the first cards, the email box below it */}
                    {limited && filteredRooms.length >= MID_AFTER && showAllButton}
                    <div className={`col-span-full ${mobileHidden}`}>{midSlot}</div>
                  </>
                )}
              </Fragment>
            );
          })}

          {limited && !(midSlot && filteredRooms.length >= MID_AFTER) && showAllButton}

          <div className={`${limited ? "hidden" : ""} rounded-2xl border border-dashed border-line flex items-center justify-center min-h-[320px] bg-surface-2 p-8`}>
            <div className="text-center max-w-xs flex flex-col items-center">
              <p className="font-display text-2xl text-ink">A new room every few days</p>
              <p className="text-sm text-ink-2 mt-3 leading-relaxed">
                <a href="#newsletter" className="text-ink underline underline-offset-4">Get each one by email</a>, keep the
                site handy, or follow{" "}
                <a href="https://pinterest.com/dailydecorinspo_" target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4">
                  @dailydecorinspo_
                </a>{" "}
                on Pinterest.
              </p>
              <KeepHandy className="mt-5 items-center" />
            </div>
          </div>

          {/* opened or filtered list: rooms run on without a break, the email signup moves to the end */}
          {midSlot && !limited && <div className="col-span-full">{midSlot}</div>}
        </div>
      </section>
    </>
  );
}
