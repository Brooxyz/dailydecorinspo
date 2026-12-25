// Site search: one small engine for rooms, pieces, lists and guides. No library, no server: the browser loads
// /search.json (app/search.json/route.ts) on the first search. Both sides go through terms(), so "couch" in a query and
// "sofa" in a name meet as the same word. Checked with scripts/test_search.mts (a written list of real queries).
import type { Tier } from "@/lib/price";

/** Short keys keep the file small: name, facts, description, image, asin, tier, room slug, number in that room, extra
 *  search words, guide tracking tag, a repeat of a piece already listed (kept so old saved hearts still resolve), our Etsy shop link */
export type SearchItem = { n: string; s?: string; f?: string[]; d?: string; i: string; a?: string; t?: Tier; r?: string; o?: number; w?: string; g?: 1; x?: 1; e?: string };
/** p: the pieces of a gift guide, as places in SearchIndex.items */
export type SearchLink = { h: string; l: string; w: string; p?: number[]; k: "list" | "guide" | "gift" | "fix" | "page" };
export type SearchRoom = { s: string; l: string; w: string };
export type SearchIndex = { items: SearchItem[]; links: SearchLink[]; rooms: SearchRoom[] };

// Phrases that mean one thing are glued before the text is split
const PHRASES: [RegExp, string][] = [
  [/\b(tv|television|media|entertainment) (stand|console|unit|cabinet|table|center)s?\b/g, "tvstand"],
  [/\b(coffee|cocktail) tables?\b/g, "coffeetable"],
  [/\b(side|end|accent|sofa|couch) tables?\b/g, "sidetable"],
  [/\b(dining|dinner|kitchen|breakfast) tables?\b/g, "diningtable"],
  [/\b(dining|dinner|kitchen) chairs?\b/g, "diningchair"],
  [/\b(bar|counter) ?stools?\b/g, "barstool"],
  [/\b(office|desk|computer|task|vanity|swivel desk) chairs?\b/g, "deskchair"],
  [/\b(accent|arm|lounge|reading|barrel|living room) ?chairs?\b/g, "armchair"],
  [/\b(night ?stand|bed ?side table|bed ?side cabinet|night table)s?\b/g, "nightstand"],
  [/\b(book ?(shelf|shelves|case)|shelving unit)s?\b/g, "bookcase"],
  [/\bchests? of drawers\b/g, "dresser"],
  [/\b(shoe|boot) (rack|shel(f|ves)|storage|organizer|bench|tray)s?( bench)?\b/g, "shoe shoerack"],
  [/\bpicture hanging strips?\b/g, "hangingstrip"],
  [/\b(bedside|night) (lamp|light)s?\b/g, "table lamp"],
  [/\b(string|fairy|twinkle) lights?\b/g, "stringlight"],
  [/\b(xmas|christmas|holiday) trees?\b/g, "christmas tree"],
  [/\b(wall (art|decor)|art ?work|canvas art)s?\b/g, "wallart"],
  [/\bthrow (blanket)s?\b/g, "throw"],
  [/\bthrow (pillow|cushion)s?( covers?)?\b/g, "pillow"],
  [/\b(shower) curtains?\b/g, "showercurtain"],
  [/\bbath ?(mat|rug)s?\b/g, "bathmat"],
  [/\b(coat|wall|towel|key) (rack|hook|rail|hanger)s?\b/g, "hook $1"],
  [/\b(laundry (basket|bin|hamper)|hamper)s?\b/g, "hamper"],
  [/\bbar ?carts?\b/g, "barcart"],
  [/\bwalking pads?\b/g, "treadmill"],
  [/\b(dog|cat|pet) beds?\b/g, "petbed $1"],
  [/\bbed frames?\b/g, "bedframe"],
  [/\b(love) ?seats?\b/g, "loveseat"],
  [/\btwin xl\b/g, "twinxl"],
  [/\bnon[- ]?(slip|skid)|anti[- ]?slip\b/g, "nonslip"],
  [/\b(no|without)[- ]?(drill|drilling|holes?)\b/g, "nodrill"],
  [/\bpeel (and|&|n) stick\b/g, "peelstick"],
];
// Everyday US words for the same thing -> one word. Written in the singular.
const SAME: Record<string, string> = {
  couch: "sofa", settee: "sofa", davenport: "sofa", drape: "curtain", drapery: "curtain", carpet: "rug", bureau: "dresser",
  lighting: "lamp", lite: "lamp", chandelier: "pendant", fake: "faux", artificial: "faux", silk: "faux", greenery: "plant",
  comforter: "bedding", duvet: "bedding", quilt: "bedding", bedspread: "bedding", coverlet: "bedding", bedset: "bedding",
  cushion: "pillow", afghan: "throw", pouf: "ottoman", pouffe: "ottoman", footstool: "ottoman", hassock: "ottoman",
  organiser: "organizer", bin: "basket", tote: "basket", xmas: "christmas", noel: "christmas", grey: "gray", offwhite: "ivory", cream: "ivory",
  child: "kid", children: "kid", toddler: "kid", infant: "nursery", baby: "nursery", foyer: "entryway", hallway: "entryway", mudroom: "entryway", hall: "entryway",
  restroom: "bathroom", bath: "bathroom", powder: "bathroom", washroom: "bathroom", cup: "mug", teacup: "mug", picture: "wallart", painting: "wallart", poster: "wallart", print: "wallart", artwork: "wallart",
  affordable: "budget", cheap: "budget", inexpensive: "budget", present: "gift", mum: "mom", mother: "mom", chef: "cook", rental: "renter", apartment: "renter",
  workspace: "office", study: "office", wfh: "office", workout: "gym", exercise: "gym", fitness: "gym", daybed: "bed", timber: "wood", wooden: "wood", golden: "gold", teal: "green", navy: "blue",
  luggage: "suitcase", garment: "clothes", tidy: "organizer", storage: "organizer", drier: "dryer", colour: "color", vintage: "vintage", antique: "vintage", boho: "boho", bohemian: "boho", measure: "size", measurement: "size", dimension: "size", artprint: "wallart",
};
// Not on the site: say so and show the nearest thing we do have
const NEAR: Record<string, string> = {
  mattress: "bed", wallpaper: "wallart", tile: "rug", refrigerator: "kitchen", fridge: "kitchen", microwave: "kitchen", paint: "color", oven: "kitchen", sink: "faucet",
  tv: "tvstand", television: "tvstand", wardrobe: "dresser", armoire: "dresser", closet: "closet", blind: "curtain", shade: "curtain", gate: "nodrill", patio: "plant", outdoor: "plant", clock: "wallart", fireplace: "candle", heater: "throw",
};
const STOP = new Set("something someone somewhere a an the for my our your of in on at to with and or is are i me we it that this some any best good nice new top great ideas idea need want find buy shop show cute pretty amazon online set piece pieces item items decor decoration decorations home house room rooms what which how do does should from under near by around who loves love lover lovers".split(" "));
/** Words that name a thing (after SAME / PHRASES): the thing a query asks for has to match, colors and materials only rank */
const THINGS = new Set(("sofa sectional loveseat chaise recliner armchair chair deskchair diningchair barstool stool bench ottoman table coffeetable sidetable diningtable tvstand desk dresser nightstand bookcase shelf cabinet console bed bedframe headboard crib petbed " +
  "rug runner bathmat curtain showercurtain lamp pendant sconce lantern stringlight candle mirror wallart frame plant tree vase flower eucalyptus pampas wreath garland ornament stocking ribbon bedding sheet throw blanket pillow canopy " +
  "shoerack hangingstrip basket hamper organizer hook rack hanger box jar canister tray riser cart barcart caddy ladder mug kettle frother coaster decanter glass dinnerware plate bowl napkin placemat tablecloth towel faucet soap dispenser mat dumbbell kettlebell treadmill yoga monitor keyboard speaker bulletin projector popcorn diffuser clock cover hanger rod gift pump skirt grippers gripper").split(" "));

// A search for just a color is about pieces, even when a room has it in its name
const COLOR = new Set("blue green pink red burgundy yellow orange purple black white ivory gray beige brown tan gold brass silver sage terracotta".split(" "));
// Size and mood words: they rank pieces, they never decide alone
const WEAK = new Set("small tiny big large little cozy modern simple easy".split(" "));
const BREAK = /\b(?:for|with|in|on|under|near|over|above|behind)\b/i;
const SMALL = /^(ss|us|is|as)$/;
const singular = (w: string) =>
  w.length < 4 || /(ss|us|is)$/.test(w) || SMALL.test(w) ? w : /ies$/.test(w) ? w.slice(0, -3) + "y" : /(shelves)$/.test(w) ? "shelf" : /(ches|shes|xes|sses)$/.test(w) ? w.slice(0, -2) : /s$/.test(w) ? w.slice(0, -1) : w;
// "light" is a color word before a color or wood ("light gray"), a lamp everywhere else
const LIGHT = /\blights?\b(?!\s*(gr[ae]y|blue|green|pink|brown|oak|wood|beige|tan|cream|natural|filtering|blocking|sage|walnut|airy|and airy|& airy|weight|filled))/g;

/** Text -> the shared words */
export function terms(text: string): string[] {
  let t = ` ${text.toLowerCase()} `.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['\u2019"\u201d]/g, "").replace(/(\d)\s*(?:ft|feet|foot|in|inch|inches)\b\.?/g, "$1 ");
  t = t.replace(/(\d+(?:\.\d+)?)\s*(?:x|by|\u00d7)\s*(\d+(?:\.\d+)?)/g, (_, a, b) => ` ${Math.min(+a, +b)}x${Math.max(+a, +b)} `).replace(/[^a-z0-9.& -]+/g, " ").replace(LIGHT, " lamp ");
  for (const [re, to] of PHRASES) t = t.replace(re, ` ${to} `);
  return t.split(/[\s&-]+/).map((w) => w.replace(/^\.+|\.+$/g, "")).filter(Boolean).map(singular).map((w) => SAME[w] ?? w);
}
const known = (q: string) => terms(q).filter((w) => !STOP.has(w));

/** Edit distance with swaps, cut off above 2 */
function away(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let p2: number[] = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
    }
    p2 = p; p = c;
  }
  return p[b.length];
}

type Doc<T> = { it: T; /** what the name says it is: "Desk Lamp with Shelf" is a lamp */ is: string | undefined; name: Set<string>; kind: Set<string>; more: Set<string> };
export type Engine = { items: Doc<SearchItem>[]; links: Doc<SearchLink>[]; rooms: Doc<SearchRoom>[]; all: SearchItem[]; vocab: Map<string, number>; spell: Map<string, string> };

export function build(ix: SearchIndex): Engine {
  const vocab = new Map<string, number>(), spell = new Map<string, string>();
  const doc = <T,>(it: T, name: string, kind: string, more: string): Doc<T> => {
    const d = { it, is: terms(name.split(BREAK)[0].split(/[,(]/)[0]).filter((w) => THINGS.has(w)).pop(), name: new Set(terms(name)), kind: new Set(terms(kind)), more: new Set(terms(more)) };
    for (const s of [d.name, d.kind, d.more]) for (const w of s) vocab.set(w, (vocab.get(w) ?? 0) + 1);
    // the words people see, so a corrected spelling is shown as "boucle", never as an inner word
    for (const w of `${name} ${kind}`.toLowerCase().split(/[^a-z]+/)) if (w.length > 3) spell.set(w, w);
    return d;
  };
  const e = {
    items: ix.items.filter((p) => !p.x).map((p) => doc(p, `${p.n} ${p.s ?? ""}`, p.w ?? "", `${(p.f ?? []).join(" ")} ${p.d ?? ""}`)),
    links: ix.links.map((l) => doc(l, l.l, l.w, "")),
    rooms: ix.rooms.map((r) => doc(r, r.l, "", r.w)),
    all: ix.items, vocab, spell,
  };
  for (const w of [...Object.keys(SAME), ...Object.keys(NEAR)]) spell.set(w, w);
  return e;
}

/** Fixes a typed word that nothing on the site contains; "" when no word is close enough */
function fix(word: string, e: Engine): string {
  if (word.length < 4) return "";
  const limit = word.length >= 8 ? 2 : 1;
  let best = "", d = limit + 0.5, n = 0;
  for (const w of e.spell.keys()) {
    const x = away(word, w) + (w[0] === word[0] ? 0 : 0.4), hits = e.vocab.get(terms(w)[0] ?? "") ?? 0;
    if (x < d || (x === d && hits > n)) { best = w; d = x; n = hits; }
  }
  return best;
}

export type Found = { items: SearchItem[]; links: SearchLink[]; rooms: string[]; shown: string; /** the query names a room, not a thing: rooms come before pieces */ roomsFirst: boolean; /** words we do not carry, with the nearest thing shown instead */ instead: string };

const has = (d: Doc<unknown>, w: string) => (d.name.has(w) ? 4 : d.kind.has(w) ? 3 : d.more.has(w) ? 1 : 0);

export function search(query: string, e: Engine): Found {
  // 1. spelling, on the words as typed
  let changed = false;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const typed = words.map((raw, i) => {
    const w = raw.replace(/[^a-z]/g, "");
    if (w.length < 4 || w !== raw.replace(/[.,!?'"]/g, "")) return raw;
    const t = terms(w)[0] ?? "";
    if (e.vocab.has(t) || STOP.has(w) || STOP.has(t) || SAME[singular(w)] || NEAR[singular(w)] || e.spell.has(w)) return raw;
    if (i === words.length - 1 && [...e.spell.keys()].some((k) => k.startsWith(w))) return raw; // still typing
    const f = fix(w, e);
    if (f) changed = true;
    return f || raw;
  });
  const shown = typed.join(" ");
  // 2. what is asked for: the last thing before "for / with / in ..." ("lamp for a desk" is a lamp)
  let q = known(shown), instead = "";
  q = q.flatMap((w) => {
    if (e.vocab.has(w)) return [w];
    const open = w.length >= 3 && w === q[q.length - 1] ? [...e.vocab.keys()].filter((v) => v.startsWith(w)).slice(0, 12) : [];
    if (open.length) return [`${w}*`];
    if (NEAR[w]) { instead = w; return [NEAR[w]]; }
    return [w];
  });
  const hit = (d: Doc<unknown>, w: string) => {
    if (!w.endsWith("*")) return has(d, w);
    const s = w.slice(0, -1);
    return [...d.name].some((v) => v.startsWith(s)) ? 4 : [...d.kind].some((v) => v.startsWith(s)) ? 3 : 0;
  };
  const front = known(shown.split(BREAK)[0]).filter((w) => q.includes(w));
  const things = (l: string[]) => l.filter((w) => THINGS.has(w) || w.endsWith("*"));
  const head = things(front.length ? front : q).pop() ?? things(q).pop();
  const budget = q.includes("budget"), sized = q.filter((w) => /^\d+(\.\d+)?x\d/.test(w));
  const rest = q.filter((w) => w !== head && w !== "budget" && w !== "gift" && !(WEAK.has(w) && !front.includes(w)));
  const firm = rest.filter((w) => !WEAK.has(w));
  const weight = (w: string) => 1 + 3 / Math.sqrt(1 + (e.vocab.get(w) ?? 0));
  const score = (d: Doc<unknown>) => rest.reduce((n, w) => n + hit(d, w) * weight(w), 0);

  const pick = (least: number) => e.items
    .map((d, i) => {
      const h = head ? hit(d, head) : 0;
      if (head && h < 3) return null;
      const s = score(d);
      if (!head && !s && !budget) return null;
      // without a named thing ("dusty blue bedroom") most of the words have to be there
      if (!head && firm.length && firm.filter((w) => hit(d, w)).length < least) return null;
      if (budget && d.it.t && d.it.t !== "budget") return null;
      if (budget && !head && !rest.length && !d.it.t) return null;
      return { it: d.it, s: s + h * 1.5 + (head && d.is === head ? 5 : 0) + sized.filter((w) => hit(d, w)).length * 12, i };
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.s - a.s || a.i - b.i);
  let items = pick(Math.ceil((firm.length + 1) / 2));
  if (!items.length && !head) items = pick(1); // a long phrase: the closest pieces beat an empty page
  const best = items[0]?.s ?? 0, clear = rest.length ? items.filter((x) => x.s >= best * 0.45) : items;

  const links = e.links
    .map((d, i) => {
      const h = head ? hit(d, head) * 2 : 0, s = h + q.filter((w) => w !== head).reduce((n, w) => n + hit(d, w), 0);
      return { it: d.it, s: s + (d.it.k === "list" && h ? 3 : 0) + (q.includes("size") && d.it.k === "guide" && h ? 6 : 0) + (q.includes("gift") && d.it.k === "gift" ? 6 + q.filter((w) => w !== "gift" && d.kind.has(w)).length * 2 : 0), i, h, for: q.some((w) => w !== "gift" && hit(d, w)) };
    })
    .filter((x) => (head && head !== "gift" ? x.h > 0 : x.s >= 3))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, 4);

  const all = q.filter((w) => w !== "budget" && !/^\d/.test(w)), sure = all.filter((w) => !WEAK.has(w)), ask = sure.length ? sure : all;
  const rooms = e.rooms
    .map((d, i) => ({ s: d.it.s, n: ask.filter((w) => hit(d, w)).length, w: ask.reduce((n, w) => n + hit(d, w) * weight(w), 0), i }))
    .filter((x) => ask.length && x.n === ask.length)
    .sort((a, b) => b.w - a.w || a.i - b.i)
    .map((x) => x.s);

  // "gift for a coffee lover": the pieces of that gift guide come first, then whatever else matched
  // ("gift" alone, or for somebody no guide names: the first guide)
  const guide = q.includes("gift") && (!head || head === "gift") ? links.find((x) => x.it.p && x.for) ?? (clear.length ? undefined : links.find((x) => x.it.p)) : undefined;
  const gifts = (guide?.it.p ?? []).map((n) => e.all[n]);
  return { items: [...gifts, ...clear.map((x) => x.it).filter((p) => !gifts.includes(p))], links: links.map((x) => x.it), rooms, shown: changed ? shown : "", instead, roomsFirst: !head && !gifts.length && rooms.length > 0 && !ask.every((w) => COLOR.has(w)) };
}

/** "24", "room 24", "#24" -> 24 */
export const roomCodeIn = (q: string): number | undefined => {
  const m = q.trim().toLowerCase().match(/^(?:room\s*)?#?0*(\d{1,3})$/)?.[1];
  return m ? Number(m) : undefined;
};
