"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HotspotCard, type CardPiece } from "@/components/RoomHotspots";
import { ProductImg, RoomImg } from "@/components/RoomImg";
import { PinterestIcon } from "@/components/SocialIcons";
import { pinSaveUrl, roomPin } from "@/lib/pin";
import { webpSrcSet } from "@/lib/roomImage";
import { seasonOf, roomNumber, CHRISTMAS_ROOMS, JANUARY_ROOMS, type Season } from "@/lib/season";

export type HeroRoom = {
  slug: string;
  title: string;
  roomImage: string;
  // products worth tagging in the hero (hotspot in the readable middle of the photo)
  tags: (Omit<CardPiece, "hotspot" | "description" | "facts"> & { x: number; y: number })[];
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

// Desktop: as wide as the window's height allows (.hero-fit in globals.css), at most its share of the width
const PHOTO_SIZES = "(min-width: 1024px) max(280px, min(36vw, 900px, (100vh - 182px) * 2 / 3)), (min-width: 640px) 480px, 100vw";
const SHELF_SIZES = "(min-width: 1920px) 220px, (min-width: 640px) 160px, 60px";
const STAY = 7000; // how long a room stays before the next one slides in
const SETTLE = 1500; // right after a change by itself, a tap may have been meant for the room before

/** Where the card of a number goes. Phones: under the number when the screen has room for it there, else above it, so the
 *  number stays in view and nothing scrolls. Wider: beside the number, over the shelf or over the text on the left. */
function cardPlace(t: { x: number; y: number }, photo: DOMRect): React.CSSProperties {
  const y = window.matchMedia("(min-width: 1024px)").matches ? t.y : cropY(t.y);
  if (window.matchMedia("(max-width: 639.98px)").matches) {
    const dot = photo.top + (photo.height * y) / 100, below = window.innerHeight - dot, above = dot - 64; // 64: the header
    const side = below >= 290 || below >= above ? { top: `calc(${y}% + 26px)` } : { bottom: `calc(${100 - y}% + 26px)` };
    return { left: 8, right: "calc(0.5rem - 3.75rem)", ...side };
  }
  return {
    width: "17rem",
    // to the right, unless the card would leave the window there (272: its width, plus the 28 px and a little air)
    ...(t.x < 63 && photo.left + (photo.width * t.x) / 100 + 28 + 272 + 8 <= window.innerWidth ? { left: `calc(${t.x}% + 28px)` } : { right: `calc(${100 - t.x}% + 28px)` }),
    ...(y < 25 ? { top: 16 } : y > 75 ? { bottom: 16 } : { top: `${y}%`, translate: "0 -50%" }),
  };
}

/** Loads the file the <picture> will pick, so a photo is there before it slides in. */
function warm(src: string, sizes: string): Promise<unknown> {
  const img = new Image();
  const set = webpSrcSet(src);
  if (set) { img.sizes = sizes; img.srcset = set; } else img.src = src;
  return img.decode().catch(() => undefined);
}

/** The idea of the site in one block: a room photo with numbers, and the shelf with the same numbers.
 *  It starts to move by itself, slowly, every time the page is opened or reloaded (user, 2026-12-25 and 12-27). To keep that
 *  harmless: a pause button, it stops for as long as this page is open once someone uses the arrows, a number or the Pinterest link, it
 *  waits while a pointer, finger or keyboard focus is on it, off screen and in a hidden tab, or a number's card is open. With "reduce
 *  motion" the photo changes without any movement; with data saver only the next photo loads ahead. Changes by itself are not announced. */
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
  // i: the room shown, from: the one sliding out (-1: none), dir: 1 = the right arrow
  const [view, setView] = useState({ i: 0, from: -1, dir: 1, auto: false });
  const { i: index, from, dir, auto } = view;
  const step = useCallback((d: number, byItself: boolean) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // then no slide: the new photo is just there
    setView((v) => ({ i: wrap(v.i + d, n), from: calm ? -1 : v.i, dir: d, auto: byItself }));
  }, [n]);

  const [playing, setPlaying] = useState(false);
  const [paged, setPaged] = useState(false);
  const stop = useCallback(() => setPlaying(false), []); // only for the page that is open: nothing is stored
  const go = useCallback((d: number) => { stop(); setPaged(true); setCard(null); step(d, false); }, [stop, step]);

  // The card of a number (user, 2026-12-26): the product and its Amazon button right here, one page less. Without
  // JavaScript, or with ctrl/cmd, the number is a plain link to the room page.
  const [card, setCard] = useState<{ number: number; place: React.CSSProperties } | null>(null);
  const photo = useRef<HTMLDivElement>(null);
  const openNo = card?.number ?? null;
  const closeCard = useCallback(() => {
    setCard(null);
    if (openNo !== null) window.setTimeout(() => photo.current?.querySelector<HTMLElement>(`[data-now] [data-ev="hero_number"][data-ev-label="${openNo}"]`)?.focus({ preventScroll: true }));
  }, [openNo]);
  useEffect(() => {
    if (openNo === null) return;
    const inside = (t: Element) => !!t.closest('[data-hotspot-card], [data-ev="hero_number"]');
    const onPhoto = (t: Element) => !!t.closest("a") && !!photo.current?.contains(t);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeCard(); };
    // A tap beside the card on the photo (itself a link to the room) only closes the card
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element;
      if (!e.detail || inside(t) || !onPhoto(t)) return;
      e.preventDefault();
      closeCard();
    };
    // Anywhere else: pointerup, because iPhones send no click for plain text; a scroll ends in pointercancel and keeps the card
    const onUp = (e: PointerEvent) => {
      const t = e.target as Element;
      if (inside(t) || onPhoto(t)) return;
      if (t.closest("a, button, input, select, textarea, summary")) setCard(null); else closeCard();
    };
    let w = window.innerWidth;
    const onResize = () => { if (window.innerWidth !== w) { w = window.innerWidth; setCard(null); } };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerup", onUp);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
    };
  }, [openNo, closeCard]);
  useEffect(() => setPlaying(true), []);

  // What holds it for a moment
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [touch, setTouch] = useState(false);
  const [seen, setSeen] = useState(false); // on screen, in a visible tab
  const onButton = (t: EventTarget) => !!button.current?.contains(t as Node);
  useEffect(() => {
    let inView = false;
    const set = () => setSeen(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(([e]) => { inView = e.intersectionRatio >= 0.5; set(); }, { threshold: [0, 0.5] });
    if (box.current) io.observe(box.current);
    document.addEventListener("visibilitychange", set);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", set); };
  }, []);

  // The next photo and its shelf load once the photo on screen is there (both neighbours after someone pages)
  const next = useRef<{ slug: string; done: Promise<unknown> } | null>(null);
  const [painted, setPainted] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const img = box.current?.querySelector<HTMLImageElement>("[data-now] img");
    const t = window.setTimeout(() => { img ? img.decode().catch(() => undefined).then(() => setPainted(true)) : setPainted(true); }, 1200);
    return () => window.clearTimeout(t);
  }, [ready]);
  useEffect(() => {
    if (!painted) return;
    const r = rooms[wrap(index + 1, n)];
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    next.current = { slug: r.slug, done: Promise.all([warm(r.roomImage, PHOTO_SIZES), ...(playing && !saver ? r.tags.map((t) => warm(t.image, SHELF_SIZES)) : [])]) };
    if (paged && !saver) warm(rooms[wrap(index - 1, n)].roomImage, PHOTO_SIZES);
  }, [index, n, rooms, painted, paged, playing]);

  const running = playing && painted && seen && !hover && !focus && !touch && openNo === null;
  const changedAt = useRef(-SETTLE);
  useEffect(() => {
    if (!running) return;
    let live = true;
    const t = window.setTimeout(async () => {
      await next.current?.done;
      if (!live) return;
      changedAt.current = performance.now();
      step(1, true);
    }, STAY);
    return () => { live = false; window.clearTimeout(t); };
  }, [running, index, step]);

  const touchX = useRef<number | null>(null);
  const touchEnd = useRef(0);
  const release = () => { window.clearTimeout(touchEnd.current); touchEnd.current = window.setTimeout(() => setTouch(false), SETTLE); };

  const current = rooms[index];
  const href = `/room/${current.slug}/`;
  const pin = roomPin(current);
  const open = card && current.tags.find((t) => t.number === card.number);
  const moving = from >= 0 && from !== index;
  const layers = moving ? [from, index] : [index];
  const time = { "--slide": `${dir * 100}%`, "--slide-t": auto ? "1100ms" : "450ms" } as React.CSSProperties;
  const ctrl = "group/c grid place-items-center w-11 h-11 cursor-pointer";
  const circle = "grid place-items-center w-9 h-9 rounded-full bg-white text-ink-fixed shadow-[0_1px_6px_rgb(0_0_0/0.25)] group-hover/c:bg-ink-fixed group-hover/c:text-white transition-colors";

  return (
    <div
      ref={box}
      role="region"
      aria-roledescription="carousel"
      aria-label="Browse the rooms"
      className="max-sm:-mx-4 grid grid-cols-[minmax(0,1fr)_3.75rem] sm:grid-cols-[minmax(0,1fr)_9.5rem] hero-fit-box sm:max-w-[50rem] lg:max-w-[42rem] xl:max-w-none lg:ml-auto"
      style={time}
      onKeyDown={(e) => {
        if (openNo !== null) return;
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      }}
      onPointerOver={(e) => { if (e.pointerType === "mouse") setHover(!onButton(e.target)); }}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => setFocus(!onButton(e.target) && e.target.matches(":focus-visible"))}
      onBlur={() => setFocus(false)}
      onClickCapture={(e) => {
        const link = (e.target as Element).closest("a");
        if (!link) return;
        // A link to the room leaves the page, so it needs no stop: after "back" the photo goes on
        if (link.matches('[data-ev="hero_number"], [target="_blank"]')) stop();
        if (performance.now() - changedAt.current < SETTLE) { e.preventDefault(); e.stopPropagation(); changedAt.current = -SETTLE; stop(); } // once: the next tap counts
      }}
      onTouchStart={(e) => { window.clearTimeout(touchEnd.current); setTouch(true); touchX.current = e.touches[0].clientX; }}
      onTouchCancel={() => { touchX.current = null; release(); }}
      onTouchEnd={(e) => {
        release();
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      {/* The card may reach past the photo, so it sits beside the clipped box, not in it */}
      <div ref={photo} className="relative z-20 min-w-0">
      <div className="relative aspect-[4/5] lg:aspect-[2/3] overflow-hidden bg-surface-2">
        {layers.map((l) => {
          const r = rooms[l], now = l === index, to = `/room/${r.slug}/`;
          return (
            <div
              key={r.slug}
              data-now={now || undefined}
              inert={!now}
              className={`absolute inset-0 ${moving ? (now ? "hero-slide-in" : "hero-slide-out") : ""}`}
              onAnimationEnd={(e) => { if (now && e.target === e.currentTarget) setView((v) => ({ ...v, from: -1 })); }}
            >
              <a href={to} aria-label={r.title} className="block w-full h-full">
                <RoomImg
                  src={r.roomImage}
                  sizes={PHOTO_SIZES}
                  alt={r.title}
                  className="w-full h-full object-cover"
                  width={1000}
                  height={1500}
                  fetchPriority="high"
                />
              </a>
              {r.tags.map((t) => (
                <a
                  key={t.number}
                  href={`${to}#product-${t.number}`}
                  aria-label={`${t.number}. ${t.name}`}
                  aria-expanded={now && openNo === t.number}
                  aria-controls="hotspot-card"
                  onClick={(e) => {
                    if (e.ctrlKey || e.metaKey || e.shiftKey || !photo.current) return;
                    e.preventDefault();
                    if (openNo === t.number) return closeCard();
                    setCard({ number: t.number, place: cardPlace(t, photo.current.getBoundingClientRect()) });
                  }}
                  data-ev="hero_number"
                  data-ev-label={String(t.number)}
                  data-ev-room={r.slug}
                  className="absolute z-10 grid place-items-center w-11 h-11 -translate-x-1/2 -translate-y-1/2 left-[var(--x)] top-[var(--y4)] lg:top-[var(--y)] hover:z-20"
                  style={{ "--x": `${t.x}%`, "--y": `${t.y}%`, "--y4": `${cropY(t.y)}%` } as React.CSSProperties}
                >
                  <span className={`piece-no w-7 h-7 text-sm ring-2 shadow-md ${now && openNo === t.number ? "!bg-white !text-piece ring-piece" : "ring-white"}`}>{t.number}</span>
                </a>
              ))}
            </div>
          );
        })}
        {/* Small circles in full-size touch areas: this row covers no number (page.tsx leaves out rooms with one up here) */}
        <div className="absolute z-20 top-1 right-1 flex">
          {ready && (
            <button
              ref={button}
              type="button"
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}
              className={ctrl}
            >
              <span className={circle}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4l13 8-13 8z" />}
                </svg>
              </span>
            </button>
          )}
          <button type="button" onClick={() => go(-1)} aria-label="Previous room" className={ctrl}>
            <span className={circle}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg></span>
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next room" className={ctrl}>
            <span className={circle}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg></span>
          </button>
        </div>
      </div>
      {open && card && (
        <div onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
          <HotspotCard key={open.number} p={open} onClose={closeCard} home={{ room: current.slug, place: card.place }} />
        </div>
      )}
      </div>

      {/* The shelf beside the photo, all of its pieces in view */}
      <div className="bg-well relative overflow-hidden">
        {layers.map((l) => {
          const r = rooms[l], now = l === index;
          return (
            <div key={r.slug} inert={!now} className={`absolute inset-0 bg-well flex flex-col ${moving ? (now ? "hero-fade-in" : "hero-fade-out") : ""}`}>
              {r.tags.map((t) => (
                <a
                  key={t.number}
                  href={`/room/${r.slug}/#product-${t.number}`}
                  title={t.name}
                  data-ev="hero_shelf"
                  data-ev-label={String(t.number)}
                  data-ev-room={r.slug}
                  className="group relative flex-1 min-h-0"
                >
                  <ProductImg
                    src={t.image}
                    sizes={SHELF_SIZES}
                    alt={t.name}
                    width={400}
                    height={400}
                    className="absolute inset-0 w-full h-full object-contain p-1.5 mix-blend-multiply group-hover:scale-[1.06] transition-transform duration-300"
                  />
                  <span className="piece-no absolute left-0.5 top-0.5 sm:left-3 sm:top-3 w-[1.125rem] h-[1.125rem] sm:w-6 sm:h-6 text-xs">{t.number}</span>
                </a>
              ))}
            </div>
          );
        })}
      </div>

      {/* Two title lines are kept free on phones, so a longer name never pushes the page down */}
      <div className="col-span-2 max-sm:px-4 pt-3" aria-live={playing ? "off" : "polite"}>
        <p className="!max-w-none max-sm:min-h-[3.125rem] font-display text-lg leading-snug text-ink">
          <a href={href} className="line-clamp-2 sm:line-clamp-1 text-balance hover:underline underline-offset-4">{current.title}</a>
        </p>
        <p className="!max-w-none flex flex-wrap gap-x-6 text-sm font-semibold text-ink">
          <a href={href} className="inline-flex items-center min-h-11 underline underline-offset-4 decoration-line-strong hover:decoration-ink">Shop the room</a>
          {/* Always the room on screen: reaching this link stops the movement */}
          <a href={pinSaveUrl(pin.pageUrl, pin.imageUrl, pin.title)} target="_blank" rel="noopener noreferrer" onFocus={stop} className="inline-flex items-center gap-1.5 min-h-11 underline underline-offset-4 decoration-line-strong hover:decoration-ink">
            <PinterestIcon />
            Save to Pinterest
          </a>
        </p>
      </div>
    </div>
  );
}
