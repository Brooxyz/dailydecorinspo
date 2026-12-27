import { RoomHotspots } from "@/components/RoomHotspots";

import { RoomImg, ProductImg } from "@/components/RoomImg";
import { SaveButton } from "@/components/SaveButton";
import { EmailSignup } from "@/components/EmailSignup";
import { checkedPrice, roomsData, type Room as CatalogRoom } from "@/lib/catalog";
import roomNotes from "@/data/room-notes.json";
import { ProductCard, type Product } from "@/components/ProductCard";
import { notFound } from "next/navigation";
import { categoryLabel } from "@/lib/categories";
import { BountyCard } from "@/components/BountyCard";
import { RugGripTip } from "@/components/RugGripTip";
import { ReadingPerks, READING_CATEGORIES } from "@/components/ReadingPerks";
import { PaletteStrip, paletteOf, paletteSummary } from "@/components/RoomPalette";
import { RoomCart } from "@/components/RoomCart";
import { PrimeTrial } from "@/components/PrimeTrial";
import { ChristmasShipCue } from "@/components/ChristmasShipCue";
import { CHRISTMAS_ROOMS, roomNumber } from "@/lib/season";

const BUILD_MS = Date.now();
import { RelatedRooms } from "@/components/RelatedRooms";
import { RoomFixes } from "@/components/RoomFixes";
import { Related } from "@/components/Related";
import { roomLine } from "@/lib/related";
import { StickyRoomBar } from "@/components/StickyRoomBar";
import { ShareRoom } from "@/components/ShareRoom";
import { FollowRow } from "@/components/FollowRow";
import { roomPin } from "@/lib/pin";
import { cartUrl as buildCartUrl } from "@/lib/affiliate";
import { roomCode } from "@/lib/site";
import { SITE_URL, seoTitle, metaDescription } from "@/lib/site";

type Room = CatalogRoom;


export function generateStaticParams() {
  return roomsData.rooms.map((room) => ({
    slug: room.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = roomsData.rooms.find((r) => r.slug === slug);
  if (!room) return {};

  return {
    title: seoTitle(`${room.title}: Shop the Look`, " | "),
    alternates: { canonical: `/room/${room.slug}/` },
    description: metaDescription(`Shop ${room.products.length} ${(room.products as Product[]).some((p) => p.store === "etsy") ? "curated" : "budget-friendly Amazon"} finds from this ${categoryLabel(room.category).toLowerCase()} design. ${room.subtitle}. ${room.look}.`),
    // Article metadata: Pinterest uses it for rich pins (site name, bold title and description on the pin)
    openGraph: {
      type: "article",
      siteName: "Daily Decor Inspo",
      url: `/room/${room.slug}/`,
      title: `${room.title}: Shop Every Piece`,
      description: `Every piece in this ${categoryLabel(room.category).toLowerCase()} with the exact link. ${room.look}.`,
      images: [{ url: room.roomImage, width: 1000, height: 1500, alt: room.title }],
      publishedTime: `${room.createdAt}T12:00:00Z`,
      modifiedTime: `${(room as { checkedAt?: string }).checkedAt ?? room.createdAt}T12:00:00Z`,
      authors: ["Daily Decor Inspo"],
    },
  };
}

export default async function RoomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = roomsData.rooms.find((r) => r.slug === slug);
  if (!room) notFound();
  const hasEtsy = (room.products as Product[]).some((p) => p.store === "etsy");
  const palette = paletteOf(room.slug);
  const notes = (roomNotes as unknown as Record<string, { why: string; tips: string[]; starter?: number } | undefined>)[room.slug];
  // "Start here" pill: room-notes "starter" number, else the "#N" in the "Start with just 1 piece" tip, else piece #1 (the hero piece)
  const starterTip = notes?.tips.find((t) => /^Start with just 1 piece/i.test(t));
  const starterNumber = notes?.starter ?? (starterTip ? Number(starterTip.match(/#(\d+)/)?.[1] ?? 1) : 1);
  // Link the how-to guides that match what is in this room
  const has = (re: RegExp, not?: RegExp) => room.products.some((p) => re.test(p.name) && !(not && not.test(p.name)));
  const hasRug = has(/\b(rug|runner)\b/i, /bath mat|rug grip/i);
  const roomGuides = [
    has(/\b(rug|runner)\b/i, /bath mat/i) && { href: "/guides/rug-size/", title: "Which rug size fits your space?", sub: "Rug size guide with a calculator" },
    has(/curtain/i) && { href: "/guides/curtain-size/", title: "How high and wide to hang curtains", sub: "Rod height, width and panel length calculator" },
    has(/(wall art|framed .*art|canvas|wall mirror|bathroom mirror|arched black mirror)/i) && { href: "/guides/hang-art/", title: "How high to hang art and mirrors", sub: "Nail height calculator and gallery wall spacing" },
    has(/(lamp|pendant|sconce|string lights|lantern)/i, /duvet|vanity mirror/i) && { href: "/guides/lighting/", title: "Light fixture size and bulb color", sub: "Pendant, chandelier and lamp guide" },
  ].filter((g): g is { href: string; title: string; sub: string } => Boolean(g));
  // Amazon "Add to Cart" form (documented for Associates): puts every Amazon item of the room
  // into the shopper's cart in one tap, attributed to our tag.
  const cartAsins = (room.products as Product[])
    // ASIN from the /dp/ link; older amzn.to short links carry it in an "asin" field instead
    // out-of-stock items would fail in the cart form, so they are left out
    .filter((p) => p.inStock !== false)
    .map((p) => (p.store === "etsy" ? undefined : p.asin || (p.amazonUrl || "").match(/\/dp\/([A-Z0-9]{10})/)?.[1]))
    .filter((a): a is string => Boolean(a));
  const cartUrl = buildCartUrl(cartAsins);
  const cartItems = (room.products as Product[])
    .filter((p) => p.inStock !== false)
    .map((p) => ({
      number: p.number,
      name: p.name,
      image: p.image,
      asin: p.store === "etsy" ? "" : p.asin || (p.amazonUrl || "").match(/\/dp\/([A-Z0-9]{10})/)?.[1] || "",
    }))
    .filter((i) => i.asin);
  // "Start with the top 3 budget picks": the three lowest-priced Amazon items (only when the room has 5+)
  const starterAsins = cartItems.length >= 5 ? [...cartItems].sort((a, b) => checkedPrice(a.image) - checkedPrice(b.image)).slice(0, 3).map((i) => i.asin) : [];

  const about = (
            <p className="text-sm text-ink-2 leading-relaxed">
              <strong className="text-ink">About this room:</strong> the room photo is AI-styled so you can see
              how the pieces look together, and the white-background images shown here are our own renders of each
              piece. Every one is a real {hasEtsy ? "listing" : "Amazon listing"} we checked by hand: the exact
              variant. Tap any item for today&apos;s price on Amazon.
            </p>
  );
  const extras = (
    <>
            {notes && (
              <div className="lg:col-span-2">
                <h2 className="font-display text-2xl text-ink">Why this room works</h2>
                <p className="mt-3 text-base text-ink-2 leading-relaxed">{notes.why}</p>
                {notes.tips.length > 0 && (
                  <>
                    <h3 className="mt-5 font-semibold text-ink">Styling tips</h3>
                    <ul className="mt-2 space-y-2 max-w-[34rem] text-base text-ink-2 leading-relaxed list-disc pl-5 marker:text-muted">
                      {notes.tips.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}

            {palette && (
              <div className="panel p-5 self-start">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-semibold text-ink">This room&apos;s color palette</p>
                  <a href="/guides/color-palette/" className="text-xs text-ink-2 underline underline-offset-2 hover:text-ink">
                    Why it works
                  </a>
                </div>
                <div className="mt-3">
                  <PaletteStrip p={palette} />
                </div>
                <p className="text-xs text-muted mt-2">{paletteSummary(palette)}</p>
              </div>
            )}

            {roomGuides.length > 0 && (
              <div className="panel divide-y divide-line self-start">
                <p className="px-5 pt-5 pb-3 font-semibold text-ink">Get the measurements right</p>
                {roomGuides.map((g) => (
                  <a
                    key={g.href}
                    href={g.href}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm hover:underline underline-offset-4"
                  >
                    <span>
                      <span className="block font-medium text-ink">{g.title}</span>
                      <span className="block text-ink-2 mt-0.5">{g.sub}</span>
                    </span>
                    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0 text-muted">
                      <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                ))}
              </div>
            )}

            <p className="lg:col-span-full flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {room.tags.map((tag) => (
                <span key={tag}>#{tag.replace(/\s+/g, "")}</span>
              ))}
            </p>
    </>
  );

  const pageUrl = `${SITE_URL}/room/${room.slug}/`;
  // CollectionPage + breadcrumbs + the item list. No Offer/price: we show no Amazon prices.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": pageUrl,
        url: pageUrl,
        name: `${room.title}: shop the look`,
        description: room.subtitle,
        image: `${SITE_URL}${room.roomImage}`,
        datePublished: room.createdAt,
        isPartOf: { "@type": "WebSite", name: "Daily Decor Inspo", url: `${SITE_URL}/` },
        mainEntity: { "@id": `${pageUrl}#items` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Rooms", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: categoryLabel(room.category), item: `${SITE_URL}/#rooms` },
          { "@type": "ListItem", position: 3, name: room.title, item: pageUrl },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#items`,
        name: `${room.title}: every piece`,
        itemListElement: (room.products as Product[]).map((p) => ({
          "@type": "ListItem",
          position: p.number,
          name: p.name,
          image: `${SITE_URL}${p.image}`,
          url: `${pageUrl}#product-${p.number}`,
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* The photo and its shelf. From tablets up: the photo stays in view on the left while its pieces scroll beside it
          (Baymard: list the pieces next to the picture). Phones: the #ad line (it must precede the first affiliate link),
          the room's name, then the photo with its shelf standing beside it, so photo, all pieces and the cart bar share
          the first screen even at 375x667 (reports-private/mobil-arastirma-2026-12-20.md, review of 2026-12-25). */}
      <section className="room-shop max-w-6xl page-wrap mx-auto px-4 pt-2 md:pt-6 pb-16 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:grid-rows-[auto_auto_1fr] xl:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] md:gap-x-8 lg:gap-x-10 xl:gap-x-14 items-start">
        <div className="md:col-span-2 md:mb-4 md:flex md:items-baseline md:gap-6">
          <a href="/#rooms" className="max-md:hidden inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink hover:underline underline-offset-4">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            All rooms
          </a>
          {/* FTC: disclosure before the first affiliate link on the page (hotspots and cart buttons sit above the grid) */}
          <p className="text-[0.75rem] md:text-xs text-muted md:ml-auto">
            <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
          </p>
        </div>

        <div className="md:col-start-2 md:row-start-2 min-w-0 max-md:mt-1.5 max-md:mb-2.5 max-md:flex max-md:items-start max-md:justify-between max-md:gap-2">
          <p className="max-md:hidden text-sm text-ink-2">{categoryLabel(room.category)}</p>
          <h1 className="md:mt-1 font-display text-[1.3rem] leading-[1.2] sm:text-3xl lg:text-4xl xl:text-5xl xl:leading-[1.08] text-ink">
            {room.title}
          </h1>
          <SaveButton kind="rooms" id={room.slug} label={room.title} plain className="md:hidden shrink-0 -mr-2.5 -mt-2 text-ink" />
        </div>

        <div className="md:col-start-1 md:row-start-2 md:row-span-2 md:sticky md:top-[4.75rem] lg:top-[5.25rem] md:z-20 max-md:-mx-4 max-md:flex max-md:justify-center">
          {/* No overflow-hidden here: the product card may reach past the photo's edge */}
          <div id="room-hero" className="room-hero-m relative z-20 md:mx-auto md:max-w-[min(100%,calc((100dvh-6.75rem)*2/3))]">
            <RoomImg src={room.roomImage} sizes="(min-width: 1280px) 620px, (min-width: 1024px) 480px, (min-width: 768px) 360px, 88vw" alt={room.title} width={1000} height={1500} fetchPriority="high" className="w-full aspect-[2/3] object-cover" />
            {/* Phones: one-time hint that the numbers are tappable; fades out on its own (no layout shift: it sits on the photo) */}
            <span aria-hidden="true" className="tap-hint md:hidden pointer-events-none absolute z-[5] left-3 top-3 rounded-btn bg-ink-fixed/85 px-3 py-1.5 text-xs font-semibold text-white">
              Tap a number to shop it
            </span>
            <RoomHotspots products={room.products as Product[]} />
          </div>

          {/* Phones: the shelf stands beside the photo, every piece under the same number and all of them in view; the
              bottom bar (StickyRoomBar) carries the shop buttons from the first screen on */}
          <nav aria-label="Jump to a piece" className="md:hidden w-[3.75rem] shrink-0 bg-well flex flex-col">
            {(room.products as Product[]).map((p) => (
              <a key={p.number} href={`#product-${p.number}`} data-ev="strip_tap" data-ev-label={String(p.number)} className="relative flex-1 min-h-0">
                <ProductImg src={p.image} sizes="60px" alt={p.name} width={60} height={60} loading="lazy" className="absolute inset-0 w-full h-full object-contain p-1.5 mix-blend-multiply" />
                <span className="piece-no absolute top-0.5 left-0.5 w-[1.125rem] h-[1.125rem] text-xs">{p.number}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="md:col-start-2 md:row-start-3 max-md:mt-3 min-w-0 flex flex-col">
          <p className="md:hidden flex items-center justify-between gap-3 text-sm text-ink-2">
            <a href="/#rooms" className="inline-flex items-center gap-1.5 min-h-11 hover:text-ink underline underline-offset-4 decoration-line-strong">All rooms</a>
            <span>{categoryLabel(room.category)}</span>
          </p>
          <p className="text-ink-2 md:mt-3 text-base sm:text-lg leading-relaxed">{room.subtitle}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <SaveButton kind="rooms" id={room.slug} label={room.title} variant="pill" className="max-md:hidden" />
            <ShareRoom
              className="contents"
              {...roomPin(room)}
              shortUrl={`${SITE_URL}/r/${roomCode(room.slug)}/`}
            />
          </div>
          <p className="mt-4 text-sm text-muted leading-relaxed">
            The room photo and the white-background product pictures are made with AI.{" "}
            {hasEtsy ? "Each linked piece is a real listing (the sink from our own Etsy shop, the rest on Amazon), matched by hand to the exact variant." : "Each linked piece is a real Amazon listing, matched by hand to the exact variant."}{" "}
            <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
          </p>

          <div className="mt-6 panel p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <p className="font-display text-xl text-ink">Love this room?</p>
              {/* The links-checked date (room.checkedAt) is internal only: not shown to shoppers (user, 2026-12-12) */}
              <dl className="flex gap-1.5 text-sm">
                <dt className="text-ink-2">Whole look</dt>
                <dd className="font-semibold text-ink">{room.look.replace(/-friendly look$| look$/, "")}</dd>
              </dl>
            </div>
            <p className="text-ink-2 text-sm mt-1 leading-relaxed">
              Tap a number on the photo or scroll down: every item is a real {hasEtsy ? "Amazon or Etsy" : "Amazon"} listing
              we checked by hand, linked to the exact variant.
            </p>
            {cartItems.length >= 2 && (
              <RoomCart
                items={cartItems.map(({ number, name, asin, image }) => ({ number, name, asin, image }))}
                starter={starterAsins}
                allLabel={hasEtsy ? "Add all Amazon items to your cart" : "Add all items to your Amazon cart"}
              />
            )}
            <PrimeTrial where="room" className="mt-3" />
            {CHRISTMAS_ROOMS.includes(roomNumber(room.slug)) && <ChristmasShipCue buildMs={BUILD_MS} className="mt-2" />}
          </div>

          {/* The pieces */}
          <div id="shop-items" className="mt-10 lg:mt-12 scroll-mt-20">
            <h2 className="font-display text-2xl sm:text-3xl text-ink">Shop every item</h2>
            {/* Disclosure right above the product links (FTC: clear and close to the links) */}
            <p className="mt-2 mb-6 text-xs text-muted">
              <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.{" "}
              <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
              {roomCode(room.slug) && <span className="ml-2">Room #{roomCode(room.slug)}</span>}
            </p>

            <div className="grid grid-cols-1 sm:max-md:grid-cols-2 lg:grid-cols-2 2xl:grid-cols-3 gap-x-6 gap-y-7 lg:gap-y-10">
              {room.products.map((product) => (
                <ProductCard key={product.number} product={product as Product} starter={product.number === starterNumber} />
              ))}
            </div>

            {hasRug && <RugGripTip />}
            <Related line={roomLine(room.category, hasRug)} className="mt-8 max-w-2xl text-base text-ink-2 leading-relaxed" />
          </div>
        </div>
      </section>

      <section className="max-w-6xl page-wrap mx-auto px-4 pb-16">
        <div className="grid gap-8 lg:gap-12 lg:grid-cols-4">{extras}</div>

        <div className="mt-8 max-w-3xl">{about}</div>

        <BountyCard category={room.category} />
        {READING_CATEGORIES.includes(room.category) && <ReadingPerks category={room.category} />}
        <RoomFixes slug={room.slug} />

        {/* Disclosure */}
        <div className="mt-10 border-t border-line pt-6 max-w-3xl">
          <p className="text-xs text-muted leading-relaxed">
            <strong className="text-ink-2">#ad</strong> — As an Amazon Associate, I earn from
            qualifying purchases. Prices are shown on Amazon and change often. Product images are
            illustrative; check each listing for exact details.
            {hasEtsy &&
              " Items marked \"Handmade\" are sold by our own Etsy shop, so we earn from those sales."}{" "}
            All recommendations are based on personal curation and aesthetic
            fit. Last updated: {room.createdAt}.
          </p>
        </div>
      </section>

      <RelatedRooms room={room} />

      <EmailSignup />
      <FollowRow />

      {cartAsins.length >= 2 && (
        <>
          {/* spacer so the fixed bar never covers the last lines of the page */}
          <div className="h-24 md:hidden" aria-hidden="true" />
          <StickyRoomBar
            code={roomCode(room.slug)}
            pieces={cartAsins.length}
            href={cartUrl}
            label={hasEtsy ? "Add all Amazon items to cart" : "Add all to cart"}
          />
        </>
      )}
    </>
  );
}
