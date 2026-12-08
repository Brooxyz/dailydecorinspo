import roomsData from "@/data/rooms.json";
import type { Product } from "@/components/ProductCard";

// Roundup pages ("Best Amazon Rugs for Cozy Rooms") built from every room's products.
// A product goes to the first type whose pattern matches its name. Etsy items are left out.
export const FIND_TYPES = [
  // Christmas first (2026-12-04): names with "Christmas" (trees, tablecloths, throws) belong here, not in lighting/furniture/plants
  { slug: "christmas-decor", label: "Christmas Decor", title: "Best Amazon Christmas Decor: Garlands, Ornaments & Stockings", re: /christmas|ornament|garland|stocking|ribbon bow/i },
  { slug: "curtains", label: "Curtains", title: "Best Amazon Curtains for Cozy, Light-Filled Rooms", re: /curtain/i },
  { slug: "rugs", label: "Rugs", title: "Best Amazon Rugs & Runners", re: /\brug|runner/i },
  { slug: "mirrors", label: "Mirrors", title: "Best Amazon Wall Mirrors for Small Spaces", re: /mirror(?!ed shel)/i },
  { slug: "wall-art", label: "Wall Art", title: "Best Amazon Wall Art Sets for a Styled Look", re: /wall art|wall decor|\bart\b|print|canvas|painting|poster|still life/i },
  { slug: "lighting", label: "Lighting", title: "Best Amazon Lamps, Pendants & Cozy Lighting", re: /\blamps?\b|\blight(s|ing)?\b(?! (greige|gr[ae]y|blue|pink|wood|beige))|sconce|pendant|lantern|candle/i },
  { slug: "furniture", label: "Furniture", title: "Best Budget Amazon Furniture for Small Rooms", re: /desk(?! pad)|chair|table(?!cloth| runner)|bench|nightstand|crib|headboard|sofa|rocker|bean bag|stool|cabinet|ladder|rack|luggage/i },
  { slug: "bedding-throws", label: "Bedding & Throws", title: "Best Amazon Bedding, Throws & Pillows", re: /comforter|duvet|sheet|blanket|throw|pillow|quilt|bedding|canopy/i },
  { slug: "storage", label: "Shelves & Storage", title: "Best Amazon Shelves, Baskets & Storage", re: /^(?!.*(?:coaster|bar cart)).*?(?:shel|basket|hamper|ledge|organizer|canister|jar|holder|tree holder|caddy|\bbox\b|hook|riser|crock|dispenser|storage|\bbins?\b|pantry label|clothes rod)/i },
  { slug: "plants-vases", label: "Plants & Vases", title: "Best Amazon Faux Plants & Vases", re: /plant|tree|eucalyptus|vase|branch|pampas|olive|pothos/i },
  // added 2026-12-02 so bath, kitchen, holiday, bar, fitness and desk pieces get a roundup too (kitchen before bath: "kitchen towels")
  { slug: "kitchen-coffee", label: "Kitchen & Coffee", title: "Best Amazon Kitchen & Coffee Bar Finds", re: /\bmugs?\b|coffee|cutting board|fruit bowl|kitchen|cookbook|backsplash|utensil|frother|serving tray|mug warmer|cocoa|dinner plate|dinnerware|salad plate|tablecloth|table runner|placemat|napkin|charger plate/i },
  { slug: "bath", label: "Bath", title: "Best Amazon Bathroom Upgrades: Faucets, Towels & Mats", re: /faucet|towel|bath mat|shower/i },
  { slug: "bar-entertaining", label: "Bar & Entertaining", title: "Best Amazon Bar Cart & Entertaining Finds", re: /cocktail|decanter|ice bucket|whiskey|\bwine\b|coupe|bar cart|coaster|champagne/i },
  { slug: "home-gym", label: "Home Gym", title: "Best Amazon Home Gym Basics for Small Spaces", re: /resistance band|yoga|foam roller|dumbbell|kettlebell/i },
  { slug: "desk-accessories", label: "Desk Accessories", title: "Best Amazon Desk Accessories for a Calm Workspace", re: /monitor|desk pad|bulletin|wall grid|keyboard|echo dot|smart speaker|cable tray/i },
] as const;

export type FindItem = Product & { roomTitle: string; roomSlug: string };

export function typeOf(name: string): string | null {
  for (const t of FIND_TYPES) if (t.re.test(name)) return t.slug;
  return null;
}

export function findsBySlug(): Record<string, FindItem[]> {
  const out: Record<string, FindItem[]> = {};
  const seen = new Set<string>(); // same ASIN in two rooms: list it once (first room wins)
  for (const room of roomsData.rooms) {
    for (const p of room.products as Product[]) {
      if (p.store === "etsy" || !p.amazonUrl) continue;
      const t = typeOf(p.name);
      if (!t) continue;
      const key = p.asin || p.amazonUrl;
      if (seen.has(key)) continue;
      seen.add(key);
      (out[t] ||= []).push({ ...p, roomTitle: room.title, roomSlug: room.slug });
    }
  }
  // best rated first
  for (const k of Object.keys(out)) out[k].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  return out;
}

export function liveFindTypes() {
  const by = findsBySlug();
  return FIND_TYPES.filter((t) => (by[t.slug] || []).length >= 3);
}
