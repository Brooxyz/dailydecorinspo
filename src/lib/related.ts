import { roomsData } from "@/lib/catalog";
import { liveFindTypes } from "@/lib/finds";
import { FIX_LISTS, FIX_PAGES } from "@/lib/fixes";
import { GIFT_GUIDES } from "@/lib/gifts";
import { GUIDES } from "@/lib/guides";
import { ROUNDUPS } from "@/lib/roundups";

// One or two hand-written sentences per page that send the reader to the next useful page (2026-12-28, SEO report:
// 23 pages were never crawled, most had no link inside a text). A link is written [words](/path/). Rules: it helps the
// person on that page, the words say what is behind the link, no prices, no repeats of a link the page already has close by.
// <Related path="..."/> shows the line; an address that is not on the site stops the build.
// /guides/rug-size/ gets no new links before the Jan 5, 2027 comparison.
export const RELATED: Record<string, string> = {
  // Shop by piece
  "/finds/": "Shopping for a problem, not a piece? See our [renter and small-space fixes](/fixes/).",
  "/finds/curtains/": "Hanging them without a drill? A tension rod is one of our [renter-friendly no-drill fixes](/fixes/renter-friendly-no-drill-fixes/), and thermal panels are on the [winter draft fixes](/fixes/winter-draft-fixes/) list.",
  "/finds/rugs/": "Dog or cat at home? Our [pet-friendly washable rugs](/fixes/pet-friendly-washable-rugs/) list has washable picks and what to check before you buy.",
  "/finds/mirrors/": "Want the mirror to brighten the room? Hang it across from a window, or near one of these [lamps and sconces](/finds/lighting/).",
  "/finds/wall-art/": "Bare wall in a dark corner? One of our [wall mirrors](/finds/mirrors/) fills the same spot and reflects the light you have.",
  "/finds/candles/": "See tapers on a set table in the [date night dining room](/room/romantic-valentines-date-night-dining-32/), or add electric light from our [lamps and string lights](/finds/lighting/).",
  "/finds/closet-storage/": "Sorting a whole closet? Start with our [small closet storage fixes](/fixes/small-closet-storage-fixes/).",
  "/finds/lighting/": "For a softer glow, add [candles and flameless candles](/finds/candles/), or see our [cozy winter lighting fixes](/fixes/cozy-winter-lighting-fixes/).",
  "/finds/furniture/": "Will it fit? Try the size in the [room planner](/room-planner/) before you order. Short on floor space? See our [small living room fixes](/fixes/small-living-room-fixes/).",
  "/finds/bedding-throws/": "See a chunky throw and plaid pillows in use in the [cozy winter reading nook](/room/cozy-winter-reading-nook-23/).",
  "/finds/storage/": "Working on one tight spot? Go straight to our [small kitchen storage fixes](/fixes/small-kitchen-storage-fixes/), [small bathroom storage fixes](/fixes/small-bathroom-storage-fixes/) or [laundry room fixes](/fixes/laundry-room-fixes/).",
  "/finds/plants-vases/": "Buying for someone without a green thumb? See our [faux plant gifts](/gifts/faux-plant-gifts/).",
  "/finds/kitchen-coffee/": "See mugs, canisters and shelves together in the [sage coffee bar](/room/cozy-sage-coffee-bar-10/), or keep to the smaller pieces in our [budget kitchen counter finds](/picks/kitchen-coffee-bar-finds-under-30/).",
  "/finds/bath/": "Renting? Our [renter bathroom upgrades](/fixes/renter-bathroom-upgrades/) go up without a drill, and the [small bathroom storage fixes](/fixes/small-bathroom-storage-fixes/) clear the counter.",
  "/finds/bar-entertaining/": "Need something for the people who always host? See our [gifts for hosts](/gifts/gifts-for-hosts/).",
  "/finds/home-gym/": "See a walking pad, mat and kettlebell share one small corner in the [walking pad workout room](/room/new-year-walking-pad-workout-corner-45/).",
  "/finds/desk-accessories/": "Cords everywhere? Try our [desk cable fixes](/fixes/home-office-cable-fixes/). For a whole desk to copy, see the [Japandi home office corner](/room/japandi-home-office-corner-15/).",
  "/finds/christmas-decor/": "Packing it away leaves a bare room. Our [winter decor after Christmas](/fixes/winter-decor-after-christmas/) list has swaps that stay up until spring.",

  // Budget picks
  "/budget-finds/": "The smallest ones are in our [tiny-budget home finds](/picks/tiny-budget-finds-under-15/). Trying to solve a problem instead? See the [renter and small-space fixes](/fixes/).",
  "/picks/cozy-bedroom-finds-under-30/": "Nowhere to put it all? See our [small bedroom storage fixes](/fixes/bedroom-storage-fixes/). For the corner by the window there are [reading nook finds](/picks/reading-nook-finds-under-40/).",
  "/picks/bathroom-upgrades-under-25/": "Want to change more than the counter? See our [renter bathroom upgrades](/fixes/renter-bathroom-upgrades/).",
  "/picks/kitchen-coffee-bar-finds-under-30/": "Counter already full? Our [small kitchen storage fixes](/fixes/small-kitchen-storage-fixes/) make room first.",
  "/picks/living-room-finds-under-35/": "If the room is tight, start with our [small living room fixes](/fixes/small-living-room-fixes/). If it is cold by the window, see the [winter draft fixes](/fixes/winter-draft-fixes/).",
  "/picks/entryway-laundry-finds-under-35/": "For one spot at a time, see our [small entryway fixes](/fixes/small-entryway-fixes/) and [laundry room fixes](/fixes/laundry-room-fixes/).",
  "/picks/home-office-dorm-finds-under-40/": "Moving into a dorm? Our [dorm room fixes](/fixes/dorm-room-fixes/) need no tools. Buying for a student? See the [desk and dorm gifts](/gifts/desk-and-dorm-gifts/).",
  "/picks/dining-hosting-finds-under-35/": "Bar carts, shakers and ice buckets are in our [bar and entertaining finds](/finds/bar-entertaining/), tapers and holders in [candles](/finds/candles/).",
  "/picks/kids-room-nursery-finds-under-40/": "See book ledges, a canopy and a round rug together in the [boho kids reading nook](/room/boho-kids-reading-nook-11/).",
  "/picks/reading-nook-finds-under-40/": "See a finished one in the [cozy winter reading nook](/room/cozy-winter-reading-nook-23/), or a small version for kids in the [boho kids reading nook](/room/boho-kids-reading-nook-11/).",
  "/picks/tiny-budget-finds-under-15/": "Filling a stocking? Our [cozy stocking stuffers](/gifts/cozy-stocking-stuffers/) are small finds too.",
  "/picks/coffee-bar-finds-under-30/": "See a full setup in the [sage coffee bar](/room/cozy-sage-coffee-bar-10/) and the [pink Galentine's coffee bar](/room/galentines-coffee-bar-41/).",
  "/picks/valentines-day-at-home-finds/": "The three scenes come from our rooms: the [date night dining room](/room/romantic-valentines-date-night-dining-32/), the [movie night living room](/room/valentines-movie-night-living-room-44/) and the [Galentine's coffee bar](/room/galentines-coffee-bar-41/).",

  // Fixes (a list's own `more` line in fixes.json comes first)
  "/fixes/renter-friendly-no-drill-fixes/": "Worried about the deposit? [The move-out page](/fixes/move-out/) shows how stick-on fixes come off again.",
  "/fixes/small-kitchen-storage-fixes/": "Once the counter is clear, our [budget kitchen counter finds](/picks/kitchen-coffee-bar-finds-under-30/) are the pieces worth leaving out.",
  "/fixes/winter-draft-fixes/": "Drafts sealed? Add warm light with our [cozy winter lighting fixes](/fixes/cozy-winter-lighting-fixes/), or copy the [cozy winter reading nook](/room/cozy-winter-reading-nook-23/).",
  "/fixes/small-bathroom-storage-fixes/": "Ready to change the look too? See our [renter bathroom upgrades](/fixes/renter-bathroom-upgrades/).",
  "/fixes/dorm-room-fixes/": "Shopping for a student? See our [desk and dorm gifts](/gifts/desk-and-dorm-gifts/), or the finished [sage dorm room](/room/sage-cozy-dorm-room-21/).",
  "/fixes/cozy-winter-lighting-fixes/": "Every [lamp, sconce and string light](/finds/lighting/) from our rooms is in one list.",
  "/fixes/small-closet-storage-fixes/": "More hangers, bins and under-bed bags are in our [closet and under-bed storage](/finds/closet-storage/) list.",
  "/fixes/small-entryway-fixes/": "See a finished one in the [winter mudroom](/room/winter-mudroom-drop-zone-43/), or browse [wall mirrors](/finds/mirrors/) for a narrow hall.",
  "/fixes/rental-kitchen-upgrades/": "Short on space as well? See our [small kitchen storage fixes](/fixes/small-kitchen-storage-fixes/).",
  "/fixes/small-living-room-fixes/": "For pillows, plants and light, see our [budget living room finds](/picks/living-room-finds-under-35/).",
  "/fixes/laundry-room-fixes/": "See jars, a drying rack and a clothes rod together in the [organized laundry room](/room/bright-organized-laundry-room-20/).",
  "/fixes/home-office-cable-fixes/": "For a calm desk to copy, see the [Japandi home office corner](/room/japandi-home-office-corner-15/), or more [desk accessories](/finds/desk-accessories/).",
  "/fixes/renter-bathroom-upgrades/": "Counter still crowded? See our [small bathroom storage fixes](/fixes/small-bathroom-storage-fixes/).",
  "/fixes/pet-friendly-washable-rugs/": "Every [rug and runner](/finds/rugs/) from our rooms is in one list, with its size.",
  "/fixes/bedroom-storage-fixes/": "For what goes under the bed, see [closet and under-bed storage](/finds/closet-storage/). For throws and lamps, see our [budget bedroom finds](/picks/cozy-bedroom-finds-under-30/).",
  "/fixes/winter-decor-after-christmas/": "To fill the empty corner, see all our [faux plants and vases](/finds/plants-vases/).",

  // Gifts
  "/gift-quiz/": "Rather browse? All our [gift guides](/gifts/) are sorted by person and by occasion.",
  "/gifts/cozy-gifts/": "Need something smaller? See our [cozy stocking stuffers](/gifts/cozy-stocking-stuffers/).",
  "/gifts/gifts-for-the-home-cook/": "More mugs, canisters and trays are in our [kitchen and coffee finds](/finds/kitchen-coffee/).",
  "/gifts/cozy-stocking-stuffers/": "More small things that get used: our [tiny-budget home finds](/picks/tiny-budget-finds-under-15/).",
  "/gifts/gifts-for-book-lovers/": "Give them the corner, too: our [budget reading nook finds](/picks/reading-nook-finds-under-40/) have side tables, throws and soft light.",
  "/gifts/self-care-gifts/": "Shopping for Mom? See our [Mother's Day gifts for the home](/gifts/mothers-day-gifts/).",
  "/gifts/desk-and-dorm-gifts/": "Move-in day coming up? Our [dorm room fixes](/fixes/dorm-room-fixes/) need no tools.",
  "/gifts/gifts-for-kids-and-new-parents/": "See the canopy, bean bag and star lights together in the [boho kids reading nook](/room/boho-kids-reading-nook-11/).",
  "/gifts/housewarming-gifts/": "Is the new place a rental? Our [no-drill fixes](/fixes/renter-friendly-no-drill-fixes/) go up without holes in the wall.",
  "/gifts/christmas-decor-gifts/": "More garlands, stockings and ornaments are in our [Christmas decor](/finds/christmas-decor/) list.",
  "/gifts/gifts-for-coffee-lovers/": "See a mug tree, syrup dispensers and a frother together in the [Galentine's coffee bar](/room/galentines-coffee-bar-41/).",
  "/gifts/gifts-for-hosts/": "Glasses, shakers and bar carts are in our [bar and entertaining finds](/finds/bar-entertaining/).",
  "/gifts/valentines-day-gifts/": "See the tapers, plates and tablecloth on a set table in the [date night dining room](/room/romantic-valentines-date-night-dining-32/).",
  "/gifts/mothers-day-gifts/": "Does she like flowers that need no care? See our [faux plant gifts](/gifts/faux-plant-gifts/).",
  "/gifts/gifts-for-teens/": "Making over the whole room? Our [dorm room fixes](/fixes/dorm-room-fixes/) work in a teen bedroom as well.",
  "/gifts/faux-plant-gifts/": "Shopping for Mom? The faux tulips in a glass vase are in our [Mother's Day gifts for the home](/gifts/mothers-day-gifts/).",

  // Guides (rug-size, curtain-size and lighting are edited in their own files)
  "/guides/hang-art/": "Every piece from our rooms is in two lists: [wall art](/finds/wall-art/) and [wall mirrors](/finds/mirrors/).",
  "/guides/curtain-size/": "All the [curtains, rods and no-drill brackets](/finds/curtains/) from our rooms are in one list. Renting? See the [no-drill fixes](/fixes/renter-friendly-no-drill-fixes/).",
  "/guides/lighting/": "All the [lamps, sconces and pendants](/finds/lighting/) from our rooms are in one list. No wiring? Try the [cozy winter lighting fixes](/fixes/cozy-winter-lighting-fixes/).",
  "/guides/color-palette/": "Start with the largest pieces, because they set the main color: [rugs](/finds/rugs/), [curtains](/finds/curtains/), then [bedding and throws](/finds/bedding-throws/).",
};

/** Room pages: the list for this kind of room, then one more that fits it (by category in categories.json) */
const ROOM_LINE: Record<string, string> = {
  bedroom: "More for a bedroom: our [budget bedroom finds](/picks/cozy-bedroom-finds-under-30/) and all [bedding and throws](/finds/bedding-throws/).",
  "dorm-room": "More for a dorm: our [budget home office and dorm finds](/picks/home-office-dorm-finds-under-40/) and [dorm room fixes](/fixes/dorm-room-fixes/).",
  "kids-room": "More for a kids room: our [budget kids room and nursery finds](/picks/kids-room-nursery-finds-under-40/) and [gifts for kids](/gifts/gifts-for-kids-and-new-parents/).",
  nursery: "More for a nursery: our [budget kids room and nursery finds](/picks/kids-room-nursery-finds-under-40/) and [gifts for new parents](/gifts/gifts-for-kids-and-new-parents/).",
  bathroom: "More for a bathroom: our [budget bathroom upgrades](/picks/bathroom-upgrades-under-25/) and all [faucets, towels and bath mats](/finds/bath/).",
  vanity: "More for a vanity: our [budget bathroom upgrades](/picks/bathroom-upgrades-under-25/) and all [mirrors](/finds/mirrors/).",
  "laundry-room": "More for a laundry room: our [budget entryway and laundry finds](/picks/entryway-laundry-finds-under-35/) and [laundry room fixes](/fixes/laundry-room-fixes/).",
  kitchen: "More for a kitchen: our [budget kitchen counter finds](/picks/kitchen-coffee-bar-finds-under-30/) and [small kitchen storage fixes](/fixes/small-kitchen-storage-fixes/).",
  "coffee-bar": "More for a coffee bar: our [budget coffee bar finds](/picks/coffee-bar-finds-under-30/) and all [kitchen and coffee pieces](/finds/kitchen-coffee/).",
  "living-room": "More for a living room: our [budget living room finds](/picks/living-room-finds-under-35/) and all [lamps and lighting](/finds/lighting/).",
  "reading-nook": "More for a reading nook: our [budget reading nook finds](/picks/reading-nook-finds-under-40/) and all [lamps and lighting](/finds/lighting/).",
  entryway: "More for an entryway: our [budget entryway and laundry finds](/picks/entryway-laundry-finds-under-35/) and all [wall mirrors](/finds/mirrors/).",
  "desktop-setup": "More for a desk: our [budget home office and dorm finds](/picks/home-office-dorm-finds-under-40/) and all [desk accessories](/finds/desk-accessories/).",
  "dining-nook": "More for a dining table: our [budget dining and hosting finds](/picks/dining-hosting-finds-under-35/) and all [candles and holders](/finds/candles/).",
  "home-bar": "More for a home bar: our [budget dining and hosting finds](/picks/dining-hosting-finds-under-35/) and all [bar and entertaining pieces](/finds/bar-entertaining/).",
  "home-gym": "More for a workout corner: all our [home gym basics](/finds/home-gym/).",
};
export const roomLine = (category: string, hasRug: boolean): string | undefined =>
  [ROOM_LINE[category], hasRug && "Dog or cat at home? See our [pet-friendly washable rugs](/fixes/pet-friendly-washable-rugs/)."].filter(Boolean).join(" ") || undefined;

const PAGES = new Set([
  "/finds/", "/fixes/", "/gifts/", "/guides/", "/room-planner/",
  ...liveFindTypes().map((t) => `/finds/${t.slug}/`),
  ...[...FIX_LISTS, ...FIX_PAGES].map((l) => `/fixes/${l.slug}/`),
  ...GIFT_GUIDES.map((g) => `/gifts/${g.slug}/`),
  ...GUIDES.map((g) => `/guides/${g.slug}/`),
  ...ROUNDUPS.map((r) => `/picks/${r.slug}/`),
  ...roomsData.rooms.map((r) => `/room/${r.slug}/`),
]);

/** "a [b](/c/) d" -> text and link parts */
export function linkParts(line: string): (string | { label: string; href: string })[] {
  return line.split(/(\[[^\]]+\]\([^)]+\))/).filter(Boolean).map((s) => {
    const m = s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return s;
    if (!PAGES.has(m[2])) throw new Error(`related.ts: ${m[2]} is not a page of the site`);
    return { label: m[1], href: m[2] };
  });
}
