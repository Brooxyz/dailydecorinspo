// /fixes/ugly-things/: the index by what the visitor is stuck with (idea round 2026-12-23).
// `rooms`: `has` = the ugly thing (or its color) is really visible in that room photo; otherwise it only shows the fix.
export type UglyThing = {
  id: string;
  chip: string;
  name: string;
  line: string; // the one-line verdict
  steps: string[];
  skip: string; // what makes it worse
  pieces: string[]; // ASINs already on the site
  rooms: { slug: string; note: string; has?: boolean }[];
};

export const UGLY_THINGS: UglyThing[] = [
  {
    id: "beige-carpet", chip: "Beige carpet", name: "Wall-to-wall beige carpet",
    line: "Put a rug on it. Yes, on carpet.",
    steps: [
      "Pick a flat, low-pile rug with a pattern or a border, so the edge looks deliberate.",
      "Make sure you can see where it ends. A plain beige rug on beige carpet looks like a stain.",
      "Get at least the front legs of the bed or sofa on it. Furniture is what stops a rug from creeping on carpet. A small round one belongs in a reading corner.",
    ],
    skip: "A shag rug on carpet. Two soft layers wrinkle and trip people.",
    pieces: ["B0GHY1D4P1", "B0DC64M2YN"],
    rooms: [
      { slug: "no-drill-boutique-hotel-bedroom-25", note: "a low-pile patterned rug, partly under the bed" },
      { slug: "boho-kids-reading-nook-11", note: "the round patterned rug" },
    ],
  },
  {
    id: "orange-oak-cabinets", chip: "Orange oak cabinets", name: "Orange oak cabinets",
    line: "Stop matching them. Every extra yellow wood makes them more orange.",
    steps: [
      "Keep what sits next to them cream, white, black or deep green.",
      "Cover a busy backsplash with plain cream tile, so the wood is the only loud thing.",
      "Change the knobs and put the old ones in a labeled bag for move-out.",
    ],
    skip: "Gray. Next to orange wood it turns blue.",
    pieces: ["B0GZPBYN3H", "B0CKQNP26P"],
    rooms: [{ slug: "renter-friendly-warm-kitchen-counter-27", note: "plain cream tile and white next to the cabinets" }],
  },
  {
    id: "boob-light", chip: "The boob light", name: "The boob light on the ceiling",
    line: "You can't always replace it, but you never have to turn it on.",
    steps: [
      "Use two or three lamps at different heights and leave the ceiling light for finding lost earrings.",
      "Buy the same warm bulb for all of them: 2700K on the box.",
      "Over a table, hang a plug-in pendant from a ceiling hook and run the cord down a corner.",
    ],
    skip: "A brighter bulb in the ceiling light. Now you can see it better.",
    pieces: ["B0D2GWCPBB", "B0CQT7LQLZ"],
    rooms: [
      { slug: "warm-cafe-dining-nook-12", note: "plug-in pendant, cord along the wall" },
      { slug: "cozy-winter-reading-nook-23", note: "one floor lamp does the whole corner" },
    ],
  },
  {
    id: "vertical-blinds", chip: "Vertical blinds", name: "Vertical blinds",
    line: "Unclip the slats, keep the track, hang curtains in front.",
    steps: [
      "Check your lease, then unclip the slats and store them flat with a label. You'll want them on move-out day.",
      "Put a rod above the track with adhesive brackets and hang curtains that reach the floor.",
      "Check the weight first: brackets, rod and curtains together have to stay under the bracket limit.",
    ],
    skip: "Short curtains. They show the track and the blinds.",
    pieces: ["B0DC655Q71", "B0CSSDGWVT"],
    rooms: [{ slug: "no-drill-boutique-hotel-bedroom-25", note: "floor-length curtains on stick-on brackets" }],
  },
  {
    id: "gray-vinyl-floor", chip: "Gray vinyl floor", name: "Gray vinyl plank floor",
    line: "The floor is cold, so everything touching it should be warm.",
    steps: [
      "Cover the middle with a cream, rust or tan rug.",
      "Use warm wood for the legs that stand on it: table, lamp, nightstand.",
      "Read the back of the rug and the pad. Rubber and latex can stain vinyl for good, so look for one sold as vinyl-safe.",
    ],
    skip: "A gray sofa to match. That's a waiting room.",
    pieces: ["B0D2GWCPBB", "B0BRQBVKBB"],
    rooms: [{ slug: "january-reset-under-bed-closet-storage-39", note: "gray plank floor with nothing warm on it. Tidy, but cold", has: true }],
  },
  {
    id: "popcorn-ceiling", chip: "Popcorn ceiling", name: "Popcorn ceiling",
    line: "The texture is only ugly when light hits it from the side.",
    steps: [
      "Use lamps with shades that push light down, and keep them away from the ceiling.",
      "Put the tall, interesting thing at eye level: a mirror, art, a big plant.",
      "Leave it alone. In older homes the texture can contain asbestos, so nobody should scrape it before it's tested.",
    ],
    skip: "Uplights and wall lights that shine up. They draw every bump.",
    pieces: ["B0HHJ95764", "B0D2GWCPBB"],
    rooms: [{ slug: "moody-designer-living-room-corner-26", note: "low lamps, nothing shining up" }],
  },
  {
    id: "ugly-backsplash", chip: "Dated backsplash", name: "A backsplash from another decade",
    line: "Cover the strip you see from the door. The rest can wait.",
    steps: [
      "Wash the wall with dish soap and let it dry overnight. Grease is why these tiles fall off.",
      "Start in the middle of the wall, not in a corner, so both ends get the same cut.",
      "Stick one tile somewhere hidden, leave it a week, then peel it. If paint comes off with it, stop there.",
    ],
    skip: "Sticking tile right behind a gas burner. Check the heat limit on the box first.",
    pieces: ["B0GZPBYN3H", "B0CX5DNVJ6"],
    rooms: [
      { slug: "renter-friendly-warm-kitchen-counter-27", note: "cream stick-on tile and light bars" },
      { slug: "smart-kitchen-counter-echo-spot-40", note: "plain white tile, green cabinets" },
    ],
  },
  {
    id: "beige-bathroom", chip: "Beige bathroom tile", name: "Beige bathroom tile",
    line: "Agree with it. White next to old beige makes the beige look dirty.",
    steps: [
      "Go cream, sand and wood instead of bright white.",
      "Hang one plain fabric curtain, full width. It hides more tile than anything else you can buy.",
      "Add one color in the towels, like sage. One.",
    ],
    skip: "A gray bath mat.",
    pieces: ["B0DZGWLF8J", "B0BFPNB7GZ"],
    rooms: [{ slug: "15-minute-spa-rental-bathroom-29", note: "beige tile, cream curtain, sage towels", has: true }],
  },
  {
    id: "ugly-couch", chip: "The ugly couch", name: "The couch you can't replace yet",
    line: "Cover the back and the seat, not the whole couch.",
    steps: [
      "Fold a big throw over the back and down the seat, tucked in tight. A full slipcover never stays put.",
      "Use two large pillows in one solid color, taken from something else in the room.",
      "Put a tall lamp or plant next to it so the couch isn't the biggest thing there.",
    ],
    skip: "Six small pillows. Now it's an ugly couch with nowhere to sit.",
    pieces: ["B0B933YMLQ", "B0F6XRMGKS"],
    rooms: [
      { slug: "valentines-movie-night-living-room-44", note: "throw over the seat, two big pillows" },
      { slug: "moody-designer-living-room-corner-26", note: "cream knit over a dark sofa" },
    ],
  },
  {
    id: "visible-cords", chip: "Cords everywhere", name: "TV and router cords on show",
    line: "You can't hide all of them. Make them go in one straight line.",
    steps: [
      "Run them together down one wall in a cord cover and paint it the wall color before you stick it up.",
      "Put the router and the power strip in a box with holes in the sides. Routers need air.",
      "Clip whatever is left to the back of a table leg.",
    ],
    skip: "Running a cord under a rug. It wears through and can start a fire.",
    pieces: ["B07GPFDL1K", "B0CMLQNX3V"],
    rooms: [
      { slug: "clutter-free-small-entryway-28", note: "woven box for the router" },
      { slug: "tiny-apartment-closet-office-cloffice-33", note: "tray under the desk" },
    ],
  },
  {
    id: "wire-closet", chip: "Wire closet shelf", name: "The wire shelf in the closet",
    line: "It's strong and it's free. The mess on it is the ugly part.",
    steps: [
      "Use one kind of thin hanger. This alone changes the photo.",
      "Put everything on the shelf in matching bins, so small things stop falling through the wires.",
      "Hang a fabric shelf from the rod for sweaters.",
    ],
    skip: "Clear bins, unless you fold like a store.",
    pieces: ["B0756D8W87", "B07SYPLVTG"],
    rooms: [{ slug: "january-reset-under-bed-closet-storage-39", note: "matching bins, thin hangers" }],
  },
  {
    id: "white-rental-walls", chip: "Bare rental walls", name: "White walls you can't paint or drill",
    line: "One big thing beats nine small ones.",
    steps: [
      "Hang one large light frame on picture strips, with its center about 57 inches from the floor.",
      "Lean a tall mirror instead of hanging it. Add a strap or rubber feet if you have kids or pets.",
      "Add battery wall lights on each side of the bed. They need no wires.",
    ],
    skip: "Anything heavy over the bed on adhesive.",
    pieces: ["B07ZPB382G", "B0BXNHKBPD"],
    rooms: [
      { slug: "no-drill-boutique-hotel-bedroom-25", note: "battery wall lights" },
      { slug: "moody-designer-living-room-corner-26", note: "tall mirror that leans" },
    ],
  },
];

export const UGLY_FAQ = [
  { q: "Can you put a rug on top of carpet?", a: "Yes. Use a flat, low-pile rug that is clearly different from the carpet in color or pattern, and stand furniture on its edges so it stays in place." },
  { q: "What colors go with orange oak cabinets?", a: "Cream, white, black and deep green. More yellow wood makes the oak look more orange, and gray next to it can look blue." },
  { q: "What can renters do about an ugly ceiling light?", a: "Leave it off and use two or three lamps with the same warm 2700K bulb, or hang a plug-in pendant from a ceiling hook if your lease allows a small hole." },
];
