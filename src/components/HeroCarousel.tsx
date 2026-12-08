"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { priceLabel } from "@/lib/price";
import { RoomImg } from "@/components/RoomImg";
import { seasonOf, seasonalOrder } from "@/lib/season";

export type HeroRoom = {
  slug: string;
  title: string;
  roomImage: string;
  // products worth tagging in the hero (hotspot in the readable middle of the photo)
  tags: { number: number; name: string; priceRange: string; x: number; y: number; store?: string }[];
};

const wrap = (i: number, n: number) => ((i % n) + n) % n;

/** Hero collage that pages through every room: the current room sits large in the middle with a live
 *  product tag, the previous and next rooms sit small behind it. Arrows, keyboard and swipe all page. */
export function HeroCarousel({ rooms: given }: { rooms: HeroRoom[] }) {
  // The first room (seasonal at build time) renders in the static HTML so the hero photo paints without JS
  // (LCP, 2026-12-08 round 2). After mount only the REST is shuffled, so the visible photo never swaps; the
  // first room changes only if the visitor's own date is in a different season than the build.
  // The side photos wait for the shuffle (they would otherwise download a photo that is replaced at once).
  const [rooms, setRooms] = useState(given);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const ordered = seasonalOrder(given, seasonOf(Date.now()));
    const first = ordered[0];
    const rest = given.filter((r) => r.slug !== first.slug);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    setRooms([first, ...rest]);
    setReady(true);
  }, [given]);
  const n = rooms.length;
  const [index, setIndex] = useState(0);
  const [visits, setVisits] = useState(0); // changes the tagged product on every step
  const touchX = useRef<number | null>(null);

  const go = useCallback((step: number) => {
    setIndex((i) => wrap(i + step, n));
    setVisits((v) => v + 1);
  }, [n]);

  // Warm the cache for the rooms one more step away, so paging never shows a blank photo
  useEffect(() => {
    if (!ready) return;
    for (const d of [-2, 2]) {
      const img = new Image();
      // same file the <picture> will pick (WebP at the side/main size), not the full JPG
      const src = rooms[wrap(index + d, n)].roomImage;
      img.src = src.replace(/^\/images\/rooms\/(room-\d+)\.jpg$/, "/images/rooms/webp/$1-800.webp");
    }
  }, [index, n, rooms, ready]);

  const current = rooms[index];
  const prev = rooms[wrap(index - 1, n)];
  const next = rooms[wrap(index + 1, n)];
  const tag = current.tags.length ? current.tags[visits % current.tags.length] : null;

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="Browse the rooms"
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
      {/* hero-stage: on hover the side cards fan out and the main card lifts (globals.css, mouse devices only) */}
      <div className="hero-stage relative h-[340px] sm:h-[540px]">
        <button
          type="button"
          onClick={() => go(-1)}
          tabIndex={-1}
          aria-hidden="true"
          className="hero-float-a hero-side hero-side-l absolute left-0 top-10 w-[38%] aspect-[2/3] rounded-2xl overflow-hidden bg-surface-2 shadow-lg rotate-[-3deg] hidden sm:block opacity-90 hover:opacity-100"
        >
          {ready && <RoomImg key={prev.slug} src={prev.roomImage} sizes="220px" alt="" width={1000} height={1500} fetchPriority="low" className="hero-in w-full h-full object-cover" />}
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          tabIndex={-1}
          aria-hidden="true"
          className="hero-float-b hero-side hero-side-r absolute right-0 bottom-0 w-[34%] aspect-[2/3] rounded-2xl overflow-hidden bg-surface-2 shadow-lg rotate-[3deg] hidden sm:block opacity-90 hover:opacity-100"
        >
          {ready && <RoomImg key={next.slug} src={next.roomImage} sizes="200px" alt="" width={1000} height={1500} fetchPriority="low" className="hero-in w-full h-full object-cover" />}
        </button>

        <div className="hero-main absolute left-1/2 -translate-x-1/2 top-0 h-full aspect-[2/3] max-w-[72%] sm:max-w-none">
          <a
            key={current.slug}
            href={`/room/${current.slug}/`}
            className={`${visits > 0 ? "hero-in " : ""}block w-full h-full rounded-2xl overflow-hidden bg-surface-2 shadow-2xl ring-4 ring-canvas`}
            aria-label={current.title}
          >
            {/* slow zoom anchored on the tagged product, so the tag stays on its item */}
            <RoomImg
              src={current.roomImage}
              sizes="(min-width: 640px) 360px, 72vw"
              alt={current.title}
              className="hero-breathe w-full h-full object-cover"
              style={{ transformOrigin: tag ? `${tag.x}% ${tag.y}%` : "50% 50%" }}
              width={1000}
              height={1500}
              fetchPriority="high"
            />
          </a>
          {tag && (
            <a
              key={`${current.slug}-${tag.number}`}
              href={`/room/${current.slug}/#product-${tag.number}`}
              // the label opens toward the middle of the photo so it never runs off the edge (or the screen)
              className={`hero-tag absolute z-10 flex items-center gap-2 ${tag.x > 50 ? "flex-row-reverse" : ""}`}
              style={{
                left: `${Math.min(Math.max(tag.x, 12), 88)}%`,
                top: `${tag.y}%`,
                // `translate`, not `transform`: the pop-in animation owns transform
                translate: tag.x > 50 ? "calc(-100% + 12px) -50%" : "-12px -50%",
              }}
            >
              <span className="w-6 h-6 rounded-full bg-accent ring-[3px] ring-white shadow-md shrink-0" />
              <span className="min-w-0 rounded-lg bg-surface px-3 py-1.5 shadow-lg text-xs leading-tight text-ink max-w-[9.5rem] sm:max-w-[11rem]">
                <span className="font-semibold line-clamp-2">{tag.name}</span>
                <span className="text-muted">{tag.store === "etsy" ? `${tag.priceRange} on Etsy` : `${priceLabel(tag)} on Amazon`}</span>
              </span>
            </a>
          )}

          {/* Arrows sit on the edges of the main photo; on phones just outside it, clear of the product tag (2026-12-08) */}
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous room"
            className="absolute z-20 left-0 top-1/2 -translate-x-[calc(100%+6px)] sm:-translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-surface/95 text-ink shadow-lg ring-1 ring-line flex items-center justify-center hover:bg-surface transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next room"
            className="absolute z-20 right-0 top-1/2 translate-x-[calc(100%+6px)] sm:translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-surface/95 text-ink shadow-lg ring-1 ring-line flex items-center justify-center hover:bg-surface transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
      </div>

      <p className="mt-5 text-center text-sm text-ink-2" aria-live="polite">
        <a href={`/room/${current.slug}/`} className="font-semibold text-ink hover:underline underline-offset-4">{current.title}</a>
      </p>
    </div>
  );
}
