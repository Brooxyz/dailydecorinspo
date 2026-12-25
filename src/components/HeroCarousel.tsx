"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ProductImg, RoomImg } from "@/components/RoomImg";
import { seasonOf, roomNumber, CHRISTMAS_ROOMS, JANUARY_ROOMS, type Season } from "@/lib/season";

export type HeroRoom = {
  slug: string;
  title: string;
  roomImage: string;
  // products worth tagging in the hero (hotspot in the readable middle of the photo)
  tags: { number: number; name: string; image: string; x: number; y: number }[];
};

const wrap = (i: number, n: number) => ((i % n) + n) % n;

const SEASON_SHARE = 0.7; // chance that the next slot (and so the first photo) is a seasonal room

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Random order with seasonal rooms over-weighted: ~70% of the first slots are seasonal, never all of them. */
function weightedOrder<T extends { slug: string }>(rooms: T[], season: Season): T[] {
  const pin = new Set(season === "christmas" ? CHRISTMAS_ROOMS : season === "january" ? JANUARY_ROOMS : []);
  const seasonal = shuffle(rooms.filter((r) => pin.has(roomNumber(r.slug))));
  const other = shuffle(rooms.filter((r) => !pin.has(roomNumber(r.slug))));
  const out: T[] = [];
  while (seasonal.length || other.length) {
    const takeSeasonal = seasonal.length && (!other.length || Math.random() < SEASON_SHARE);
    out.push((takeSeasonal ? seasonal : other).shift()!);
  }
  return out;
}

// Phones and tablets show the photo at 4:5 instead of 2:3 so the shelf fits on the first screen. The crop takes 1/12 off the top and
// bottom, so a hotspot's height is re-mapped to the visible part (used through a CSS variable, no JS measuring).
const cropY = (y: number) => ((y / 100) * 1.5 - 0.125) / 1.25 * 100;

/** The idea of the site in one block: a room photo with numbers, and the shelf with the same numbers. Arrows, keyboard
 *  and swipe page through every room; it never moves on its own (Baymard: most people never see later slides, and
 *  auto-rotation on phones hurts). */
export function HeroCarousel({ rooms: given }: { rooms: HeroRoom[] }) {
  // The build-time first room renders in the static HTML (the photo paints without JS). After mount the order is
  // redrawn on every visit (2026-12-17, user: "the middle photo never changes"): each slot is a seasonal room with
  // probability SEASON_SHARE while seasonal rooms are left, otherwise any other room.
  const [rooms, setRooms] = useState(given);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setRooms(weightedOrder(given, seasonOf(Date.now())));
    setReady(true);
  }, [given]);
  const n = rooms.length;
  const [index, setIndex] = useState(0);
  const [moved, setMoved] = useState(false);
  const touchX = useRef<number | null>(null);
  const go = useCallback((step: number) => { setIndex((i) => wrap(i + step, n)); setMoved(true); }, [n]);

  // Warm the cache for the next photo (both neighbours once someone pages), so paging never shows a blank photo
  useEffect(() => {
    if (!ready) return;
    for (const d of moved ? [-1, 1] : [1]) {
      const img = new Image();
      // same file the <picture> will pick (WebP), not the full JPG
      img.src = rooms[wrap(index + d, n)].roomImage.replace(/^\/images\/rooms\/(room-\d+)\.jpg$/, "/images/rooms/webp/$1-800.webp");
    }
  }, [index, n, rooms, ready, moved]);

  const current = rooms[index];
  const href = `/room/${current.slug}/`;
  const tags = current.tags;
  const arrow = "grid place-items-center w-11 h-11 rounded-full bg-white text-[#1c1c1a] shadow-[0_1px_6px_rgb(0_0_0/0.25)] hover:bg-[#1c1c1a] hover:text-white transition-colors cursor-pointer";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Browse the rooms"
      className="max-sm:-mx-4 grid grid-cols-[minmax(0,1fr)_3.75rem] sm:grid-cols-[minmax(0,1fr)_9.5rem] xl:grid-cols-[minmax(0,1fr)_12rem] sm:max-w-[50rem] lg:max-w-[42rem] xl:max-w-none lg:ml-auto"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="relative aspect-[4/5] lg:aspect-[2/3] overflow-hidden bg-surface-2">
        <a href={href} aria-label={current.title} className="block w-full h-full">
          <RoomImg
            key={current.slug}
            src={current.roomImage}
            sizes="(min-width: 1280px) 520px, (min-width: 640px) 480px, 100vw"
            alt={current.title}
            className={`${moved ? "hero-in " : ""}w-full h-full object-cover`}
            width={1000}
            height={1500}
            fetchPriority="high"
          />
        </a>
        {tags.map((t) => (
          <a
            key={`${current.slug}-${t.number}`}
            href={`${href}#product-${t.number}`}
            aria-label={`${t.number}. ${t.name}`}
            className="absolute z-10 grid place-items-center w-11 h-11 -translate-x-1/2 -translate-y-1/2 left-[var(--x)] top-[var(--y4)] lg:top-[var(--y)] hover:z-20"
            style={{ "--x": `${t.x}%`, "--y": `${t.y}%`, "--y4": `${cropY(t.y)}%` } as React.CSSProperties}
          >
            <span className="piece-no w-7 h-7 text-sm ring-2 ring-white shadow-md">{t.number}</span>
          </a>
        ))}
        <div className="absolute z-20 top-3 right-3 flex gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Previous room" className={arrow}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next room" className={arrow}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
      </div>

      {/* The shelf beside the photo, all of its pieces in view */}
      <div className="bg-well relative">
        <div key={current.slug} className="absolute inset-0 flex flex-col">
          {tags.map((t) => (
            <a
              key={`${current.slug}-${t.number}`}
              href={`${href}#product-${t.number}`}
              title={t.name}
              className="group relative flex-1 min-h-0"
            >
              <ProductImg
                src={t.image}
                sizes="(min-width: 640px) 160px, 60px"
                alt={t.name}
                width={400}
                height={400}
                className="absolute inset-0 w-full h-full object-contain p-1.5 mix-blend-multiply group-hover:scale-[1.06] transition-transform duration-300"
              />
              <span className="piece-no absolute left-0.5 top-0.5 sm:left-3 sm:top-3 w-[1.125rem] h-[1.125rem] sm:w-6 sm:h-6 text-xs">{t.number}</span>
            </a>
          ))}
        </div>
      </div>

      <p className="col-span-2 !max-w-none max-sm:px-4 pt-3 flex items-baseline justify-between gap-4" aria-live="polite">
        <a href={href} className="font-display text-lg leading-snug text-ink hover:underline underline-offset-4">{current.title}</a>
        <a href={href} className="shrink-0 text-sm font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink">Shop the room</a>
      </p>
    </div>
  );
}
