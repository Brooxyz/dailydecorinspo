// Site search test (0 tokens): node --no-warnings scripts/test_search.mts [-v] ["one query"]
// Needs a build (out/search.json). Each line: what a US shopper types | what the first 3 pieces must be | a page that must
// be offered (part of its address) | "room" when a room must be found. "-" = nothing expected there.
import { readFileSync } from "node:fs";
import { build, search } from "../src/lib/search.ts";
const e = build(JSON.parse(readFileSync(new URL("../out/search.json", import.meta.url), "utf8")));
const CASES = `sofa|couch,sofa,loveseat,sectional|room-planner|
couch|couch,sofa,loveseat,sectional|room-planner|
small couch|couch,sofa,loveseat|-|
sectional|sectional|-|
loveseat|loveseat|-|
gray sofa|gray,grey|-|
lamp|lamp,light,pendant,sconce,lantern|finds/lighting|room
lamps|lamp,light,pendant,sconce,lantern|finds/lighting|
floor lamp|floor lamp|finds/lighting|
bedside lamp|lamp|finds/lighting|
string lights|string|-|
lamp for desk|lamp,light|-|
rug|rug,runner|finds/rugs|room
rugs|rug,runner|finds/rugs|
8x10 rug|8 x 10|-|
6 x 9 rug|6 x 9|-|
rug for small living room|rug,runner|finds/rugs|
washable runner|runner|-|
carpet|rug,runner|finds/rugs|
what size rug do i need|rug,runner|guides/rug-size|
boucel chair|boucle,sherpa,chair|-|
boucle chair|boucle,chair|-|
accent chair|chair|-|
office chair|chair|-|
curtian|curtain|finds/curtains|
curtains|curtain|finds/curtains|room
drapes|curtain|finds/curtains|
nightstand|nightstand|-|
bedside table|nightstand|-|
dresser|dresser|-|
book shelf|bookcase,bookshelf,shelf|-|
tv stand|TV,media|-|
coffee table|coffee table|-|
dining table|table|-|
mirror|mirror|finds/mirrors|room
floor mirror|mirror|-|
matress|bed|-|
comforter|comforter,duvet,bedding,quilt|finds/bedding|room
throw blanket|throw,blanket|finds/bedding|
throw pillows|pillow|-|
shoe rack|shoe,boot|-|
coat hooks|hook,rail,rack|-|
laundry basket|laundry,hamper,basket|-|
storage bins|bin,basket,storage,box,organizer|-|
coffee mug|mug|-|
gift for coffee lover|-|gifts/gifts-for-coffee-lovers|
gifts for mom|-|gifts/mothers-day|
gifts for dad|throw,blanket,candle,mug,lamp,pillow,light|gifts/cozy-gifts|
gift for teacher|-|gifts/cozy-stocking|
gift|-|gifts/|
christmas tree|tree|finds/christmas|room
fake plant|faux,artificial,plant,tree|finds/plants|
olive tree|olive|-|
cheap wall art|art,print,canvas|finds/wall-art|
wallpaper|art,print,canvas|-|
bathroom|-|-|room
small bedroom ideas|-|-|room
dusty blue bedroom|blue|-|
home office|-|-|room
dorm|-|-|room
farmhouse entryway|-|-|room
renter kitchen|-|fixes/|
no drill curtain rod|rod,curtain|-|
walking pad|walking,treadmill|-|
bar cart|cart|-|
dog bed|dog,pet|-|
something to hang coats without drilling|coat,hook|renter|
candel holder|candle|finds/candles|
sage green towels|towel|-|`.split("\n").map((l) => l.split("|"));

const only = process.argv.slice(2).find((a) => a !== "-v"), v = process.argv.includes("-v") || !!only;
let ok = 0, bad = 0, slow = 0;
for (const [q, want = "-", page = "-", room = ""] of only ? [[only]] : CASES) {
  const t = performance.now(), r = search(q, e); slow = Math.max(slow, performance.now() - t);
  const top = r.items.slice(0, 3), words = want.split(",");
  const why = [
    want !== "-" && (!top.length || !top.every((p) => words.some((w) => `${p.n} ${(p.f ?? []).join(" ")} ${p.w}`.toLowerCase().includes(w.toLowerCase())))) && "pieces",
    page !== "-" && !r.links.some((l) => l.h.includes(page)) && "page",
    room === "room" && !r.rooms.length && "room",
  ].filter(Boolean);
  if (why.length) bad++; else ok++;
  if (v || why.length) console.log(why.length ? "MISS" : "ok  ", q, why.join("+"), "|", r.items.length, top.map((p) => p.n.slice(0, 44)).join(" ; "), "|", r.links.map((l) => l.l).join(", "), "|", r.rooms.length, r.shown && `-> ${r.shown}`, r.instead && `no ${r.instead}`);
}
if (!only) console.log(`${ok} of ${ok + bad} queries as expected; slowest ${slow.toFixed(1)} ms`);
process.exitCode = bad ? 1 : 0;
