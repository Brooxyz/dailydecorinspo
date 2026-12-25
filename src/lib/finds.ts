import { roomsData } from "@/lib/catalog";
import type { Product } from "@/components/ProductCard";
import { seasonOf } from "@/lib/season";

// Roundup pages ("Best Amazon Rugs for Cozy Rooms") built from every room's products.
// A product goes to the first type whose pattern matches its name. Etsy items are left out.
export const FIND_TYPES = [
  // Christmas first (2026-12-04): names with "Christmas" (trees, tablecloths, throws) belong here, not in lighting/furniture/plants
  { slug: "christmas-decor", label: "Christmas Decor", title: "Best Amazon Christmas Decor: Garlands, Ornaments & Stockings", re: /christmas|ornament|garland|stocking|ribbon bow/i },
  { slug: "curtains", label: "Curtains", title: "Best Amazon Curtains for Cozy, Light-Filled Rooms", re: /curtain/i },
  { slug: "rugs", label: "Rugs", title: "Best Amazon Rugs & Runners", re: /\brug|runner/i },
  { slug: "mirrors", label: "Mirrors", title: "Best Amazon Wall Mirrors for Small Spaces", re: /mirror(?!ed shel)/i },
  { slug: "wall-art", label: "Wall Art", title: "Best Amazon Wall Art Sets for a Styled Look", re: /wall art|wall decor|\bart\b|print|canvas|painting|poster|still life/i },
  // added 2026-12-16 (round 2 content fill): candles and closet storage get their own roundups, ahead of lighting and storage
  { slug: "candles", label: "Candles & Holders", title: "Best Amazon Candles, Flameless Candles & Candle Holders", re: /candle(?! warmer)|\btapers?\b/i },
  { slug: "closet-storage", label: "Closet & Under-Bed", title: "Best Amazon Closet & Under-Bed Storage", re: /closet|hangers?\b|under-bed|drawer (storage )?organizer|shoe storage box/i },
  { slug: "lighting", label: "Lighting", title: "Best Amazon Lamps, Pendants & Cozy Lighting", re: /\blamps?\b|\blight(s|ing)?\b(?! (greige|gr[ae]y|blue|pink|wood|beige))|sconce|pendant|lantern|candle/i },
  { slug: "furniture", label: "Furniture", title: "Best Budget Amazon Furniture for Small Rooms", re: /desk(?! pad)|chair|(?<!por)table(?!cloth| runner)|bench|nightstand|crib|headboard|sofa|rocker|bean bag|stool|cabinet|ladder|rack|luggage/i },
  { slug: "bedding-throws", label: "Bedding & Throws", title: "Best Amazon Bedding, Throws & Pillows", re: /comforter|duvet|sheet|blanket|throw|pillow|quilt|bedding|canopy/i },
  { slug: "storage", label: "Shelves & Storage", title: "Best Amazon Shelves, Baskets & Storage", re: /^(?!.*(?:coaster|bar cart|beverage dispenser)).*?(?:shel|basket|hamper|ledge|organizer|canister|jar|holder|tree holder|caddy|\bbox\b|hook|riser|crock|dispenser|storage|\bbins?\b|pantry label|clothes rod)/i },
  { slug: "plants-vases", label: "Plants & Vases", title: "Best Amazon Faux Plants & Vases", re: /plant|tree|eucalyptus|vase|branch|pampas|olive|pothos/i },
  // added 2026-12-02 so bath, kitchen, holiday, bar, fitness and desk pieces get a roundup too (kitchen before bath: "kitchen towels")
  { slug: "kitchen-coffee", label: "Kitchen & Coffee", title: "Best Amazon Kitchen & Coffee Bar Finds", re: /\bmugs?\b|coffee|sugar bowl|cutting board|fruit bowl|kitchen|cookbook|backsplash|utensil|frother|serving tray|mug warmer|cocoa|dinner plate|dinnerware|salad plate|tablecloth|table runner|placemat|napkin|charger plate/i },
  { slug: "bath", label: "Bath", title: "Best Amazon Bathroom Upgrades: Faucets, Towels & Mats", re: /faucet|towel|bath mat|shower/i },
  { slug: "bar-entertaining", label: "Bar & Entertaining", title: "Best Amazon Bar Cart & Entertaining Finds", re: /popcorn|projector|beverage dispenser|cocktail|decanter|ice bucket|whiskey|\bwine\b|coupe|bar cart|coaster|champagne/i },
  { slug: "home-gym", label: "Home Gym", title: "Best Amazon Home Gym Basics for Small Spaces", re: /resistance band|yoga|foam roller|dumbbell|kettlebell|treadmill|walking pad|water bottle|body weight scale/i },
  { slug: "desk-accessories", label: "Desk Accessories", title: "Best Amazon Desk Accessories for a Calm Workspace", re: /monitor|desk pad|bulletin|wall grid|keyboard|echo dot|smart speaker|cable tray/i },
] as const;

// Explicit re-filing by ASIN (round 2, 2026-12-08): fixes items the name patterns put in the wrong roundup,
// instead of growing the regexes further. Value: a FIND_TYPES slug, or null to leave the item out of /finds/.
// Add a line here when a new product lands in the wrong roundup.
export const FIND_OVERRIDES: Record<string, string | null> = {
  "B0B6J6SF3T": "storage", // AmazerBath Over-the-Toilet Storage Rack (room 06), was furniture
  "B0DGBSZKCL": "bath", // LUMI Bath Mat Rug (room 06), was rugs
  "B0B58WG12H": "wall-art", // Felt Cloud Baby Mobile (room 14), was furniture
  "B0DSBFXXCL": "bedding-throws", // Konssy Muslin Crib Sheets (room 14), was furniture
  "B07T4GDPPW": "storage", // Gold Mirrored Glass Vanity Tray (room 17), was mirrors
  "B0CPDPJYRW": "bar-entertaining", // Round Gold Mirrored Tray (room 19), was mirrors
  "B0CJ6F72JT": "storage", // Wall-Mounted Collapsible Drying Rack (room 20), was furniture
  "B08MFMCR7G": "christmas-decor", // Wooden Nutcrackers (room 24), was furniture
  "B08K3QYVJX": "storage", // Bamboo Lazy Susan Turntables (room 31), was furniture
  "B07R4H5J2C": "storage", // Bamboo Spice Rack (room 31), was furniture
  "B09L62NFJ2": "desk-accessories", // Under-Desk Cable Management Tray (room 33), was furniture
};

export const asinOf = (p: Product) => p.asin || (p.amazonUrl || "").match(/\/dp\/([A-Z0-9]{10})/)?.[1] || "";

export type FindItem = Product & { roomTitle: string; roomSlug: string };

export function typeOf(name: string): string | null {
  for (const t of FIND_TYPES) if (t.re.test(name)) return t.slug;
  return null;
}

const roomIndex = new Map(roomsData.rooms.map((r, i) => [r.slug, i]));

export function findsBySlug(): Record<string, FindItem[]> {
  const out: Record<string, FindItem[]> = {};
  const seen = new Set<string>(); // same ASIN in two rooms: list it once (first room wins)
  for (const room of roomsData.rooms) {
    for (const p of room.products as Product[]) {
      if (p.store === "etsy" || !p.amazonUrl) continue;
      const asin = asinOf(p);
      const t = asin && asin in FIND_OVERRIDES ? FIND_OVERRIDES[asin] : typeOf(p.name);
      if (!t) continue;
      const key = p.asin || p.amazonUrl;
      if (seen.has(key)) continue;
      seen.add(key);
      (out[t] ||= []).push({ ...p, roomTitle: room.title, roomSlug: room.slug });
    }
  }
  // Newest rooms first. (Not by rating: Amazon does not let a site use its customer ratings.)
  for (const k of Object.keys(out)) out[k].sort((a, b) => roomIndex.get(b.roomSlug)! - roomIndex.get(a.roomSlug)! || a.number - b.number);
  return out;
}

// The picture on a type's tile: a piece that says at a glance what is behind it (the newest piece can be a curtain rod)
const COVERS: Record<string, string> = {
  curtains: "room-12/curtains.jpg", rugs: "room-25/rug.jpg", "bar-entertaining": "room-19/bar-cart.jpg", "closet-storage": "room-39/velvet-hangers.jpg",
  storage: "room-43/storage-baskets.jpg", "desk-accessories": "room-04/riser.jpg", furniture: "room-23/chair.jpg", "kitchen-coffee": "room-41/coffee-mugs.jpg",
};
export const findCover = (slug: string, items: FindItem[]): string | undefined =>
  (items.find((p) => COVERS[slug] && p.image.endsWith(`/${COVERS[slug]}`)) ?? items[0])?.image;

export function liveFindTypes() {
  const by = findsBySlug();
  const live = FIND_TYPES.filter((t) => (by[t.slug] || []).length >= 3);
  // Christmas leads FIND_TYPES only for the name matching. In lists it goes last once the season is over
  // (build date, one day ahead, so a build on Dec 25 already has it last).
  if (seasonOf(Date.now() + 86_400_000) === "christmas") return live;
  return [...live.filter((t) => t.slug !== "christmas-decor"), ...live.filter((t) => t.slug === "christmas-decor")];
}
