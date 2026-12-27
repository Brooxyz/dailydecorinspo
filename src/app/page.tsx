import type { Metadata } from "next";
import { cardRoom, roomsData } from "@/lib/catalog";
import { SITE_URL, SOCIAL_LINKS } from "@/lib/site";
import { RoomsExplorer } from "@/components/RoomsExplorer";
import { HeroCarousel, type HeroRoom } from "@/components/HeroCarousel";
import { NewSinceVisit } from "@/components/NewSinceVisit";
import { EmailSignup } from "@/components/EmailSignup";
import { FollowRow } from "@/components/FollowRow";
import { AnimatedGuideCard, GuideIcon } from "@/components/GuideAnim";
import { findCover, findsBySlug, liveFindTypes } from "@/lib/finds";
import type { Product } from "@/components/ProductCard";
import { GUIDES } from "@/lib/guides";
import { ROUNDUPS } from "@/lib/roundups";
import { PrintableCard } from "@/components/GuideParts";
import { PlannerCard } from "@/components/PlannerCard";
import { GIFT_GUIDES, giftPeople } from "@/lib/gifts";
import { GiftFinderStrip } from "@/components/GiftFinder";
import { roomNumber, seasonOf, seasonalOrder } from "@/lib/season";
import { ProductImg } from "@/components/RoomImg";
import { FIX_LISTS, fixItems } from "@/lib/fixes";
import { RotatingPicks } from "@/components/RotatingPicks";
import { slimItem, type RotItem } from "@/lib/rotate";

// Build time: sets the first paint of the seasonal order and cues; the browser re-checks its own date on load
const BUILD_MS = Date.now();

// Never in the big home photo, in any season (user, 2026-12-27: room 39). Everywhere else these rooms stay as they are.
const NOT_IN_HERO = [39];

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Room Ideas You Can Shop, Piece by Piece | Daily Decor Inspo",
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
  // The hero pages through the rooms whose every piece can carry its number inside the photo, so photo and shelf are
  // always complete (a skipped number looks like a mistake). The other rooms are in the list right below.
  const inFrame = (p: Product) => p.hotspot && p.hotspot.y >= 10 && p.hotspot.y <= 90 && p.hotspot.x >= 5 && p.hotspot.x <= 95 &&
    !(p.hotspot.y < 20 && p.hotspot.x > 45); // top right: the pause button and the arrows sit there
  const heroRooms: HeroRoom[] = [...rooms].reverse().filter((r) => !NOT_IN_HERO.includes(roomNumber(r.slug)) && r.products.length <= 8 && (r.products as Product[]).every(inFrame)).map((r) => {
    const tags = (r.products as Product[])
      .map((p) => ({ number: p.number, name: p.shortName ?? p.name, image: p.image, x: p.hotspot!.x, y: p.hotspot!.y,
        // for the card a number opens
        tier: p.tier, amazonUrl: p.amazonUrl, asin: p.amazonUrl?.includes("/dp/") ? undefined : p.asin, store: p.store, shopUrl: p.shopUrl, inStock: p.inStock, backup: p.inStock === false ? p.backup : undefined }));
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
      {/* Hero: what the site does in one line, then a real room with its shelf. Phones: headline, photo, shelf all fit the
          first screen; the longer text and the buttons follow. */}
      <section className="hero-fit max-w-6xl page-wrap mx-auto px-4 pt-5 sm:pt-10 lg:pt-12 grid grid-cols-1 gap-x-12 xl:gap-x-20 lg:grid-rows-[1fr_auto_auto_1fr]">
        <h1 className="lg:row-start-2 font-display text-[1.9rem] leading-[1.12] sm:text-5xl xl:text-[3.75rem] xl:leading-[1.06] text-ink max-lg:mb-4 max-lg:sm:mb-6 max-lg:max-w-xl">
          Rooms you can buy, piece by piece.
        </h1>
        <div className="lg:row-span-4 lg:col-start-2 lg:row-start-1">
          {/* first slide is in the static HTML (seasonal at build time) so the hero photo is the LCP, no JS wait */}
          <HeroCarousel rooms={seasonalOrder(heroRooms, seasonOf(BUILD_MS))} />
        </div>
        <div className="lg:row-start-3 max-lg:mt-6">
          <p className="lg:mt-6 text-base sm:text-lg leading-relaxed text-ink-2 max-w-[32rem]">
            <span className="sm:hidden">Cozy corners styled with hand-picked Amazon finds. Tap any piece in the photo to see what it is.</span>
            <span className="hidden sm:inline">
              Cozy, livable corners styled with hand-picked Amazon finds. Tap any piece in the photo to see exactly
              what it is, then add one item or the whole room to your Amazon cart.
            </span>
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#rooms" className="grid place-items-center min-h-12 px-6 rounded-btn bg-ink text-canvas font-semibold hover:bg-ink-2 transition-colors">
              Browse the rooms
            </a>
            <a href="#shop-by-piece" className="grid place-items-center min-h-12 px-6 rounded-btn border border-line text-ink font-semibold transition-colors">
              Shop by piece
            </a>
          </div>
          <p className="mt-5 text-sm text-muted">AI-styled rooms · each linked piece a real product, hand-matched to its exact listing</p>
        </div>
      </section>

      {/* Four ways to get help, before the long room list (2026-12-25: they had slid 9 screens down) */}
      <nav aria-label="Help choosing" className="max-w-6xl page-wrap mx-auto px-4 pt-8 sm:pt-12">
        <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
            <AnimatedGuideCard
              href="/guides/"
              delay={300}
              className="flex items-center gap-3 panel px-3 py-3 sm:p-5"
            >
              {/* ruler: swings into place, then its marks tick in (ga-* classes in globals.css) */}
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ga shrink-0 text-ink overflow-visible">
                <g className="ga-ruler">
                  <path d="M3 17L17 3l4 4L7 21z" />
                  <path className="ga-tick ga-tick1" d="M7 13l2 2" />
                  <path className="ga-tick ga-tick2" d="M10 10l2 2" />
                  <path className="ga-tick ga-tick3" d="M13 7l2 2" />
                </g>
              </svg>
              <span>
                <span className="block font-semibold text-[0.95rem] sm:text-base text-ink leading-snug">Find the right size</span>
                <span className="mt-0.5 block text-sm text-ink-2 max-sm:hidden">Rug, curtain, art and lighting calculators</span>
              </span>
            </AnimatedGuideCard>
            <AnimatedGuideCard
              href="/guides/color-palette/"
              delay={550}
              className="flex items-center gap-3 panel px-3 py-3 sm:p-5"
            >
              {/* mini palette: four colors from our rooms; the squares pop in one by one */}
              <span className="ga grid grid-cols-2 gap-0.5 shrink-0 w-[30px] h-[30px] overflow-hidden" aria-hidden="true">
                <span className="ga-pop ga-sw1" style={{ background: "#ece2d2" }} />
                <span className="ga-pop ga-sw2" style={{ background: "#c39a74" }} />
                <span className="ga-pop ga-sw4" style={{ background: "#6b7d5f" }} />
                <span className="ga-pop ga-sw3" style={{ background: "#4a3a30" }} />
              </span>
              <span>
                <span className="block font-semibold text-[0.95rem] sm:text-base text-ink leading-snug">Pick a color palette</span>
                <span className="mt-0.5 block text-sm text-ink-2 max-sm:hidden">See our palettes, check your own</span>
              </span>
            </AnimatedGuideCard>
            <AnimatedGuideCard
              href="/quiz/"
              delay={800}
              className="flex items-center gap-3 panel px-3 py-3 sm:p-5"
            >
              {/* compass: the needle swings, settles on a direction, then a small sparkle pops (ga-* classes in globals.css) */}
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ga shrink-0 text-ink overflow-visible">
                <circle cx="12" cy="12" r="9" />
                <g className="ga-needle">
                  <path d="M15.5 8.5 13.3 13.3 8.5 15.5 10.7 10.7Z" fill="currentColor" fillOpacity="0.25" />
                  <circle cx="12" cy="12" r="0.6" fill="currentColor" />
                </g>
                <path className="ga-pop ga-spark" d="M20 2.5v3M18.5 4h3" strokeWidth="1.6" />
              </svg>
              <span>
                <span className="block font-semibold text-[0.95rem] sm:text-base text-ink leading-snug">Take the style quiz</span>
                <span className="mt-0.5 block text-sm text-ink-2 max-sm:hidden">30 seconds to rooms you like</span>
              </span>
            </AnimatedGuideCard>
            <AnimatedGuideCard href="/gift-quiz/" delay={1050} className="flex items-center gap-3 panel px-3 py-3 sm:p-5">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ga shrink-0 text-ink overflow-visible">
                <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7M12 8v13" />
                <rect x="3" y="8" width="18" height="4" rx="1" />
                <path className="ga-pop ga-spark" d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
              </svg>
              <span>
                <span className="block font-semibold text-[0.95rem] sm:text-base text-ink leading-snug">Find a gift</span>
                <span className="mt-0.5 block text-sm text-ink-2 max-sm:hidden">Three questions, then ideas</span>
              </span>
            </AnimatedGuideCard>
        </div>
      </nav>

      {/* Returning visitors: what was added since they last came */}
      <div className="pt-10 empty:hidden">
        <NewSinceVisit rooms={[...rooms].reverse().map(({ slug, title, roomImage }) => ({ slug, title, roomImage }))} />
      </div>

      {/* Rooms; the email box sits after the first cards, so people see rooms before we ask for an email */}
      <div id="rooms" className="scroll-mt-14">
        <RoomsExplorer
          initialRooms={[...rooms].reverse().map(cardRoom)}
          buildMs={BUILD_MS}
          pieceTypes={liveFindTypes().map((t) => ({ slug: t.slug, label: t.label }))}
          midSlot={
            <div id="newsletter" className="scroll-mt-24">
              <EmailSignup compact />
            </div>
          }
        />
      </div>

      {/* Shop by piece: roundup pages built from every room */}
      <section id="shop-by-piece" className="max-w-6xl page-wrap mx-auto px-4 pb-16 sm:pb-24 scroll-mt-20">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-ink">Shop by piece</h2>
            <p className="mt-2 text-ink-2">Every rug, lamp and shelf from our rooms, grouped by type.</p>
          </div>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8">
          {liveFindTypes().map((t) => {
            const items = finds[t.slug] || [];
            const cover = findCover(t.slug, items);
            return (
              <a
                key={t.slug}
                href={`/finds/${t.slug}/`}
                className="group"
              >
                <div className="aspect-square bg-well overflow-hidden flex items-center justify-center">
                  {cover && (
                    <ProductImg
                      src={cover}
                      sizes="(min-width: 1024px) 230px, 30vw"
                      alt=""
                      loading="lazy"
                      className="w-[82%] h-[82%] object-contain mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300"
                    />
                  )}
                </div>
                <p className="mt-2.5 font-semibold text-ink text-sm sm:text-base leading-snug group-hover:underline underline-offset-4">{t.label}</p>
              </a>
            );
          })}
        </div>
      </section>

      {/* Gift finder: one tile per gift guide (who it is for) */}
      <GiftFinderStrip guides={[...giftPeople(), ...GIFT_GUIDES.filter((g) => g.group === "type")]} buildMs={BUILD_MS} />

      {/* Fresh picks today (2026-12-16): one draw per day from every room, so a return visit shows new pieces */}
      <section id="fresh-picks" className="max-w-6xl page-wrap mx-auto px-4 pb-16 sm:pb-24 scroll-mt-20">
        <h2 className="font-display text-3xl sm:text-4xl text-ink">Fresh picks today</h2>
        <p className="mt-2 text-ink-2">Four pieces from our rooms, a new set every day. Each one is the exact item shown in its room.</p>
        <p className="mt-2 mb-6 text-xs text-muted">
          <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
        </p>
        <RotatingPicks pool={freshPool} count={4} mode="daily" where="home_fresh" />
      </section>

      {/* Renter & small-space fixes: problem-first lists (/fixes/) */}
      {FIX_LISTS.length > 0 && (
        <section id="fixes" className="max-w-6xl page-wrap mx-auto px-4 pb-16 sm:pb-24 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl text-ink">Renter &amp; small-space fixes</h2>
              <p className="mt-2 text-ink-2">Small problems, simple fixes: no drill, no remodel, measured to fit.</p>
              <p className="mt-2 text-ink-2">
                Stuck with beige carpet or orange oak? <a href="/fixes/ugly-things/" className="text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink">Start from the ugly thing</a>.
                Leaving a rental? <a href="/fixes/move-out/" className="text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink">See how each fix comes off the wall</a>.
              </p>
            </div>
            <a href="/fixes/" className="text-sm font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink">All fixes</a>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {FIX_LISTS.map((l) => (
              <a key={l.slug} href={`/fixes/${l.slug}/`} className="group flex items-center gap-4 panel p-3">
                <div className="w-24 h-24 shrink-0 bg-well flex items-center justify-center overflow-hidden">
                  {l.items[0] && (
                    <ProductImg src={fixItems(l)[0].image} sizes="80px" alt="" loading="lazy" className="w-[84%] h-[84%] object-contain mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300" />
                  )}
                </div>
                <span>
                  <span className="block font-semibold text-ink leading-snug">{l.short}</span>
                  <span className="block text-xs text-muted mt-1">{l.kicker}</span>
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Size guides and budget picks: useful pages that are not rooms */}
      <section id="guides" className="max-w-6xl page-wrap mx-auto px-4 pb-16 sm:pb-24 scroll-mt-20">
        <h2 className="font-display text-3xl sm:text-4xl text-ink">Get the size right</h2>
        <p className="mt-2 text-ink-2">Pick your room size or tap a common one; the calculator tells you what to buy.</p>
        <PlannerCard className="mt-6" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g, i) => (
            <AnimatedGuideCard
              key={g.slug}
              href={`/guides/${g.slug}/`}
              delay={i * 120}
              className="panel p-5"
            >
              <GuideIcon slug={g.slug} />
              <span className="block font-display text-xl text-ink leading-snug mt-3">{GUIDE_SHORT[g.slug] ?? g.title}</span>
              <span className="block text-sm text-ink-2 mt-2 leading-relaxed">{g.summary}</span>
            </AnimatedGuideCard>
          ))}
        </div>
        <h3 className="font-display text-2xl text-ink mt-12">Budget picks</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {ROUNDUPS.map((r) => (
            <a
              key={r.slug}
              href={`/picks/${r.slug}/`}
              className="px-4 py-2 rounded-btn border border-line bg-surface text-sm font-medium text-ink-2 hover:text-ink hover:border-muted transition-colors"
            >
              {r.title}
            </a>
          ))}
        </div>
        <PrintableCard />
      </section>
      <FollowRow />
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
