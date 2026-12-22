// /fixes/move-out/: every renter fix by how it comes off (idea round 2026-12-23).
// Removal steps checked 2026-12-23: Command (3M: stretch straight down, slowly), Frost King (warm the film tape with a
// hair dryer), Floor & Decor (no rubber or latex backing on vinyl). General advice; the package and the lease win.
export type MoveOutRow = { asin: string; short: string; off: string; leaves: string };
export type MoveOutGroup = { id: string; title: string; lead: string; rows: MoveOutRow[] };

export const MOVE_OUT: MoveOutGroup[] = [
  {
    id: "lifts-off", title: "Lifts off, no glue, no holes",
    lead: "Pressure, hooks, clamps and things that just stand there. Five minutes, no tools.",
    rows: [
      { asin: "B0C4DVXGH7", short: "Tension curtain rod", off: "Hold it with both hands and twist it shorter.", leaves: "Sometimes two gray rubber marks. Wipe with dish soap." },
      { asin: "B0845HDBJ2", short: "Curved shower rod", off: "Take the curtain down first, then loosen the rod.", leaves: "A ring of soap scum where the ends sat. Bathroom cleaner takes it off." },
      { asin: "B0B8C1279V", short: "Over-the-door mirror", off: "Two people: one lifts, one opens the door.", leaves: "Possible rub marks on the top edge of the door." },
      { asin: "B0B6J6SF3T", short: "Over-the-toilet rack", off: "Empty it and walk it out. Check for a wall strap first.", leaves: "Nothing, unless you used the strap." },
      { asin: "B09L62NFJ2", short: "Clamp-on cable tray", off: "Unplug everything, then loosen the clamps.", leaves: "Nothing on the wall. It was on your desk." },
      { asin: "B07WZG66D1", short: "Magnetic fridge racks", off: "Tilt them off. Don't slide them.", leaves: "Scratches if you slide them." },
    ],
  },
  {
    id: "peels-off", title: "Peels off, if you go slowly",
    lead: "Every ripped wall has the same cause: someone pulled it toward themselves. Pull along the wall, and warm the glue first unless the row says otherwise.",
    rows: [
      { asin: "B07ZPB382G", short: "Picture strips", off: "Lift the frame off from the bottom. Hold the strip on the wall and stretch its tab straight down, slowly, until it lets go. No heat needed.", leaves: "Nothing when it stretches. Paint when you yank it." },
      { asin: "B07226MHP7", short: "Adhesive picture ledge", off: "Take everything off it, then stretch each tab straight down, slowly. No heat needed.", leaves: "Same as the strips." },
      { asin: "B0FHVXZRBT", short: "Wood stick-on hooks", off: "Warm for about 30 seconds with a hair dryer. Slide dental floss behind the hook and saw down.", leaves: "Glue. Roll it off with your thumb, then a little rubbing alcohol on a cloth." },
      { asin: "B0DC655Q71", short: "Stick-on curtain brackets", off: "Curtains and rod down first. Then warm, floss, peel.", leaves: "Glue, and on weak paint a chip. They held a lot of weight." },
      { asin: "B08DHW3TQV", short: "Stick-on towel ring", off: "Warm, floss, peel.", leaves: "Glue on tile, which wipes off. Go slower on paint." },
      { asin: "B0DBZWJM5V", short: "Stick-on shower shelves", off: "Dry the tile, warm it, then work floss behind the strip.", leaves: "A clean patch on a dirty wall. Clean the whole wall." },
      { asin: "B07GPFDL1K", short: "Wall cord cover", off: "Warm one foot at a time and peel along the wall.", leaves: "A line of glue. If you painted it, a line in the paint too." },
      { asin: "B0GZPBYN3H", short: "Stick-on backsplash", off: "Warm one tile, lift a corner with a plastic scraper, peel low and slow. Then the next one.", leaves: "Glue on tile. On bare drywall it can take the paper with it, so test one tile early." },
      { asin: "B000NHY1P0", short: "Window film", off: "Cut the film out, then warm the tape and peel it.", leaves: "Sticky trim. Warm soapy water and a soft brush." },
      { asin: "B0F5B2KX77", short: "Foam weather strip", off: "Peel it in one long piece while it's warm.", leaves: "Foam crumbs and glue. Plastic scraper, then a damp cloth." },
      { asin: "B0GDXFVFNY", short: "Magnetic wall sconces", off: "Pull the lamp off its magnet, then warm and peel the plate.", leaves: "Glue behind the plate. Same cleanup as the hooks." },
      { asin: "B0CX5DNVJ6", short: "Magnetic light bars", off: "Pull the bar off, then warm and peel the metal plate that stays behind.", leaves: "The plate, which everyone forgets." },
    ],
  },
  {
    id: "put-back", title: "Put the old one back",
    lead: "The upgrade leaves with you, so the original has to be there. Keep it in one box with a label.",
    rows: [
      { asin: "B0H73QYD4P", short: "Showerhead", off: "Unscrew by hand, or with a wrench over a cloth. Wrap new thread tape on the pipe and put the old one back.", leaves: "A drip if you skip the tape. Run it for a minute and look." },
      { asin: "B0DZGWLF8J", short: "Shower curtain", off: "Take it down and rehang the old one, if there was one.", leaves: "Nothing." },
      { asin: "B0CQT7LQLZ", short: "Plug-in pendant", off: "Unplug, unhook, unscrew the ceiling hook.", leaves: "One small hole from the hook." },
    ],
  },
  {
    id: "holes", title: "These make holes",
    lead: "They look like renter fixes and they aren't. Ask first, use as few screws as you can, and plan to fill.",
    rows: [
      { asin: "B0DRCFNJFT", short: "Mail and key organizer", off: "Unscrew, pull the anchors, fill.", leaves: "Usually 2 holes or more." },
      { asin: "B0CJ6F72JT", short: "Fold-flat drying rack", off: "Unscrew, fill, sand.", leaves: "Holes big enough to notice. Wet laundry is heavy." },
      { asin: "B0C9QHK4HS", short: "Corner shelves", off: "Unscrew each shelf, fill.", leaves: "Several small holes in a corner." },
      { asin: "B07H79VSDQ", short: "Pipe clothes rod", off: "Unscrew both ends, pull the anchors, fill.", leaves: "Two groups of holes." },
    ],
  },
];

export const MOVE_IN_PHOTOS = [
  "Every wall, from the opposite corner, lights on",
  "Every mark that is already there, once close and once from far away",
  "Window frames and sills",
  "Inside the oven, the fridge and every cabinet",
  "The showerhead and curtain rod that came with the place",
  "Floors, especially where a rug will go",
  "Then email them to yourself, so there's a date on them",
];
export const KEEP_BOX = [
  "The old showerhead, knobs, shower curtain and blind slats",
  "Their screws, taped to the thing they belong to",
  "The instructions for anything that sticks",
];
export const MOVE_OUT_BAG = [
  "Hair dryer",
  "Dental floss",
  "Plastic scraper or an old gift card",
  "Rubbing alcohol and two cloths",
  "White spackle, small putty knife, fine sandpaper",
  "Screwdriver, wrench, thread tape",
  "Dish soap and a soft brush",
  "Trash bags",
  "Phone charger, for the after photos",
];
export const MOVE_OUT_ORDER = [
  "A week before: peel one hidden thing. If it takes paint, you have a week to fix it.",
  "Put the originals back while your own things are still there.",
  "Peel, then clean, then fill holes. Filler needs to dry before you sand.",
  "Take the after photos from the same corners as the first ones.",
];
export const MOVE_OUT_FAQ = [
  { q: "How do you remove adhesive strips without taking the paint off?", a: "Stretch-release strips come off by pulling the tab straight down along the wall, slowly, and never toward you. For other glue, warm it for about 30 seconds with a hair dryer and saw dental floss behind it." },
  { q: "Does peel-and-stick backsplash damage walls?", a: "It comes off smooth tile and well-cured paint most easily. On bare drywall or weak paint it can pull off paint or paper, so test one tile in a hidden spot before you do the whole wall." },
  { q: "Can a rug pad ruin a vinyl floor?", a: "Yes. Rubber and latex backing can stain vinyl, and the stain usually doesn't come out. Look for a pad sold as safe for vinyl." },
];
