import { roomsData } from "@/lib/catalog";
import planner from "@/data/planner-products.json";
import categories from "@/data/categories.json";
import { FIND_TYPES, asinOf, liveFindTypes, typeOf, FIND_OVERRIDES } from "@/lib/finds";
import { FIX_LISTS, FIX_PAGES, fixItems } from "@/lib/fixes";
import { GIFT_GUIDES, giftItems } from "@/lib/gifts";
import { GUIDES } from "@/lib/guides";
import { ROUNDUPS } from "@/lib/roundups";
import type { Product } from "@/components/ProductCard";
import type { SearchIndex, SearchItem } from "@/lib/search";

const CATS = categories as Record<string, { label: string }>;

// What each kind of planner piece is called, and the rooms it belongs in
const KIND: Record<string, string> = {
  sofa: "sofa living room", sectional: "sectional sofa living room", chaise: "chaise sofa living room", recliner: "recliner armchair living room", chair: "armchair chair living room",
  coffee: "coffee table living room", side: "side table living room", tv: "tv stand living room", rug: "rug", lamp: "lamp floor lamp", plant: "plant", desk: "desk office", deskchair: "desk chair office",
  nightstand: "nightstand bedroom", bookcase: "bookcase bookshelf shelf", stools: "bar stool kitchen", bench: "bench entryway", dining: "dining table", seat: "dining chair", mirror: "mirror", cart: "bar cart cart",
  cabinet: "cabinet sideboard", ottoman: "ottoman", console: "console table entryway", petbed: "dog bed cat bed", dresser: "dresser bedroom", bed: "bed frame bed bedroom",
};
// Everyday words for the lists, beyond their own label
const LIST_WORDS: Record<string, string> = {
  "christmas-decor": "christmas tree holiday ornament garland stocking", lighting: "lamp pendant sconce lantern string lights floor lamp table lamp chandelier", furniture: "desk chair table side table bench nightstand stool crib headboard ottoman desk chair armchair",
  "bedding-throws": "comforter sheet throw blanket pillow", storage: "shelf basket hamper organizer jar hook rack bookcase box", "closet-storage": "hanger clothes organizer", "plants-vases": "plant faux tree vase eucalyptus flower pampas olive",
  "kitchen-coffee": "mug kitchen tray frother dinnerware tablecloth plate", bath: "bathroom towel faucet bath mat soap", "bar-entertaining": "bar cart coaster decanter glass wine", "home-gym": "dumbbell yoga mat treadmill kettlebell gym", "desk-accessories": "monitor keyboard office desk organizer", "wall-art": "wall art print frame", candles: "candle holder", rugs: "rug runner carpet", curtains: "curtain", mirrors: "mirror",
};
const GUIDE_WORDS: Record<string, string> = {
  "rug-size": "rug size runner", "curtain-size": "curtain size length rod", "hang-art": "wall art height hang mirror frame size", lighting: "lamp pendant size height bulb", "color-palette": "color palette paint combination",
};

/** Who people type after "gift for", and the guide that suits them (as in the gift quiz) */
const GIFT_FOR: Record<string, string> = {
  "cozy-gifts": "dad father grandpa grandma grandparents husband wife boyfriend girlfriend him her",
  "cozy-stocking-stuffers": "teacher coworker boss neighbor secret santa",
  "desk-and-dorm-gifts": "student college",
};
export function searchIndex(): SearchIndex {
  const items: SearchItem[] = [], asins = new Set<string>(), images = new Set<string>();
  const add = (p: Product, words: string, extra: Partial<SearchItem>) => {
    const a = p.store === "etsy" ? undefined : asinOf(p) || undefined;
    if (images.has(p.image)) return;
    images.add(p.image);
    const repeat = !!a && asins.has(a);
    if (a) asins.add(a);
    const t = (a && a in FIND_OVERRIDES ? FIND_OVERRIDES[a] : typeOf(p.name)) ?? "";
    const label = FIND_TYPES.find((x) => x.slug === t)?.label ?? "";
    items.push({
      n: p.name, ...(p.shortName && p.shortName !== p.name ? { s: p.shortName } : {}), ...(p.facts ? { f: p.facts } : {}), ...(p.description ? { d: p.description } : {}), i: p.image,
      ...(a ? { a } : {}), ...(p.tier ? { t: p.tier } : {}), w: `${label} ${words}`.trim(), ...(p.store === "etsy" ? { e: p.shopUrl } : {}), ...(repeat ? { x: 1 as const } : {}), ...extra,
    });
  };
  // newest rooms first, then the fixes, the gifts and the pieces of the room planner
  for (const r of [...roomsData.rooms].reverse())
    for (const p of r.products as Product[]) add(p, CATS[r.category]?.label ?? r.category, { r: r.slug, o: p.number });
  for (const l of FIX_LISTS) for (const p of fixItems(l)) add(p, "", { g: 1 });
  for (const g of GIFT_GUIDES) for (const p of giftItems(g)) add(p, "", { g: 1 });
  for (const p of planner) add({ number: 0, name: p.name, description: "", facts: p.facts ? [p.facts] : undefined, image: p.image, asin: p.asin }, KIND[p.kind] ?? "", { g: 1 });

  // where each gift of a guide sits in `items` (the first entry of its ASIN, or of its picture)
  const at = (p: Product) => { const a = asinOf(p); return items.findIndex((x) => !x.x && (a ? x.a === a : x.i === p.image)); };
  return {
    items,
    links: [
      ...liveFindTypes().map((t) => ({ h: `/finds/${t.slug}/`, l: t.label, w: LIST_WORDS[t.slug] ?? "", k: "list" as const })),
      ...GUIDES.map((g) => ({ h: `/guides/${g.slug}/`, l: ({ "rug-size": "Rug size guide", "curtain-size": "Curtain size guide", "hang-art": "How high to hang art", lighting: "Light size guide", "color-palette": "Color palette guide" } as Record<string, string>)[g.slug] ?? g.title, w: `guide ${GUIDE_WORDS[g.slug] ?? ""}`, k: "guide" as const })),
      ...GIFT_GUIDES.map((g) => ({ h: `/gifts/${g.slug}/`, l: g.title, w: `gift ${g.label} ${GIFT_FOR[g.slug] ?? ""}`, p: giftItems(g).map(at).filter((n) => n >= 0), k: "gift" as const })),
      ...FIX_LISTS.map((l) => ({ h: `/fixes/${l.slug}/`, l: l.short, w: "renter small space fix", k: "fix" as const })),
      ...FIX_PAGES.map((p) => ({ h: `/fixes/${p.slug}/`, l: p.title, w: "renter fix", k: "fix" as const })),
      ...ROUNDUPS.map((r) => ({ h: `/picks/${r.slug}/`, l: r.title, w: "budget", k: "page" as const })),
      { h: "/room-planner/", l: "Room planner", w: "plan layout floor plan furniture sofa sectional bed dresser tv stand armchair recliner dining table", k: "page" },
      { h: "/quiz/", l: "Style quiz", w: "style quiz", k: "page" },
      { h: "/gift-quiz/", l: "Gift quiz", w: "gift quiz", k: "gift" },
    ],
    rooms: [...roomsData.rooms].reverse().map((r) => ({ s: r.slug, l: r.title, w: `${r.subtitle} ${r.constraint} ${CATS[r.category]?.label ?? ""} ${r.category} ${r.tags.join(" ")} ${r.products.map((p) => p.name).join(" ")}` })),
  };
}
