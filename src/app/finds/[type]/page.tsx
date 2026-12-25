import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { asinOf, findsBySlug, liveFindTypes } from "@/lib/finds";
import { cartUrl } from "@/lib/affiliate";
import { SITE_URL, seoTitle } from "@/lib/site";
import { rugGroup } from "@/lib/rugSize";
import { FindsFilter, type FindMeta, type RoomOption } from "@/components/FindsFilter";
import { CHRISTMAS_ROOMS, roomNumber } from "@/lib/season";
import { roomsData } from "@/lib/catalog";
import categories from "@/data/categories.json";

const CATS = categories as Record<string, { label: string }>;
const roomCat = new Map(roomsData.rooms.map((r) => [r.slug, r.category]));

export function generateStaticParams() {
  return liveFindTypes().map((t) => ({ type: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const t = liveFindTypes().find((x) => x.slug === type);
  if (!t) return {};
  const items = findsBySlug()[t.slug] || [];
  return {
    title: seoTitle(`${t.title} (${items.length} Picks)`),
    description: `${t.label}: ${items.length} hand-picked Amazon pieces from our AI-styled rooms, with direct links.`,
    alternates: { canonical: `/finds/${t.slug}/` },
  };
}

export default async function FindsPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const t = liveFindTypes().find((x) => x.slug === type);
  if (!t) notFound();
  const items = findsBySlug()[t.slug] || [];
  const meta: FindMeta[] = items.map((p) => {
    const cat = roomCat.get(p.roomSlug) || "";
    const rooms = cat ? [cat] : [];
    if (CHRISTMAS_ROOMS.includes(roomNumber(p.roomSlug))) rooms.push("christmas");
    return { tier: p.tier ?? "splurge", rooms, size: t.slug === "rugs" ? rugGroup(p) : undefined };
  });
  const roomIds = [...new Set(meta.flatMap((m) => m.rooms))];
  const roomOptions: RoomOption[] = roomIds
    .map((id) => ({ id, label: id === "christmas" ? "Christmas" : CATS[id]?.label || id }))
    .sort((a, b) => meta.filter((m) => m.rooms.includes(b.id)).length - meta.filter((m) => m.rooms.includes(a.id)).length);
  // Starter cart (round 2): the first 3 Budget picks of this list in one Amazon cart (dailydecorcart-20);
  // with fewer than 2 Budget picks it falls back to the first 3 picks. No prices or ratings shown or used.
  const cartable = items.filter((p) => p.inStock !== false && asinOf(p));
  const budget = cartable.filter((p) => p.tier === "budget");
  const starterIsBudget = budget.length >= 2;
  const starter = (starterIsBudget ? budget : cartable).slice(0, 3).map(asinOf);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t.title,
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: `${SITE_URL}/room/${p.roomSlug}/`,
      image: `${SITE_URL}${p.image}`,
    })),
  };
  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <a href="/finds/" className="hover:text-ink underline-offset-2 hover:underline">Shop by piece</a>
        <span aria-hidden="true"> / </span>
        <span className="text-ink-2">{t.label}</span>
      </nav>
      <h1 className="font-display text-3xl max-sm:text-[1.75rem] max-sm:leading-tight sm:text-4xl font-medium text-ink mt-4">{t.title}</h1>
      <p className="text-ink-2 mt-3 max-w-2xl md:max-w-[34rem]">
        {t.label} from our styled rooms, each one picked by hand, with the newest rooms first. Each card shows the room it was styled in, so you can see it next to other pieces before you buy.
      </p>
      {/* FTC: disclosure sits above the first affiliate link (moved up 2026-12-08) */}
      <div className="mt-5 panel p-4 max-w-2xl">
        <p className="text-xs text-ink-2 leading-relaxed">
          <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases. Prices may vary;
          check each listing for current details.
        </p>
      </div>
      {starter.length >= 2 && (
        <a
          href={cartUrl(starter)}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          data-cta="finds_starter_cart"
          className="mt-4 inline-flex items-center justify-center min-h-11 px-5 py-2.5 rounded-btn bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors max-w-2xl text-center"
        >
          Start with {starter.length} {starterIsBudget ? "budget " : ""}picks (Amazon cart)
        </a>
      )}
      {t.slug === "rugs" && (
        <p className="mt-4 text-ink-2">
          Not sure which size you need? <a href="/guides/rug-size/" className="text-ink underline underline-offset-4">Use the rug size guide</a>; it also shows more rugs in your size.
        </p>
      )}
      <h2 className="sr-only">All picks</h2>
      <FindsFilter meta={meta} rooms={roomOptions}>
        {items.map((p, i) => (
          <div key={p.roomSlug + p.number} className="contents">
            <ProductCard product={{ ...p, number: i + 1 }} hideNumber stack />
            <a href={`/room/${p.roomSlug}/`} className="text-xs leading-4 min-h-8 line-clamp-2 text-ink-2 hover:text-ink underline underline-offset-2">
              See it styled in: {p.roomTitle}
            </a>
          </div>
        ))}
      </FindsFilter>
      <h2 className="font-display text-lg font-medium text-ink mt-10">More ways to shop by piece</h2>
      <nav className="mt-3 flex flex-wrap gap-2" aria-label="Other piece types">
        {liveFindTypes().filter((x) => x.slug !== t.slug).map((x) => (
          <a key={x.slug} href={`/finds/${x.slug}/`} className="px-3 py-2 rounded-btn bg-surface border border-line text-ink-2 text-xs font-semibold hover:border-muted">
            {x.label}
          </a>
        ))}
      </nav>
    </section>
  );
}
