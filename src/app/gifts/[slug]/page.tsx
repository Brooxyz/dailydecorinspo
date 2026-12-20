import { notFound } from "next/navigation";
import { TOOL_TAG } from "@/lib/affiliate";
import { ProductCard } from "@/components/ProductCard";
import { RotatingPicks } from "@/components/RotatingPicks";
import { slimItem, type RotItem } from "@/lib/rotate";
import { seeded } from "@/lib/rotate";
import { RoomCart } from "@/components/RoomCart";
import { PrimeTrial } from "@/components/PrimeTrial";
import { ChristmasShipCue } from "@/components/ChristmasShipCue";

const BUILD_MS = Date.now();
import { GIFT_GUIDES, giftItems } from "@/lib/gifts";
import { SITE_URL, seoTitle, metaDescription } from "@/lib/site";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { fillTitle } from "@/lib/seoTitle";
import type { GiftGuide } from "@/lib/gifts";

// "Best-Sellers" only where every pick was checked on a best-seller list; room-based guides say "Amazon Finds"
const sourceLabel = (g: GiftGuide) => (g.items.some((p) => p.room) ? "Amazon Finds" : "Amazon Best-Sellers");
// h1 / <title> / JSON-LD use the AI-search title when a guide has one (seoTitle); cards and pins keep `title`
const pageTitle = (g: GiftGuide) => (g.seoTitle ? fillTitle(g.seoTitle, { count: g.items.length, label: sourceLabel(g) }) : g.title);

// Gift guides went live 2026-12-01 (Article Rich Pin date)
const giftArticle = (g: GiftGuide) => ({
  path: `/gifts/${g.slug}/`,
  title: pageTitle(g),
  description: g.intro,
  image: `/images/pins/gifts/${g.slug}.jpg`,
  published: "2026-12-01",
});

export function generateStaticParams() {
  return GIFT_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GIFT_GUIDES.find((x) => x.slug === slug);
  if (!g) return {};
  return {
    title: seoTitle(g.seoTitle ? pageTitle(g) : `${g.title} (${sourceLabel(g)})`),
    description: metaDescription(g.intro),
    ...articleMeta(giftArticle(g)),
  };
}

export default async function GiftGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GIFT_GUIDES.find((x) => x.slug === slug);
  if (!g) notFound();
  const items = giftItems(g);
  const pickItems = items
    .filter((p) => p.asin && p.inStock !== false && p.store !== "etsy")
    .map((p, i) => ({ number: i + 1, name: p.name, asin: p.asin as string, image: p.image }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: pageTitle(g),
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: p.amazonUrl,
      image: `${SITE_URL}${p.image}`,
    })),
  };
  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 pt-5 pb-10 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(giftArticle(g))) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="/gifts/" className="text-sm text-muted hover:text-ink">All gift guides</a>
      <p className="mt-3 sm:mt-4 text-sm font-semibold text-sage">{g.kicker}</p>
      <h1 className="font-display text-3xl max-sm:text-[1.75rem] max-sm:leading-tight sm:text-4xl font-medium text-ink mt-1">{pageTitle(g)}</h1>
      <p className="text-ink-2 mt-3 max-w-2xl md:max-w-[34rem] leading-relaxed">{g.intro}</p>
      {/* Disclosure above the first affiliate link */}
      <p className="mt-4 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.{" "}
        <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
      </p>
      {/* Valentine's guide: no Christmas delivery cue */}
      {!/valentine/.test(g.slug) && <ChristmasShipCue buildMs={BUILD_MS} className="mt-2 max-w-2xl md:max-w-lg" />}
      <PrimeTrial where="guide" className="mt-2 max-w-2xl md:max-w-lg" />
      {pickItems.length >= 2 && (
        <div className="mt-4 sm:mt-6 max-w-xl">
          <RoomCart items={pickItems} mode="gift" />
        </div>
      )}
      <h2 className="sr-only">All {items.length} gifts</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 gap-3 sm:gap-6 mt-5 sm:mt-8">
        {items.map((p) => (
          <div key={p.asin ?? p.name} className="flex flex-col gap-2">
            <ProductCard product={p} gripTag={TOOL_TAG} />
            {p.room && (
              <a href={`/room/${p.room}/`} className="text-xs text-ink-2 hover:text-ink underline underline-offset-2 px-1">
                See it styled in: {p.roomTitle}
              </a>
            )}
          </div>
        ))}
      </div>
      {/* Rotating "More gift ideas" from the other guides (2026-12-16): the static HTML has a per-guide draw,
          the browser swaps in gifts this visitor has not seen yet */}
      <section className="mt-12" aria-labelledby="more-gift-ideas">
        <h2 id="more-gift-ideas" className="font-display text-2xl text-ink">More gift ideas you might like</h2>
        <p className="text-sm text-ink-2 mt-1 mb-5">From our other gift guides; tap for a new set.</p>
        <RotatingPicks pool={morePool(g.slug, items)} count={4} where="gift_guide" gripTag={TOOL_TAG} />
      </section>
      <div className="mt-10 bg-surface-2 rounded-2xl p-5">
        <p className="text-xs text-ink-2 leading-relaxed">
          <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases. Every pick was in stock and well
          reviewed when we checked; tap any item for today&apos;s price and delivery date.
        </p>
      </div>
      <nav className="mt-8 flex flex-wrap gap-2" aria-label="More gift guides">
        {GIFT_GUIDES.filter((x) => x.slug !== g.slug).map((x) => (
          <a key={x.slug} href={`/gifts/${x.slug}/`} className="px-3 py-2 rounded-full bg-surface border border-line text-ink-2 text-xs font-semibold hover:border-muted">
            {x.title}
          </a>
        ))}
        <a href="/room/classic-red-velvet-christmas-mantel-24/" className="px-3 py-2 rounded-full bg-surface border border-line text-ink-2 text-xs font-semibold hover:border-muted">
          Shop our Christmas mantel room
        </a>
      </nav>
    </section>
  );
}

/** Gifts from the other guides (each once, none from this guide), in a per-guide order so each page's static draw differs. */
function morePool(slug: string, own: { asin?: string; name: string }[]): RotItem[] {
  const skip = new Set(own.map((p) => p.asin ?? p.name));
  const seen = new Set<string>();
  const pool: RotItem[] = [];
  for (const o of GIFT_GUIDES) {
    if (o.slug === slug) continue;
    for (const p of giftItems(o)) {
      const k = p.asin ?? p.name;
      if (skip.has(k) || seen.has(k)) continue;
      seen.add(k);
      pool.push(slimItem({ ...p, roomSlug: p.room, roomTitle: p.roomTitle }));
    }
  }
  const rand = seeded([...slug].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0), 7));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}
