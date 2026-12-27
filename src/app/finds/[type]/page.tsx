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
import { Related } from "@/components/Related";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const CATS = categories as Record<string, { label: string }>;
const roomCat = new Map(roomsData.rooms.map((r) => [r.slug, r.category]));

// Search result texts, one per type (written by SEO, 2026-12-28; about 120-155 characters, no counts)
const FIND_DESCRIPTIONS: Record<string, string> = {
  "christmas-decor": "Garlands, stockings, tree skirts, ornaments and bottle-brush trees from our holiday rooms, handy for dressing a mantel or a small apartment.",
  "curtains": "Linen, blackout and pinch pleat curtains, rods and no-drill brackets for renters and light sleepers, each one shown in a styled room.",
  "rugs": "Runners, round jute, washable vintage and fluffy rugs for entryways, bedsides and living rooms, with sizes and a photo of each one in a room.",
  "mirrors": "Arched, round, full-length and vanity mirrors to bounce light around a narrow hall, bathroom or bedroom, each styled in one of our rooms.",
  "wall-art": "Canvas sets, framed still life, nursery prints and textured pieces for a bare wall over a sofa, crib or coffee bar, shown in real layouts.",
  "candles": "Tapers, brass holders, flameless pillars and lanterns for a warm table or mantel, including LED picks for homes with pets or small children.",
  "closet-storage": "Under-bed bags, slim hangers, drawer dividers, shoe boxes and door organizers for anyone living with one small closet and no spare room.",
  "lighting": "Floor, table and desk lamps, sconces, pendants and string lights, including plug-in and rechargeable picks that need no electrician.",
  "furniture": "Nightstands, desks, chairs, benches, side tables and racks picked for tight rooms, so you can check how each one fits in a finished space.",
  "bedding-throws": "Duvet sets, comforters, throw blankets and pillow covers to change how a bed or sofa looks in an afternoon, shown together in styled rooms.",
  "storage": "Floating shelves, rope baskets, canisters, hampers and rolling carts that clear counters and floors in a kitchen, bathroom or laundry corner.",
  "plants-vases": "Faux olive trees, eucalyptus, pothos, pampas and vases that need no water or sunlight, for dim apartments and people who forget plants.",
  "kitchen-coffee": "Mugs, syrup pumps, frothers, canisters, trays and dinnerware for setting up a coffee corner or a tidier counter in a small or rental kitchen.",
  "bath": "Faucets, towel bars, bath mats, caddies and shower curtains to freshen a tired bathroom, with a few no-drill picks that suit renters.",
  "bar-entertaining": "Bar carts, coupes, shakers, ice buckets, coasters and movie-night extras for hosting friends at home, even when there is no dining room.",
  "home-gym": "Yoga mats, bands, dumbbells, a kettlebell and a walking pad for working out in a bedroom or living room and putting it all away after.",
  "desk-accessories": "Monitor stands, light bars, desk pads, wall grids and cork boards for a calmer desk in a bedroom, dorm or closet office that also looks good."
};

// The guide that answers the size question for this kind of piece
const SIZE_GUIDE: Record<string, { ask: string; label: string; href: string }> = {
  rugs: { ask: "Not sure of the size?", label: "Use the rug size guide", href: "/guides/rug-size/" },
  curtains: { ask: "Not sure of the length or the rod?", label: "Use the curtain size guide", href: "/guides/curtain-size/" },
  lighting: { ask: "Not sure how big or how high?", label: "Use the light fixture size guide", href: "/guides/lighting/" },
  "wall-art": { ask: "Not sure how high it goes?", label: "See how high to hang art", href: "/guides/hang-art/" },
  mirrors: { ask: "Mirrors hang by the same rules as art:", label: "find the right height", href: "/guides/hang-art/" },
};

export function generateStaticParams() {
  return liveFindTypes().map((t) => ({ type: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const t = liveFindTypes().find((x) => x.slug === type);
  if (!t) return {};
  const items = findsBySlug()[t.slug] || [];
  return {
    title: seoTitle(t.title, " — ", `(${items.length} Picks)`),
    description: FIND_DESCRIPTIONS[t.slug] ?? `${t.label}: ${items.length} hand-picked Amazon pieces from our AI-styled rooms, with direct links.`,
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
      <Breadcrumbs trail={[["Shop by piece", "/finds/"], [t.label, `/finds/${t.slug}/`]]} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <a href="/finds/" className="hover:text-ink underline-offset-2 hover:underline">Shop by piece</a>
        <span aria-hidden="true"> / </span>
        <span className="text-ink-2">{t.label}</span>
      </nav>
      <h1 className="font-display text-3xl max-sm:text-[1.75rem] max-sm:leading-tight sm:text-4xl font-medium text-ink mt-4">{t.title}</h1>
      <p className="text-ink-2 mt-3 max-w-2xl md:max-w-[34rem]">
        {t.label} picked by hand from our styled rooms, newest first. Each card links the room it was styled in.
      </p>
      {/* FTC: disclosure sits above the first affiliate link (moved up 2026-12-08) */}
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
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
      {SIZE_GUIDE[t.slug] && (
        <p className="mt-3 text-sm text-ink-2">
          {SIZE_GUIDE[t.slug].ask} <a href={SIZE_GUIDE[t.slug].href} className="text-ink underline underline-offset-4">{SIZE_GUIDE[t.slug].label}</a>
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
      <Related path={`/finds/${t.slug}/`} />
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
