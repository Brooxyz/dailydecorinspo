import roomsData from "@/data/rooms.json";
import { RoomsExplorer } from "@/components/RoomsExplorer";
import { HeroCarousel, type HeroRoom } from "@/components/HeroCarousel";
import { NewSinceVisit } from "@/components/NewSinceVisit";
import { EmailSignup } from "@/components/EmailSignup";
import { AnimatedGuideCard, GuideIcon } from "@/components/GuideAnim";
import { findsBySlug, liveFindTypes } from "@/lib/finds";
import type { Product } from "@/components/ProductCard";
import { GUIDES } from "@/lib/guides";
import { ROUNDUPS } from "@/lib/roundups";
import { PrintableCard } from "@/components/GuideParts";
import { GIFT_GUIDES } from "@/lib/gifts";

export default function HomePage() {
  const rooms = roomsData.rooms;
  // Hero collage pages through every room, newest first; each room offers the products whose tag
  // sits in the readable middle of its photo, and the tagged one changes on every step
  const heroRooms: HeroRoom[] = [...rooms].reverse().map((r) => {
    const tags = (r.products as Product[])
      .filter((p) => p.hotspot && p.hotspot.y > 30 && p.hotspot.y < 80)
      .map((p) => ({ number: p.number, name: p.name, priceRange: p.priceRange, x: p.hotspot!.x, y: p.hotspot!.y, store: p.store }));
    return { slug: r.slug, title: r.title, roomImage: r.roomImage, tags };
  });
  const finds = findsBySlug();

  return (
    <>
      {/* Hero: a real room with a real, shoppable tag */}
      <section className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 pt-5 pb-14 sm:pt-16 sm:pb-20 grid gap-8 lg:gap-10 lg:grid-cols-[1fr_1.05fr] items-center">
        <div className="max-w-xl">
          <h1 className="font-display text-[2.6rem] leading-[1.05] sm:text-6xl font-medium text-ink tracking-tight">
            Rooms you can buy, piece by piece.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-ink-2 max-w-[34rem]">
            Cozy, livable corners styled with well-reviewed Amazon finds. Tap any piece in the photo to see exactly
            what it is, then add one item or the whole room to your Amazon cart.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#rooms"
              className="px-6 py-3 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
            >
              Browse the rooms
            </a>
            <a
              href="#shop-by-piece"
              className="px-6 py-3 rounded-full border border-line text-ink font-semibold text-sm hover:border-muted transition-colors"
            >
              Shop by piece
            </a>
          </div>
          <div className="mt-6 flex flex-col gap-3 max-w-sm">
            <AnimatedGuideCard
              href="/guides/"
              delay={300}
              className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm hover:border-muted transition-colors"
            >
              {/* ruler: swings into place, then its marks tick in (ga-* classes in globals.css) */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ga shrink-0 text-accent overflow-visible">
                <g className="ga-ruler">
                  <path d="M3 17L17 3l4 4L7 21z" />
                  <path className="ga-tick ga-tick1" d="M7 13l2 2" />
                  <path className="ga-tick ga-tick2" d="M10 10l2 2" />
                  <path className="ga-tick ga-tick3" d="M13 7l2 2" />
                </g>
              </svg>
              <span>
                <span className="block font-semibold text-ink">Not sure what size to buy?</span>
                <span className="block text-ink-2">Rug, curtain, art and lighting calculators</span>
              </span>
            </AnimatedGuideCard>
            <AnimatedGuideCard
              href="/guides/color-palette/"
              delay={550}
              className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm hover:border-muted transition-colors"
            >
              {/* mini palette: four colors from our rooms; the squares pop in one by one */}
              <span className="ga grid grid-cols-2 gap-0.5 shrink-0 w-[22px] h-[22px] rounded-md overflow-hidden" aria-hidden="true">
                <span className="ga-pop ga-sw1" style={{ background: "#ece2d2" }} />
                <span className="ga-pop ga-sw2" style={{ background: "#c39a74" }} />
                <span className="ga-pop ga-sw4" style={{ background: "#6b7d5f" }} />
                <span className="ga-pop ga-sw3" style={{ background: "#4a3a30" }} />
              </span>
              <span>
                <span className="block font-semibold text-ink">Pick a color palette</span>
                <span className="block text-ink-2">See our palettes, check your own</span>
              </span>
            </AnimatedGuideCard>
            <AnimatedGuideCard
              href="/quiz/"
              delay={800}
              className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm hover:border-muted transition-colors"
            >
              {/* compass: the needle swings, settles on a direction, then a small sparkle pops (ga-* classes in globals.css) */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ga shrink-0 text-accent overflow-visible">
                <circle cx="12" cy="12" r="9" />
                <g className="ga-needle">
                  <path d="M15.5 8.5 13.3 13.3 8.5 15.5 10.7 10.7Z" fill="currentColor" fillOpacity="0.25" />
                  <circle cx="12" cy="12" r="0.6" fill="currentColor" />
                </g>
                <path className="ga-pop ga-spark" d="M20 2.5v3M18.5 4h3" strokeWidth="1.6" />
              </svg>
              <span>
                <span className="block font-semibold text-ink">Not sure where to start?</span>
                <span className="block text-ink-2">Take the 30-second style quiz</span>
              </span>
            </AnimatedGuideCard>
          </div>
        </div>

        {/* Phones: the room photo comes first; visitors from Pinterest/TikTok expect a picture, not a paragraph */}
        <div className="order-first lg:order-none">
          <HeroCarousel rooms={heroRooms} />
        </div>
      </section>

      {/* Seasonal: Christmas gift guides (December). Remove after the holidays. */}
      <section className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 pb-10">
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <div className="flex-1">
            <p className="text-sm font-semibold text-sage">Christmas gift guides</p>
            <p className="font-display text-2xl text-ink mt-1 leading-snug">Cozy gifts, picked from best-sellers and our rooms</p>
            <p className="text-sm text-ink-2 mt-1">Checked in stock, in the exact version shown.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {GIFT_GUIDES.slice(0, 4).map((g) => (
              <a
                key={g.slug}
                href={`/gifts/${g.slug}/`}
                className="px-4 py-2 rounded-full bg-accent text-accent-ink text-sm font-semibold hover:bg-accent-hover transition-colors"
              >
                {g.title.replace(/^Christmas /, "").replace(/^Cozy Christmas /, "Cozy ")}
              </a>
            ))}
            <a
              href="/gifts/"
              className="px-4 py-2 rounded-full border border-line text-ink text-sm font-semibold hover:border-muted transition-colors"
            >
              All {GIFT_GUIDES.length} gift guides
            </a>
          </div>
        </div>
      </section>

      {/* Returning visitors: what was added since they last came */}
      <NewSinceVisit rooms={heroRooms.map(({ slug, title, roomImage }) => ({ slug, title, roomImage }))} />

      {/* Rooms; the email box sits after the first six cards, so people see rooms before we ask for an email */}
      <div id="rooms" className="scroll-mt-20">
        <RoomsExplorer
          initialRooms={[...rooms].reverse()}
          midSlot={
            <div id="newsletter" className="scroll-mt-24">
              <EmailSignup compact />
            </div>
          }
        />
      </div>

      {/* Shop by piece: roundup pages built from every room */}
      <section id="shop-by-piece" className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 pb-8 scroll-mt-20">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">Shop by piece</h2>
            <p className="mt-2 text-ink-2">Every rug, lamp and shelf from our rooms, grouped and sorted by rating.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {liveFindTypes().map((t) => {
            const items = finds[t.slug] || [];
            const cover = items[0];
            return (
              <a
                key={t.slug}
                href={`/finds/${t.slug}/`}
                className="group rounded-2xl border border-line bg-surface p-3 hover:border-muted transition-colors"
              >
                <div className="aspect-square rounded-xl bg-well overflow-hidden flex items-center justify-center">
                  {cover && (
                    <img
                      src={cover.image}
                      alt=""
                      loading="lazy"
                      className="w-[82%] h-[82%] object-contain mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300"
                    />
                  )}
                </div>
                <p className="mt-3 font-semibold text-ink text-sm">{t.label}</p>
                <p className="text-xs text-muted">{items.length} picks</p>
              </a>
            );
          })}
        </div>
      </section>

      {/* Size guides and budget picks: useful pages that are not rooms */}
      <section id="guides" className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 pt-12 pb-8 scroll-mt-20">
        <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">Get the size right</h2>
        <p className="mt-2 text-ink-2">Pick your room size or tap a common one; the calculator tells you what to buy.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g, i) => (
            <AnimatedGuideCard
              key={g.slug}
              href={`/guides/${g.slug}/`}
              delay={i * 120}
              className="rounded-2xl border border-line bg-surface p-5 hover:border-muted transition-colors"
            >
              <GuideIcon slug={g.slug} />
              <span className="block font-display text-xl text-ink leading-snug mt-3">{GUIDE_SHORT[g.slug] ?? g.title}</span>
              <span className="block text-sm text-ink-2 mt-2 leading-relaxed">{g.summary}</span>
            </AnimatedGuideCard>
          ))}
        </div>
        <h3 className="font-display text-2xl text-ink mt-10">Budget picks</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {ROUNDUPS.map((r) => (
            <a
              key={r.slug}
              href={`/picks/${r.slug}/`}
              className="px-4 py-2 rounded-full border border-line bg-surface text-sm font-medium text-ink-2 hover:text-ink hover:border-muted transition-colors"
            >
              {r.title}
            </a>
          ))}
        </div>
        <PrintableCard />
      </section>
    </>
  );
}

const GUIDE_SHORT: Record<string, string> = {
  "rug-size": "What size rug?",
  "curtain-size": "How to hang curtains",
  "hang-art": "How high to hang art",
  lighting: "Light fixture size",
  "color-palette": "Pick a color palette",
};
