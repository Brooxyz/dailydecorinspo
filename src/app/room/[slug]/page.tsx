import { RoomHotspots } from "@/components/RoomHotspots";

import { RoomImg, ProductImg } from "@/components/RoomImg";
import { SaveButton } from "@/components/SaveButton";
import { EmailSignup } from "@/components/EmailSignup";
import roomsData from "@/data/rooms.json";
import roomNotes from "@/data/room-notes.json";
import { ProductCard, type Product } from "@/components/ProductCard";
import { notFound } from "next/navigation";
import { categoryLabel } from "@/lib/categories";
import { lookTier, maxPrice } from "@/lib/price";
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
import { StickyRoomBar } from "@/components/StickyRoomBar";
import { ShareRoom } from "@/components/ShareRoom";
import { cartUrl as buildCartUrl } from "@/lib/affiliate";
import { roomCode } from "@/lib/site";
import { SITE_URL, seoTitle, metaDescription } from "@/lib/site";

type Room = (typeof roomsData.rooms)[number];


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
    description: metaDescription(`Shop ${room.products.length} ${(room.products as Product[]).some((p) => p.store === "etsy") ? "curated" : "budget-friendly Amazon"} finds from this ${categoryLabel(room.category).toLowerCase()} design. ${room.subtitle}. ${lookTier(room.products as Product[])}.`),
    // Article metadata: Pinterest uses it for rich pins (site name, bold title and description on the pin)
    openGraph: {
      type: "article",
      siteName: "Daily Decor Inspo",
      url: `/room/${room.slug}/`,
      title: `${room.title}: Shop Every Piece`,
      description: `Every piece in this ${categoryLabel(room.category).toLowerCase()} with the exact link. ${lookTier(room.products as Product[])}.`,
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
      max: maxPrice(p.priceRange),
      asin: p.store === "etsy" ? "" : p.asin || (p.amazonUrl || "").match(/\/dp\/([A-Z0-9]{10})/)?.[1] || "",
    }))
    .filter((i) => i.asin);
  // "Start with the top 3 budget picks": the three lowest-priced Amazon items (only when the room has 5+)
  const starterAsins = cartItems.length >= 5 ? [...cartItems].sort((a, b) => a.max - b.max).slice(0, 3).map((i) => i.asin) : [];

  const about = (
            <p className="text-sm text-ink-2 leading-relaxed border-l-2 border-line pl-3">
              <strong className="text-ink">About this room:</strong> the room photo is AI-styled so you can see
              how the pieces look together, and the white-background images shown here are our own renders of each
              piece. Every one is a real {hasEtsy ? "listing" : "Amazon listing"} we checked by hand: the exact
              variant{hasEtsy ? ", and every Amazon item" : ","} well reviewed when we picked it. Tap any item for today&apos;s price on Amazon.
            </p>
  );
  const extras = (
    <>
            {notes && (
              <div className="rounded-2xl border border-line bg-surface p-5">
                <h2 className="font-display text-xl text-ink">Why this room works</h2>
                <p className="mt-2 text-sm text-ink-2 leading-relaxed">{notes.why}</p>
                {notes.tips.length > 0 && (
                  <>
                    <h3 className="mt-4 text-sm font-semibold text-ink">Styling tips</h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-ink-2 leading-relaxed list-disc pl-5 marker:text-muted">
                      {notes.tips.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}

            {palette && (
              <div className="rounded-2xl border border-line bg-surface p-4">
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
              <div className="rounded-2xl border border-line bg-surface divide-y divide-line">
                <p className="px-4 pt-4 pb-3 text-sm font-semibold text-ink">Get the measurements right</p>
                {roomGuides.map((g) => (
                  <a
                    key={g.href}
                    href={g.href}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-surface-2 transition-colors last:rounded-b-2xl"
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

            <div className="flex flex-wrap gap-2">
              {room.tags.map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full border border-line text-muted text-xs">
                  #{tag.replace(/\s+/g, "")}
                </span>
              ))}
            </div>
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
      {/* Back Navigation */}
      {/* Phones (mobile first screen, 2026-12-20, reports-private/mobil-arastirma-2026-12-20.md): visitors come from a
          reel or story in the in-app browser, so the room photo comes first and big; the back link and the trust
          line move below the photo, only the #ad line stays above it (it must precede the first affiliate link). */}
      <div className="max-w-6xl page-wrap mx-auto px-4 pt-2 lg:pt-6">
        <a href="/#rooms" className="max-lg:hidden inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          All rooms
        </a>
        {/* FTC: disclosure before the first affiliate link on the page (hotspots and cart buttons sit above the grid) */}
        <p className="lg:mt-2 text-xs text-muted max-lg:text-center max-lg:mx-auto">
          <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
        </p>
        <p className="mt-1 text-xs text-muted max-lg:hidden">
          {hasEtsy ? "The room photo is AI-styled; every piece in it is a real listing (the sink from an Etsy maker, the rest on Amazon) we matched by hand to the exact variant." : "The room photo is AI-styled; every piece in it is a real Amazon listing we matched by hand to the exact variant."}{" "}
          <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
        </p>
      </div>

      {/* Room Hero */}
      <section className="max-w-6xl page-wrap mx-auto px-4 pt-4 pb-8 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] gap-8 lg:gap-12 items-start">
          {/* Room Image with shoppable hotspots */}
          {/* No overflow-hidden here: the product card may reach past the photo's edge */}
          <div id="room-hero" className="room-hero-m relative z-20 rounded-[var(--hero-r,1rem)] shadow-xl lg:sticky lg:top-24 xl:justify-self-start xl:w-full xl:max-w-[min(100%,832px,calc((100dvh-7.5rem)*2/3))]">
            <RoomImg src={room.roomImage} sizes="(min-width: 1280px) 640px, (min-width: 1024px) 560px, 100vw" alt={room.title} width={1000} height={1500} fetchPriority="high" className="w-full aspect-[2/3] object-cover rounded-[var(--hero-r,1rem)]" />
            {/* Phones: one-time hint that the numbers are tappable; fades out on its own (no layout shift: it sits on the photo) */}
            <span aria-hidden="true" className="tap-hint lg:hidden pointer-events-none absolute z-[5] left-3 top-3 rounded-full bg-[#14232b]/75 px-3 py-1 text-xs font-semibold text-white">
              Tap a number to shop it
            </span>

            <RoomHotspots products={room.products as Product[]} />
          </div>

          {/* Phones: title, the trust line and a strip of every piece right under the photo; the bottom bar
              (StickyRoomBar) carries the shop buttons from the first screen on */}
          <div className="lg:hidden -mt-5 space-y-2">
            <p className="mx-auto text-center font-display text-lg font-medium text-ink leading-snug">{room.title}</p>
            <p className="mx-auto text-center text-xs text-muted">
              AI-styled photo · real {hasEtsy ? "listings" : "Amazon pieces"} ·{" "}
              <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
            </p>
            <nav aria-label="Jump to a piece" className="-mx-4 px-4 flex gap-2 overflow-x-auto pb-1 pt-1">
              {(room.products as Product[]).map((p) => (
                <a key={p.number} href={`#product-${p.number}`} data-ev="strip_tap" data-ev-label={String(p.number)} className="relative shrink-0 w-16 h-16 rounded-xl border border-line bg-white overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <ProductImg src={p.image} sizes="64px" alt={p.name} width={64} height={64} loading="lazy" className="w-full h-full object-contain p-1" />
                  <span className="absolute top-0.5 left-0.5 min-w-4 h-4 px-1 rounded-full bg-[#14232b] text-white text-xs font-semibold leading-4 text-center">{p.number}</span>
                </a>
              ))}
            </nav>
            <a href="/#rooms" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors min-h-11">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              All rooms
            </a>
          </div>

          {/* Room Info */}
          <div className="space-y-6 lg:pt-4">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className="inline-block px-3 py-1 rounded-full bg-surface-2 text-ink-2 text-xs font-semibold">
                  {categoryLabel(room.category)}
                </span>
                <SaveButton kind="rooms" id={room.slug} label={room.title} variant="pill" />
              </div>
              <h1 className="font-display text-4xl sm:text-5xl max-lg:text-2xl max-lg:leading-tight font-medium text-ink leading-[1.05] tracking-tight">
                {room.title}
              </h1>
              <p className="text-ink-2 mt-3 text-lg max-lg:text-base max-lg:mt-2 leading-relaxed">{room.subtitle}</p>
              <ShareRoom
                pageUrl={pageUrl}
                imageUrl={`${SITE_URL}${room.roomImage}`}
                title={`${room.title}: shop every piece on Amazon`}
                shortUrl={`${SITE_URL}/r/${roomCode(room.slug)}/`}
              />
            </div>

            {/* The links-checked date (room.checkedAt) is internal only: not shown to shoppers (user, 2026-12-12) */}
            <dl className="rounded-2xl border border-line bg-surface">
              <div className="p-4 text-center">
                <dt className="text-xs text-muted">Whole look</dt>
                <dd className="font-display text-lg text-ink mt-1.5 leading-tight">{lookTier(room.products as Product[]).replace(/-friendly look$| look$/, "")}</dd>
              </div>
            </dl>

            <div className="rounded-2xl bg-surface-2 p-5">
              <p className="font-display text-xl text-ink">Love this room?</p>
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

            <div className="hidden lg:block space-y-6">{extras}</div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section id="shop-items" className="max-w-6xl page-wrap mx-auto px-4 pb-16 scroll-mt-20">
        <h2 className="font-display text-3xl font-medium text-ink tracking-tight">Shop every item</h2>
        {/* Disclosure right above the product links (FTC: clear and close to the links) */}
        <p className="mt-2 mb-6 text-xs text-muted">
          <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.{" "}
          <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
          {roomCode(room.slug) && <span className="ml-2">Room #{roomCode(room.slug)}</span>}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {room.products.map((product) => (
            <ProductCard key={product.number} product={product as Product} starter={product.number === starterNumber} />
          ))}
        </div>

        {hasRug && <RugGripTip />}

        <div className="mt-8">{about}</div>

        <div className="lg:hidden mt-10 space-y-6">{extras}</div>

        <BountyCard category={room.category} />
        {READING_CATEGORIES.includes(room.category) && <ReadingPerks category={room.category} />}
        <RoomFixes slug={room.slug} />

        {/* Disclosure */}
        <div className="mt-10 rounded-2xl border border-line p-5">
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

      {cartAsins.length >= 2 && (
        <>
          {/* spacer so the fixed bar never covers the last lines of the page */}
          <div className="h-20 lg:hidden" aria-hidden="true" />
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
