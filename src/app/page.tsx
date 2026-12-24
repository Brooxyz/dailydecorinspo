import type { Metadata } from "next";
import roomsData from "@/data/rooms.json";
import { SITE_URL, SOCIAL_LINKS } from "@/lib/site";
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
import { PlannerCard } from "@/components/PlannerCard";
import { GIFT_GUIDES } from "@/lib/gifts";
import { GiftFinderStrip } from "@/components/GiftFinder";
import { seasonOf, seasonalOrder } from "@/lib/season";
import { ProductImg } from "@/components/RoomImg";
import { FIX_LISTS, fixItems } from "@/lib/fixes";
import { RotatingPicks } from "@/components/RotatingPicks";
import { slimItem, type RotItem } from "@/lib/rotate";

// Build time: sets the first paint of the seasonal order and cues; the browser re-checks its own date on load
const BUILD_MS = Date.now();

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Daily Decor Inspo — Shop the Room",
    description:
      "Curated room designs with budget-friendly Amazon finds. Shop the exact items from our styled rooms.",
    type: "website",
    siteName: "Daily Decor Inspo",
    url: "/",
    images: [{ url: "/images/og-default.jpg", width: 1200, height: 630, alt: "Styled rooms with linked Amazon products" }],
  },
};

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
  // Pool for "Fresh picks today": up to 3 in-stock Amazon pieces per room (newest rooms first, each ASIN once),
  // slimmed to card fields so the home page HTML stays light
  const freshSeen = new Set<string>();
  const freshPool: RotItem[] = [...rooms].reverse().flatMap((r) =>
    (r.products as Product[])
      .filter((p) => p.store !== "etsy" && p.inStock !== false && !!p.amazonUrl)
      .map((p) => ({ ...p, asin: p.asin || p.amazonUrl!.match(/\/dp\/([A-Z0-9]{10})/)?.[1], roomSlug: r.slug, roomTitle: r.title }))
      .filter((p) => !!p.asin && !freshSeen.has(p.asin) && (freshSeen.add(p.asin), true))
      .slice(0, 3)
      .map(slimItem)
  );

  // WebSite + Organization (item 7, reports-private/iyilestirme-listesi-2026-12-20.md): site name and logo for search
  // results, sameAs ties our social profiles to the site. No Offer/price data (we show no Amazon prices).
  const siteJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: "Daily Decor Inspo", publisher: { "@id": `${SITE_URL}/#org` } },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#org`,
        name: "Daily Decor Inspo",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/icon.png`,
        description: "Daily Decor Inspo publishes AI-styled room ideas where each linked piece goes to its exact listing, plus free size guides for rugs, curtains, art and lighting.",
        knowsAbout: ["Home decor", "Small space decorating", "Rug sizes", "Curtain sizes", "How high to hang art", "Light fixture sizes", "Room color palettes"],
        sameAs: SOCIAL_LINKS.map((s) => s.href),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }} />
      {/* Hero: a real room with a real, shoppable tag */}
      <section className="max-w-6xl page-wrap mx-auto px-4 pt-5 pb-14 sm:pt-16 sm:pb-20 grid gap-8 lg:gap-10 lg:grid-cols-[1fr_1.05fr] items-center">
        <div className="max-w-xl">
          <h1 className="font-display text-[2.2rem] leading-[1.05] sm:text-6xl font-medium text-ink tracking-tight">
            Rooms you can buy, piece by piece.
          </h1>
          {/* Phones get the short line so the buttons sit closer to the photo */}
          <p className="mt-4 sm:mt-6 text-base sm:text-lg leading-relaxed text-ink-2 max-w-[34rem]">
            <span className="sm:hidden">Cozy corners styled with well-reviewed Amazon finds. Tap any piece in the photo to see what it is.</span>
            <span className="hidden sm:inline">
              Cozy, livable corners styled with well-reviewed Amazon finds. Tap any piece in the photo to see exactly
              what it is, then add one item or the whole room to your Amazon cart.
            </span>
          </p>
          <p className="mt-2 text-xs text-muted">AI-styled rooms · each linked piece a real product, hand-matched to its exact listing</p>
          <div className="mt-6 sm:mt-8 flex flex-wrap gap-3">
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
          {/* first slide is in the static HTML (seasonal at build time) so the hero photo is the LCP, no JS wait */}
          <HeroCarousel rooms={seasonalOrder(heroRooms, seasonOf(BUILD_MS))} />
        </div>
      </section>

      {/* Phones: "The rooms" (6 cards + See all) comes right after the hero, then the gift strip (2026-12-08);
          sm and up keep gifts first. Flex order only, so the HTML order (and SEO) is unchanged. */}
      <div className="flex flex-col [&>*]:w-full">
      {/* Gift finder: one tile per gift guide (who it is for) */}
      <GiftFinderStrip guides={GIFT_GUIDES} buildMs={BUILD_MS} />

      {/* Returning visitors: what was added since they last came */}
      <NewSinceVisit rooms={heroRooms.map(({ slug, title, roomImage }) => ({ slug, title, roomImage }))} />

      {/* Rooms; the email box sits after the first twelve cards, so people see rooms before we ask for an email */}
      <div id="rooms" className="scroll-mt-20 max-sm:order-first">
        <RoomsExplorer
          initialRooms={[...rooms].reverse()}
          buildMs={BUILD_MS}
          midSlot={
            <div id="newsletter" className="scroll-mt-24">
              <EmailSignup compact />
            </div>
          }
        />
      </div>
      </div>

      {/* Fresh picks today (2026-12-16): one draw per day from every room, so a return visit shows new pieces */}
      <section id="fresh-picks" className="max-w-6xl page-wrap mx-auto px-4 pt-4 pb-10 scroll-mt-20">
        <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">Fresh picks today</h2>
        <p className="mt-2 text-ink-2">Four pieces from our rooms, a new set every day. Each one is the exact item shown in its room.</p>
        <p className="mt-2 mb-6 text-xs text-muted">
          <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
        </p>
        <RotatingPicks pool={freshPool} count={4} mode="daily" where="home_fresh" />
      </section>

      {/* Shop by piece: roundup pages built from every room */}
      <section id="shop-by-piece" className="max-w-6xl page-wrap mx-auto px-4 pb-8 scroll-mt-20">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">Shop by piece</h2>
            <p className="mt-2 text-ink-2">Every rug, lamp and shelf from our rooms, grouped and sorted by rating.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5 gap-4">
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
                    <ProductImg
                      src={cover.image}
                      sizes="(min-width: 1024px) 260px, 40vw"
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

      {/* Renter & small-space fixes: problem-first lists (/fixes/) */}
      {FIX_LISTS.length > 0 && (
        <section id="fixes" className="max-w-6xl page-wrap mx-auto px-4 pt-12 pb-8 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">Renter &amp; small-space fixes</h2>
              <p className="mt-2 text-ink-2">Small problems, simple fixes: no drill, no remodel, measured to fit.</p>
            </div>
            <a href="/fixes/" className="text-sm font-semibold text-accent hover:text-accent-hover">All fixes →</a>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {FIX_LISTS.map((l) => (
              <a key={l.slug} href={`/fixes/${l.slug}/`} className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-3 hover:border-muted transition-colors">
                <div className="w-20 h-20 shrink-0 rounded-xl bg-well flex items-center justify-center overflow-hidden">
                  {l.items[0] && (
                    <ProductImg src={fixItems(l)[0].image} sizes="80px" alt="" loading="lazy" className="w-[84%] h-[84%] object-contain mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300" />
                  )}
                </div>
                <span>
                  <span className="block font-semibold text-ink leading-snug">{l.short}</span>
                  <span className="block text-xs text-muted mt-1">{l.items.length} fixes · {l.kicker}</span>
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Size guides and budget picks: useful pages that are not rooms */}
      <section id="guides" className="max-w-6xl page-wrap mx-auto px-4 pt-12 pb-8 scroll-mt-20">
        <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink tracking-tight">Get the size right</h2>
        <p className="mt-2 text-ink-2">Pick your room size or tap a common one; the calculator tells you what to buy.</p>
        <PlannerCard className="mt-6" />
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
