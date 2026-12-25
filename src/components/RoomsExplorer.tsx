"use client";

import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CardRoom as Room } from "@/lib/catalog";
import { RoomCard } from "@/components/RoomCard";
import { RoomImg } from "@/components/RoomImg";
import palettes from "@/data/palettes.json";
import { KeepHandy } from "@/components/KeepHandy";
import { ROOM_GROUPS } from "@/lib/groups";
import { SearchLinks, SearchPieces } from "@/components/SearchResults";
import { roomCodeIn, search } from "@/lib/search";
import { useSearch } from "@/lib/useSearch";
import { seasonOf, seasonalOrder, type Season } from "@/lib/season";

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
// Rooms per width so the card closes a full row: 3/5 columns 14, 2 columns 13 (phones too), 4 columns 11.
const FIRST_SHOWN = 14;
const MID_AFTER = 14; // the email signup follows the "See all" card

export function RoomsExplorer({ initialRooms, midSlot, buildMs, pieceTypes = [] }: { initialRooms: Room[]; midSlot?: ReactNode; buildMs: number; pieceTypes?: { slug: string; label: string }[] }) {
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
  // Each type shows a real room of that type (Baymard: 39% of shops miss clear category thumbnails); the picture for
  // "All rooms" is a room no type uses. Built from the plain newest-first list, so it does not change with the season.
  const typeTabs = [...GROUPS, { id: "more", label: "More rooms", cats: [] as string[] }]
    .filter((g) => counts[g.id])
    .map((g) => ({ id: g.id, label: g.label, photo: initialRooms.find((r) => groupOf(r.category) === g.id)!.roomImage }));
  const tabs = [
    { id: "all", label: "All rooms", photo: initialRooms.find((r) => !typeTabs.some((t) => t.photo === r.roomImage))?.roomImage ?? initialRooms[0].roomImage },
    ...typeTabs,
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
  const moods = MOODS.filter((m) => initialRooms.some((r) => moodOf(r.slug).includes(m.id)));

  // Quick find: a room code from a video ("04", "room 4", "ROOM04"), or any words (lib/search.ts). The index loads with the
  // first search; until then, and offline, the words of the room itself decide.
  const q = query.trim();
  const code = roomCodeIn(q);
  const { data, failed } = useSearch(!!q);
  const titles = useMemo(() => new Map(initialRooms.map((r) => [r.slug, r.title])), [initialRooms]);
  const found = useMemo(() => (q && data && code === undefined ? search(q, data.engine) : null), [q, data, code]);
  const byWords = () => {
    if (found) return found.rooms.map((slug) => initialRooms.find((r) => r.slug === slug)!).filter(Boolean);
    const words = q.toLowerCase().split(/\s+/);
    return ordered.filter((r) => words.every((w) => `${r.title} ${r.subtitle} ${r.category} ${r.tags.join(" ")}`.toLowerCase().includes(w)));
  };
  // A search looks through every room, ignoring the type and palette filters
  const filteredRooms = code !== undefined
    ? ordered.filter((r) => Number(r.slug.match(/-(\d+)$/)?.[1]) === code)
    : q
    ? byWords()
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
      aria-label="Show all rooms"
      className="group w-full self-start text-left cursor-pointer"
    >
      <span className="grid grid-cols-3 grid-rows-[repeat(3,minmax(0,1fr))] gap-0.5 aspect-[3/4] bg-canvas">
        {pick.map((k) => hiddenPool[k] && (
          <span key={hiddenPool[k].id} className="relative overflow-hidden">
            <RoomImg
              src={hiddenPool[k].roomImage}
              sizes="140px"
              alt=""
              width={1000}
              height={1500}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </span>
        ))}
      </span>
      <span className="mt-3 flex min-h-11 items-center justify-center rounded-btn bg-ink px-4 text-canvas text-[0.95rem] font-semibold group-hover:bg-ink-2 transition-colors">
        Show all rooms
      </span>
    </button>
  );

  return (
    <>
      <section className="max-w-6xl page-wrap mx-auto px-4 pt-10 sm:pt-16 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-5">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-ink">{q ? "Search results" : "The rooms"}</h2>
            {!q && season !== "none" && (
              <p className="mt-2 text-ink-2">
                {season === "christmas" ? "Christmas rooms first, then the newest." : "January reset rooms first, then the newest."}
              </p>
            )}
          </div>
          <label className="relative w-full sm:max-w-[16rem]">
            <span className="sr-only">Search rooms or pieces</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search rooms or pieces"
              className="w-full h-11 rounded-btn border border-line bg-surface pl-10 pr-4 text-base sm:text-sm text-ink placeholder:text-muted"
            />
          </label>
        </div>
        {notFound && (
          <p role="status" className="mb-4 rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2">
            We couldn&apos;t find room &quot;{notFound}&quot;. Here are all our rooms: search by name, piece or code above.
          </p>
        )}
        {/* Room types as photo tiles. `relative` keeps sr-only spans inside the scroll box (without it they widened the
            page to ~1000px and the header menu opened off-screen, 12-16) */}
        {!q && <><div className="scroll-row relative max-sm:-mx-4 max-sm:px-4 max-sm:scroll-px-4 items-start gap-3 lg:grid lg:grid-cols-7 lg:gap-5" role="group" aria-label="Filter rooms by type">
          {tabs.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => pickCategory(cat.id)}
                className="group w-[6.5rem] sm:w-32 lg:w-auto text-left cursor-pointer"
              >
                <span className={`block aspect-square overflow-hidden bg-surface-2 ${isActive ? "outline-2 outline-offset-2 outline-ink" : ""} m-1`}>
                  <RoomImg src={cat.photo} sizes="(min-width: 1024px) 200px, 120px" alt="" width={1000} height={1500} loading="lazy" className="w-full h-full object-cover object-[50%_60%] group-hover:scale-[1.04] transition-transform duration-500" />
                </span>
                <span className={`block mx-1 mt-2 text-sm leading-snug text-ink group-hover:underline underline-offset-4 ${isActive ? "font-semibold" : ""}`}>{cat.label}</span>
              </button>
            );
          })}
        </div>
        <div className="scroll-row relative mt-6 items-center gap-2 max-sm:-mx-4 max-sm:px-4 max-sm:scroll-px-4 sm:flex-wrap" role="group" aria-label="Filter rooms by color palette">
          <span className="text-sm text-ink-2 mr-1">Palette</span>
          {[{ id: "all", label: "Any", swatch: [] as string[] }, ...moods].map((m) => {
            const isActive = selectedMood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedMood(m.id)}
                className={`whitespace-nowrap inline-flex items-center gap-2 min-h-10 px-3 rounded-btn text-sm font-medium transition-colors border cursor-pointer ${
                  isActive ? "bg-ink text-canvas border-ink" : "bg-surface text-ink border-line"
                }`}
              >
                {m.swatch.length > 0 && (
                  <span className="flex h-4 w-8 overflow-hidden" aria-hidden="true">
                    {m.swatch.map((c) => (
                      <span key={c} className="flex-1" style={{ background: c }} />
                    ))}
                  </span>
                )}
                {m.label}
              </button>
            );
          })}
        </div>
        </>}
        {q && found && <SearchLinks found={found} query={query} pieceTypes={pieceTypes} />}
        {q && found && !found.roomsFirst && <SearchPieces found={found} query={query} titles={titles} />}
        {q && !found && code === undefined && !failed && <p role="status" className="mt-6 text-ink-2">Searching...</p>}
        {q && (code !== undefined || failed) && filteredRooms.length === 0 && (
          <p role="status" className="mt-6 text-ink-2">
            {code !== undefined ? <>There is no room {code} yet.</> : <>No room matches &quot;{q}&quot;.</>}{" "}
            <a href="/finds/" className="text-ink underline underline-offset-4">Shop by piece</a> instead.
          </p>
        )}
        {q && filteredRooms.length > 0 && <h3 className="mt-10 font-display text-2xl text-ink">Rooms</h3>}
        {q && (
          <button type="button" className={`${filteredRooms.length ? "mt-2" : "mt-6"} min-h-11 text-sm text-ink underline underline-offset-4 cursor-pointer`} onClick={() => setQuery("")}>
            Clear the search and show all rooms
          </button>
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
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-12">
          {filteredRooms.map((room, i) => {
            // before "Show all": only the first FIRST_SHOWN cards (the rest stay in the HTML for SEO)
            // full rows with the "See all" card last: 2 columns 13 rooms, 4 columns 11 (sm 2 col, lg 3, xl 4, 3xl 5)
            const edgeHide = !limited ? "" : i === 13 ? "max-lg:hidden xl:max-3xl:hidden" : i >= 11 && i < 13 ? "xl:max-3xl:hidden" : "";
            const mobileHidden = limited && i >= FIRST_SHOWN ? "hidden" : "";
            return (
              <Fragment key={room.id}>
                <RoomCard room={room} isNew={newSlugs.has(room.slug)} className={mobileHidden || edgeHide} phoneBlank={!!mobileHidden || (limited && i === 13)} dataCard />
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

          <div className={`${limited ? "hidden" : ""} bg-surface-2 max-sm:col-span-2 flex items-center justify-center min-h-[320px] p-8`}>
            <div className="text-center max-w-xs flex flex-col items-center">
              <p className="font-display text-2xl text-ink">New rooms are on the way</p>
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
        {q && found?.roomsFirst && <SearchPieces found={found} query={query} titles={titles} />}
      </section>
    </>
  );
}
