// Room planner engine: puts furniture into a room by rules, checks a plan and explains what is tight.
// Pure functions, no React and no network, so scripts/test_planner.ts can run it over thousands of rooms.
// Units: inches. Origin: top-left corner of the plan. x goes right, y goes down.
// rot: which way a piece faces. 0 = back to the top wall, 90 = back to the right wall,
//      180 = back to the bottom wall, 270 = back to the left wall.

export type Side = "n" | "e" | "s" | "w";
/** degrees, 0 to 359; the solver uses right angles, people may turn a piece to any angle */
export type Rot = number;
export type RoomType = "living" | "bedroom" | "dining" | "office" | "studio";
export type FixedKind = "door" | "opening" | "window" | "counter" | "island" | "fireplace" | "radiator" | "column" | "closet" | "stairs";
export type ItemKind =
  | "sofa" | "sectional" | "tv" | "coffee" | "chair" | "side" | "lamp" | "rug" | "bed" | "nightstand"
  | "dresser" | "dining" | "desk" | "bookcase" | "plant" | "stools" | "seat" | "ottoman" | "console" | "bench"
  | "recliner" | "chaise" | "cabinet" | "cart" | "mirror" | "piano" | "petbed" | "deskchair" | "other";

type Pt = [number, number];
/** p: the exact outline when the piece is round or stands at an angle; x, y, w, h is then the box around it */
export type Rect = { x: number; y: number; w: number; h: number; p?: Pt[] };
/** Something that stays where it is. Wall things use side + pos (start along the wall) + len. */
export type Fixed = { id: string; kind: FixedKind; side: Side; pos: number; len: number; depth: number; x: number; y: number; flip?: boolean; out?: boolean };
export type Look = "oval" | "half" | "corner" | "l" | ItemKind;
export type Item = {
  id: string; kind: ItemKind; x: number; y: number; w: number; d: number; rot: Rot;
  round?: boolean; flip?: boolean;
  /** how "Something else" looks: a plain shape or the drawing of another piece */
  as?: Look;
  /** pinned: stays put when the layout changes; sized: the visitor chose the size; of: the table or desk a chair belongs to */
  pinned?: boolean; sized?: boolean; turned?: boolean; of?: string;
  /** the size came from a real piece in the set on screen, not from the visitor */
  auto?: boolean;
  /** chairs the visitor asked for at this table; empty = as many as its size takes */
  seats?: number;
};
export type Corner = "nw" | "ne" | "se" | "sw";
/** what is missing from the plain rectangle: one corner (L-shape), or with `both` also the next corner clockwise (T-shape);
 *  `slant` cuts it off at an angle, which gives an angled corner or a bay */
export type Cut = { corner: Corner; w: number; h: number; slant?: boolean; both?: boolean };
export type Room = { w: number; h: number; notch: Cut | null; fixed: Fixed[] };
/** size: an id from SIZES; w + d: the exact size of a piece someone already owns */
export type Want = { kind: ItemKind; size?: string; w?: number; d?: number; round?: boolean; seats?: number; as?: Look; flip?: boolean };
export type Plan = { items: Item[]; left: ItemKind[]; score: number };
export type Note = { level: "bad" | "tight"; text: string; ids: string[] };

/** smallest and largest size of a piece; "Something else" follows the piece it looks like */
export const limitsOf = (i: Pick<Item, "kind" | "as">): [number, number, number, number] => LIMITS[i.as && Object.hasOwn(LIMITS, i.as) ? (i.as as ItemKind) : i.kind];
/** the two arms of an L: how deep the long part is, how wide the short one */
export const armsOf = (w: number, d: number): [number, number] => [Math.min(36, d * 0.6), Math.min(30, w * 0.5)];
/** only: never picked by the layout itself, a size or shape people choose */
export type Size = { id: string; label: string; w: number; d: number; round?: boolean; only?: boolean };
export const SIZES: Partial<Record<ItemKind, Size[]>> = {
  sofa: [
    { id: "84", label: "3 seats", w: 84, d: 36 },
    { id: "72", label: "Small", w: 72, d: 33 },
    { id: "60", label: "Loveseat", w: 60, d: 32 },
    { id: "96", label: "4 seats", w: 96, d: 38, only: true },
  ],
  sectional: [
    { id: "109", label: "Large L", w: 109, d: 62 },
    { id: "84", label: "Small L", w: 84, d: 58 },
  ],
  tv: [
    { id: "70", label: "Long", w: 70, d: 16 },
    { id: "58", label: "Medium", w: 58, d: 16 },
    { id: "42", label: "Short", w: 42, d: 16 },
    { id: "84", label: "Extra long", w: 84, d: 16, only: true },
  ],
  coffee: [
    { id: "r28", label: "Round", w: 28, d: 28, round: true },
    { id: "44", label: "Rectangle", w: 44, d: 22 },
    { id: "r24", label: "Small round", w: 24, d: 24, round: true },
    { id: "s34", label: "Square", w: 34, d: 34, only: true },
    { id: "52", label: "Large rectangle", w: 52, d: 28, only: true },
    { id: "r36", label: "Large round", w: 36, d: 36, round: true, only: true },
  ],
  bed: [
    { id: "queen", label: "Queen", w: 64, d: 84 },
    { id: "king", label: "King", w: 80, d: 84, only: true },
    { id: "full", label: "Full", w: 58, d: 80 },
    { id: "twin", label: "Twin", w: 42, d: 80 },
  ],
  dining: [
    { id: "60", label: "Seats 6", w: 60, d: 36 },
    { id: "r42", label: "Round, seats 4", w: 42, d: 42, round: true },
    { id: "r32", label: "Round, seats 2", w: 32, d: 32, round: true },
    { id: "s36", label: "Square, seats 4", w: 36, d: 36, only: true },
    { id: "84", label: "Seats 8", w: 84, d: 38, only: true },
  ],
  desk: [
    { id: "47", label: "Medium", w: 47, d: 22 },
    { id: "55", label: "Wide", w: 55, d: 24 },
    { id: "40", label: "Small", w: 40, d: 20 },
  ],
  dresser: [
    { id: "55", label: "Wide", w: 55, d: 16 },
    { id: "32", label: "Tall", w: 32, d: 16 },
  ],
  rug: [
    { id: "9x12", label: "9 x 12 ft", w: 144, d: 108 },
    { id: "8x10", label: "8 x 10 ft", w: 120, d: 96 },
    { id: "6x9", label: "6 x 9 ft", w: 108, d: 72 },
    { id: "5x7", label: "5 x 7 ft", w: 84, d: 60 },
    { id: "4x6", label: "4 x 6 ft", w: 72, d: 48, only: true },
    { id: "r8", label: "8 ft round", w: 96, d: 96, round: true, only: true },
    { id: "r6", label: "6 ft round", w: 72, d: 72, round: true, only: true },
    { id: "run", label: "Runner", w: 96, d: 30, only: true },
  ],
  chair: [
    { id: "30", label: "Medium", w: 30, d: 30 },
    { id: "26", label: "Small", w: 26, d: 26, only: true },
    { id: "36", label: "Large", w: 36, d: 34, only: true },
  ],
  side: [
    { id: "r16", label: "Round", w: 16, d: 16, round: true },
    { id: "s18", label: "Square", w: 18, d: 18, only: true },
    { id: "c", label: "Slim", w: 16, d: 11, only: true },
  ],
  ottoman: [
    { id: "r20", label: "Round", w: 20, d: 20, round: true },
    { id: "s24", label: "Square", w: 24, d: 24, only: true },
    { id: "40", label: "Rectangle", w: 40, d: 22, only: true },
    { id: "r32", label: "Large round", w: 32, d: 32, round: true, only: true },
  ],
  bookcase: [
    { id: "30", label: "Medium", w: 30, d: 12 },
    { id: "20", label: "Narrow", w: 20, d: 12, only: true },
    { id: "48", label: "Wide", w: 48, d: 12, only: true },
    { id: "72", label: "Wall unit", w: 72, d: 15, only: true },
  ],
  cabinet: [
    { id: "55", label: "Long", w: 55, d: 16 },
    { id: "40", label: "Medium", w: 40, d: 16 },
    { id: "30", label: "Short", w: 30, d: 15 },
  ],
  petbed: [
    { id: "36", label: "Medium dog", w: 36, d: 27 },
    { id: "24", label: "Cat or small dog", w: 24, d: 18, only: true },
    { id: "44", label: "Large dog", w: 44, d: 32, only: true },
  ],
};
const ONE: Partial<Record<ItemKind, { w: number; d: number; round?: boolean }>> = {
  lamp: { w: 15, d: 15, round: true },
  nightstand: { w: 18, d: 16 }, plant: { w: 16, d: 16, round: true }, stools: { w: 40, d: 16 },
  seat: { w: 18, d: 18 }, deskchair: { w: 25, d: 25 }, console: { w: 48, d: 14 }, bench: { w: 44, d: 16 },
  recliner: { w: 35, d: 37 }, chaise: { w: 56, d: 60 }, cart: { w: 34, d: 16 }, mirror: { w: 28, d: 10 }, piano: { w: 58, d: 25 }, other: { w: 30, d: 20 },
};
export const NAMES: Record<ItemKind, string> = {
  sofa: "Couch", sectional: "L-shaped couch", tv: "TV stand", coffee: "Coffee table", chair: "Armchair", side: "Side table",
  lamp: "Floor lamp", rug: "Rug", bed: "Bed", nightstand: "Nightstand", dresser: "Dresser", dining: "Dining table",
  desk: "Desk", bookcase: "Bookcase", plant: "Plant", stools: "Counter stools",
  seat: "Dining chair", ottoman: "Ottoman", console: "Console table", bench: "Bench",
  recliner: "Recliner", chaise: "Chaise lounge", cabinet: "Sideboard", cart: "Bar cart", mirror: "Floor mirror", piano: "Piano", petbed: "Pet bed", deskchair: "Desk chair", other: "Something else",
};
/** the name inside a sentence */
export const lower = (k: ItemKind) => (k === "tv" ? "TV stand" : k === "sectional" ? "L-shaped couch" : k === "other" ? "extra piece" : NAMES[k].toLowerCase());
/** how far a piece can be stretched: [min width, max width, min depth, max depth] */
export const LIMITS: Record<ItemKind, [number, number, number, number]> = {
  sofa: [48, 120, 28, 46], sectional: [70, 150, 50, 110], tv: [30, 100, 10, 24], coffee: [16, 60, 16, 48], chair: [22, 46, 22, 46],
  side: [10, 30, 10, 30], lamp: [8, 24, 8, 24], rug: [24, 180, 24, 180], bed: [36, 84, 72, 92], nightstand: [10, 34, 10, 24],
  dresser: [24, 80, 12, 24], dining: [24, 108, 24, 54], desk: [28, 84, 16, 36], bookcase: [14, 96, 8, 20], plant: [6, 36, 6, 36],
  stools: [18, 100, 14, 20], seat: [14, 26, 14, 26], ottoman: [12, 48, 12, 40], console: [20, 84, 8, 20], bench: [24, 72, 12, 24],
  recliner: [26, 48, 28, 46], chaise: [22, 62, 44, 78], cabinet: [22, 90, 11, 24], cart: [14, 44, 10, 24], mirror: [14, 48, 3, 20], piano: [40, 66, 14, 72], petbed: [14, 60, 12, 48], deskchair: [16, 34, 16, 34], other: [6, 144, 6, 144],
};
export const FIXED_NAMES: Record<FixedKind, string> = {
  door: "Door", opening: "Wide opening", window: "Window", counter: "Kitchen counter", island: "Kitchen island",
  fireplace: "Fireplace", radiator: "Radiator", column: "Column", closet: "Closet door", stairs: "Stairs",
};
export const FIXED_SIZE: Record<FixedKind, { len: number; depth: number; min: number; max: number }> = {
  door: { len: 32, depth: 0, min: 24, max: 40 }, opening: { len: 60, depth: 0, min: 30, max: 144 },
  window: { len: 48, depth: 0, min: 18, max: 144 }, counter: { len: 96, depth: 25, min: 24, max: 240 },
  island: { len: 60, depth: 30, min: 36, max: 120 }, fireplace: { len: 54, depth: 14, min: 30, max: 84 },
  radiator: { len: 40, depth: 8, min: 16, max: 84 }, column: { len: 18, depth: 18, min: 6, max: 96 },
  closet: { len: 60, depth: 0, min: 24, max: 120 }, stairs: { len: 96, depth: 38, min: 36, max: 180 },
};
/** Fixed things that stand on the floor anywhere, not on a wall */
export const FREE: FixedKind[] = ["island", "column", "stairs"];

type RoomInfo = {
  label: string; tab: string;
  /** what the first plan holds */
  wants: ItemKind[];
  /** what else is on the "Add furniture" list */
  extra: ItemKind[];
  /** other mixes for "Surprise me" in a room the visitor has not changed yet */
  mixes: ItemKind[][];
  /** usual sizes, small to large, in inches */
  sizes: [number, number][];
  /** the room it starts with: size, then what is in the walls (kind, side, where along the wall, length) */
  start: { w: number; h: number; fixed: [FixedKind, Side, number, number?][] };
};
const LIVING: ItemKind[] = ["sofa", "tv", "coffee", "rug", "chair", "side", "lamp"], SLEEP: ItemKind[] = ["bed", "nightstand", "nightstand", "rug", "dresser"], STUDIO: ItemKind[] = ["bed", "nightstand", "sofa", "coffee", "tv", "rug"];
export const ROOM_TYPES: Record<RoomType, RoomInfo> = {
  living: {
    label: "Living room", tab: "Living", wants: LIVING,
    extra: ["sectional", "ottoman", "bookcase", "cabinet", "plant", "recliner", "dining", "seat", "console", "bench", "desk", "deskchair", "chaise", "cart", "mirror", "petbed", "piano", "stools", "other"],
    mixes: [
      [...LIVING, "plant"], ["sofa", "tv", "coffee", "rug", "chair", "chair", "side", "lamp"],
      ["sectional", "tv", "coffee", "rug", "side", "lamp", "plant"], ["sofa", "tv", "coffee", "rug", "chair", "lamp", "bookcase"],
      ["sofa", "tv", "coffee", "rug", "ottoman", "side", "lamp", "plant"], ["sofa", "tv", "coffee", "rug", "chair", "side", "plant", "cabinet"],
    ],
    sizes: [[120, 144], [144, 192], [192, 240]],
    start: { w: 144, h: 168, fixed: [["door", "s", 104], ["window", "n", 42, 60]] },
  },
  bedroom: {
    label: "Bedroom", tab: "Bedroom", wants: [...SLEEP, "lamp"],
    extra: ["bench", "chair", "mirror", "plant", "desk", "deskchair", "tv", "bookcase", "chaise", "ottoman", "side", "cabinet", "console", "recliner", "petbed", "other"],
    mixes: [[...SLEEP, "bench"], [...SLEEP, "mirror", "plant"], [...SLEEP, "chair", "lamp"], [...SLEEP, "desk"], [...SLEEP, "bench", "plant", "mirror"], [...SLEEP, "bookcase", "lamp"]],
    sizes: [[120, 120], [144, 156], [168, 192]],
    start: { w: 144, h: 156, fixed: [["door", "s", 106], ["window", "w", 48, 60], ["closet", "s", 12, 60]] },
  },
  dining: {
    label: "Dining room", tab: "Dining", wants: ["dining", "rug", "cabinet", "plant"],
    extra: ["seat", "cart", "mirror", "bookcase", "lamp", "console", "bench", "chair", "side", "desk", "deskchair", "piano", "petbed", "stools", "other"],
    mixes: [["dining", "rug", "cabinet", "cart", "plant"], ["dining", "rug", "cabinet", "mirror", "plant"], ["dining", "rug", "bookcase", "lamp", "plant"], ["dining", "rug", "console", "mirror", "plant"], ["dining", "rug", "cabinet", "lamp"]],
    sizes: [[120, 144], [144, 168], [168, 216]],
    start: { w: 144, h: 168, fixed: [["opening", "s", 42], ["window", "n", 42, 60]] },
  },
  office: {
    label: "Home office", tab: "Office", wants: ["desk", "bookcase", "rug", "chair", "lamp"],
    extra: ["deskchair", "plant", "side", "cabinet", "sofa", "coffee", "ottoman", "console", "dresser", "recliner", "chaise", "mirror", "bed", "nightstand", "petbed", "piano", "other"],
    mixes: [["desk", "bookcase", "rug", "chair", "plant"], ["desk", "bookcase", "bookcase", "rug", "lamp", "plant"], ["desk", "cabinet", "rug", "chair", "lamp"], ["desk", "bookcase", "rug", "chair", "side", "plant"], ["desk", "cabinet", "bookcase", "rug", "plant"]],
    sizes: [[96, 120], [120, 144], [144, 168]],
    start: { w: 120, h: 144, fixed: [["door", "s", 82], ["window", "n", 36, 48]] },
  },
  studio: {
    label: "Studio", tab: "Studio", wants: [...STUDIO, "dining", "lamp"],
    extra: ["dresser", "desk", "deskchair", "chair", "side", "bookcase", "plant", "seat", "cabinet", "console", "ottoman", "bench", "mirror", "cart", "sectional", "recliner", "chaise", "petbed", "stools", "other"],
    mixes: [[...STUDIO, "desk", "lamp"], [...STUDIO, "dining", "dresser", "plant"], [...STUDIO, "dining", "bookcase", "lamp"], [...STUDIO, "chair", "dresser", "lamp"], [...STUDIO, "desk", "bookcase", "plant"]],
    sizes: [[168, 216], [192, 264], [216, 336]],
    start: { w: 192, h: 264, fixed: [["door", "s", 20], ["counter", "s", 72, 114], ["window", "n", 24, 60], ["window", "n", 110, 60]] },
  },
};

// ---------- geometry ----------
const right = (r: Rot) => r % 90 === 0;
const C = [1, 0, -1, 0], S = [0, 1, 0, -1];
const cos = (r: Rot) => (right(r) ? C[(((r / 90) % 4) + 4) % 4] : Math.cos((r * Math.PI) / 180));
const sin = (r: Rot) => (right(r) ? S[(((r / 90) % 4) + 4) % 4] : Math.sin((r * Math.PI) / 180));
const dir = (r: Rot): Pt => [-sin(r), cos(r)]; // facing
const across = (r: Rot): Pt => [cos(r), sin(r)];
export const SIDE_ROT: Record<Side, Rot> = { n: 0, e: 90, s: 180, w: 270 };
export const turn = (r: Rot, by: number): Rot => (((r + by) % 360) + 360) % 360;
const opp = (r: Rot) => turn(r, 180);

export function box(i: { x: number; y: number; w: number; d: number; rot: Rot }): Rect {
  const c = Math.abs(cos(i.rot)), n = Math.abs(sin(i.rot)), w = i.w * c + i.d * n, h = i.w * n + i.d * c;
  return { x: i.x - w / 2, y: i.y - h / 2, w, h };
}
const SEAT = 36; // depth of the straight part of a sectional
const CHAISE = 30;
/** a rect given in the piece's own frame: a = along its width, f = from its back to its front */
function local(i: Item, a0: number, a1: number, f0: number, f1: number): Rect {
  const [ax, ay] = across(i.rot), [fx, fy] = dir(i.rot);
  const p = (a: number, f: number): Pt => [i.x + ax * a + fx * (f - i.d / 2), i.y + ay * a + fy * (f - i.d / 2)];
  return around([p(a0, f0), p(a1, f0), p(a1, f1), p(a0, f1)], !right(i.rot));
}
function around(p: Pt[], exact: boolean): Rect {
  const x = Math.min(...p.map((q) => q[0])), y = Math.min(...p.map((q) => q[1]));
  return { x, y, w: Math.max(...p.map((q) => q[0])) - x, h: Math.max(...p.map((q) => q[1])) - y, ...(exact ? { p } : {}) };
}
/** true when the piece is a table or lamp in the line between couch and TV */
function inView(items: Item[], r: Rect) {
  const c = items.find((i) => i.kind === "sofa" || i.kind === "sectional"), t = items.find((i) => i.kind === "tv");
  if (!c || !t) return false;
  const x0 = Math.min(c.x, t.x), y0 = Math.min(c.y, t.y);
  return hit(r, { x: x0 - 14, y: y0 - 14, w: Math.abs(c.x - t.x) + 28, h: Math.abs(c.y - t.y) + 28 });
}
export function solids(i: Item): Rect[] {
  if (i.kind === "rug") return [];
  if (i.round && i.w >= 24) {
    const c = i.w / 2, k = c * 0.414; // eight sides are round enough
    return [{ ...box({ ...i, rot: 0 }), p: ([[-k, -c], [k, -c], [c, -k], [c, k], [k, c], [-k, c], [-c, k], [-c, -k]] as Pt[]).map(([a, b]) => [i.x + a, i.y + b]) }];
  }
  if (i.kind === "other" && (i.as === "oval" || i.as === "half" || i.as === "corner")) {
    const w = i.w / 2, d = i.d / 2, a = (i.rot * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
    const arc = (from: number, to: number, cy: number, ry: number) => Array.from({ length: 9 }, (_, k): Pt => { const t = ((from + ((to - from) * k) / 8) * Math.PI) / 180; return [Math.cos(t) * w, cy + Math.sin(t) * ry]; });
    const pts: Pt[] = i.as === "corner" ? [[-w, -d], [w, -d], [-w, d]] : i.as === "half" ? arc(0, 180, -d, i.d) : arc(0, 315, 0, d);
    return [around(pts.map(([x, y]): Pt => [i.x + x * c - y * n, i.y + x * n + y * c]), true)];
  }
  if (i.kind === "other" && (i.as === "l" || i.as === "sectional")) {
    const [s, c] = armsOf(i.w, i.d), h = i.w / 2;
    return [local(i, -h, h, 0, s), i.flip ? local(i, -h, -h + c, s, i.d) : local(i, h - c, h, s, i.d)];
  }
  if (i.kind !== "sectional") return right(i.rot) ? [box(i)] : [local(i, -i.w / 2, i.w / 2, 0, i.d)];
  const h = i.w / 2;
  return [local(i, -h, h, 0, SEAT), i.flip ? local(i, -h, -h + CHAISE, SEAT, i.d) : local(i, h - CHAISE, h, SEAT, i.d)];
}
const corners = (r: Rect): Pt[] => r.p ?? [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
/** two convex outlines are apart when a line fits between them */
function apart(a: Pt[], b: Pt[], pad: number) {
  for (const poly of [a, b]) for (let n = 0; n < poly.length; n++) {
    const p = poly[n], q = poly[(n + 1) % poly.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = (q[1] - p[1]) / len, ny = (p[0] - q[0]) / len;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const v of a) { const t = v[0] * nx + v[1] * ny; a0 = Math.min(a0, t); a1 = Math.max(a1, t); }
    for (const v of b) { const t = v[0] * nx + v[1] * ny; b0 = Math.min(b0, t); b1 = Math.max(b1, t); }
    if (a1 + pad <= b0 + 0.3 || b1 + pad <= a0 + 0.3) return true;
  }
  return false;
}
export const hit = (a: Rect, b: Rect, pad = 0) =>
  a.x < b.x + b.w + pad - 0.01 && b.x < a.x + a.w + pad - 0.01 && a.y < b.y + b.h + pad - 0.01 && b.y < a.y + a.h + pad - 0.01
  && (!(a.p || b.p) || !apart(corners(a), corners(b), pad));
/** how far a point is from an outline, 0 inside it */
function away(x: number, y: number, p: Pt[]) {
  let inn = false, best = Infinity;
  for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
    const [ax, ay] = p[m], [bx, by] = p[n], dx = bx - ax, dy = by - ay;
    if (ay > y !== by > y && x < (dx * (y - ay)) / dy + ax) inn = !inn;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return inn ? 0 : best;
}
const grow = (r: Rect, n: number): Rect => ({ x: r.x - n, y: r.y - n, w: r.w + 2 * n, h: r.h + 2 * n });

const NEXT: Record<Corner, Corner> = { nw: "ne", ne: "se", se: "sw", sw: "nw" };
/** the parts of the rectangle that are not in the room */
export function cuts(room: Room): { corner: Corner; r: Rect }[] {
  const n = room.notch;
  if (!n) return [];
  return (n.both ? [n.corner, NEXT[n.corner]] : [n.corner]).map((corner) => {
    const west = corner.endsWith("w"), north = corner.startsWith("n");
    const r: Rect = { x: west ? 0 : room.w - n.w, y: north ? 0 : room.h - n.h, w: n.w, h: n.h };
    const cx = west ? 0 : room.w, cy = north ? 0 : room.h;
    if (n.slant) r.p = [[cx, cy], [west ? n.w : room.w - n.w, cy], [cx, north ? n.h : room.h - n.h]];
    return { corner, r };
  });
}
/** the same shape with the missing part one corner further */
export const turnCut = (n: Cut): Cut => ({ ...n, corner: NEXT[n.corner], w: n.h, h: n.w });
type Seg = { a: number; b: number; at: number };
/** the straight pieces of wall that look the same way; `at` is where that wall stands. An L-shaped room has two north walls. */
export function segs(room: Room, s: Side): Seg[] {
  const flat = s === "n" || s === "s", L = flat ? room.w : room.h, far = s === "s" ? room.h : s === "e" ? room.w : 0;
  let a = 0, b = L;
  const inner: Seg[] = [];
  for (const { corner, r } of cuts(room)) {
    if (!corner.includes(s)) continue;
    const start = flat ? corner.endsWith("w") : corner.startsWith("n"), len = flat ? r.w : r.h, deep = flat ? r.h : r.w;
    if (start) a = len; else b = L - len;
    if (!r.p) inner.push({ a: start ? 0 : L - len, b: start ? len : L, at: far ? far - deep : deep });
  }
  return [{ a, b, at: far }, ...inner];
}
/** the piece of wall closest to a spot; walls shorter than `min` do not count */
export function segAt(room: Room, s: Side, mid: number, min = 0): Seg {
  const l = segs(room, s), ok = l.filter((g) => g.b - g.a >= min);
  const off = (g: Seg) => Math.max(0, g.a - mid, mid - g.b);
  return (ok.length ? ok : l).reduce((m, g) => (off(g) < off(m) ? g : m));
}
export const wallAt = (room: Room, f: Pick<Fixed, "side" | "pos" | "len">) => segAt(room, f.side, f.pos + f.len / 2).at;
/** strip of floor along a wall */
function strip(room: Room, s: Side, pos: number, len: number, depth: number): Rect {
  const { at } = segAt(room, s, pos + len / 2);
  return s === "n" ? { x: pos, y: at, w: len, h: depth } : s === "s" ? { x: pos, y: at - depth, w: len, h: depth }
    : s === "w" ? { x: at, y: pos, w: depth, h: len } : { x: at - depth, y: pos, w: depth, h: len };
}
export function fixedRect(room: Room, f: Fixed): Rect {
  return FREE.includes(f.kind) ? { x: f.x, y: f.y, w: f.flip ? f.depth : f.len, h: f.flip ? f.len : f.depth } : strip(room, f.side, f.pos, f.len, f.depth);
}
/** a counter or radiator may stand under a window; everything else needs its own piece of wall */
const share = (a: FixedKind, b: FixedKind) => (a === "window" && (b === "counter" || b === "radiator")) || (b === "window" && (a === "counter" || a === "radiator"));
const clash = (a: Fixed, b: Fixed) => a.id !== b.id && !FREE.includes(a.kind) && !FREE.includes(b.kind) && a.side === b.side && !share(a.kind, b.kind) && a.pos < b.pos + b.len + 1.99 && b.pos < a.pos + a.len + 1.99;
/** the closest place on its wall where a fixed thing covers nothing else; null when that wall is full */
export function settle(room: Room, f0: Fixed, others: Fixed[] = room.fixed): Fixed | null {
  const f = clampFixed(room, f0);
  if (FREE.includes(f.kind)) return f;
  const same = others.filter((o) => o.id !== f.id), walls = segs(room, f.side);
  const spots = [f.pos, ...walls.flatMap(({ a, b }) => [a, b - f.len]), ...same.filter((o) => o.side === f.side).flatMap((o) => [o.pos - f.len - 2, o.pos + o.len + 2])];
  return spots.filter((p) => walls.some(({ a, b }) => p >= a - 0.01 && p + f.len <= b + 0.01)).map((pos) => ({ ...f, pos })).filter((q) => !same.some((o) => clash(q, o)))
    .sort((p, q) => Math.abs(p.pos - f.pos) - Math.abs(q.pos - f.pos))[0] ?? null;
}
/** a room that makes sense: the cut-out never eats the room, and every door and window has its own piece of wall */
export function tidy(room: Room): Room {
  const n = room.notch;
  const flat = n?.corner === "nw" || n?.corner === "se"; // both corners of the top or bottom wall
  const r = { ...room, notch: n ? { ...n, w: Math.max(6, Math.min(n.w, (room.w - 48) / (n.both && flat ? 2 : 1))), h: Math.max(6, Math.min(n.h, (room.h - 48) / (n.both && !flat ? 2 : 1))) } : null };
  const done: Fixed[] = [];
  for (const f of r.fixed) {
    let got = settle(r, f, done);
    for (const len of [f.len, Math.max(FIXED_SIZE[f.kind].min, f.len * 0.6)]) for (const side of ["n", "e", "s", "w"] as Side[]) got ??= settle(r, { ...f, side, len }, done);
    if (got) done.push(got);
  }
  return { ...r, fixed: done };
}
/** keeps a fixed thing on its wall / in the room after the room changed */
export function clampFixed(room: Room, f: Fixed): Fixed {
  if (FREE.includes(f.kind)) {
    const r = fixedRect(room, f), gone = cuts(room), X = Math.max(0, room.w - r.w), Y = Math.max(0, room.h - r.h);
    const at = { ...f, x: Math.max(0, Math.min(X, f.x)), y: Math.max(0, Math.min(Y, f.y)) };
    const ok = (x: number, y: number) => !gone.some((c) => hit({ x, y, w: r.w, h: r.h }, c.r));
    if (ok(at.x, at.y)) return at;
    // it would stand in the missing corner: the closest spot on the real floor
    let best = Infinity, to = at;
    for (let y = 0; y <= Y; y += 2) for (let x = 0; x <= X; x += 2) {
      const far = Math.hypot(x - at.x, y - at.y);
      if (far < best && ok(x, y)) { best = far; to = { ...at, x, y }; }
    }
    return to;
  }
  const { a, b } = segAt(room, f.side, f.pos + f.len / 2, Math.min(f.len, FIXED_SIZE[f.kind].min));
  const len = Math.min(f.len, b - a);
  return { ...f, len, pos: Math.max(a, Math.min(b - len, f.pos)) };
}

type Zone = { r: Rect; why: string; id: string; soft?: boolean };
type Scene = { room: Room; blocks: Rect[]; keep: Zone[]; tall: Rect[]; walls: { rot: Rot; at: number; a: number; b: number }[]; doors: [number, number][] };

/** everything about the empty room that placement needs */
function scene(room: Room): Scene {
  const blocks: Rect[] = [], keep: Zone[] = [], tall: Rect[] = [];
  const doors: [number, number][] = [];
  for (const { r } of cuts(room)) blocks.push(r);
  for (const f of room.fixed) {
    const r = fixedRect(room, f);
    if (f.kind === "door") {
      keep.push({ r: strip(room, f.side, f.pos, f.len, f.out ? 22 : f.len), why: "the door", id: f.id });
    } else if (f.kind === "opening") {
      keep.push({ r: strip(room, f.side, f.pos, f.len, 30), why: "the opening", id: f.id });
    } else if (f.kind === "closet") {
      keep.push({ r: strip(room, f.side, f.pos, f.len, 26), why: "the closet door", id: f.id });
    } else if (f.kind === "window") {
      tall.push(strip(room, f.side, f.pos, f.len, 14));
    } else {
      blocks.push(r);
      if (f.kind === "counter") keep.push({ r: strip(room, f.side, f.pos, f.len, f.depth + 36), why: "the kitchen counter", id: f.id });
      if (f.kind === "fireplace") keep.push({ r: strip(room, f.side, f.pos, f.len, f.depth + 30), why: "the fireplace", id: f.id });
      if (f.kind === "island") keep.push({ r: grow(r, 30), why: "the island", id: f.id, soft: true });
      if (f.kind === "radiator") keep.push({ r: strip(room, f.side, f.pos, f.len, f.depth + 6), why: "the radiator", id: f.id });
    }
    if (f.kind === "door" || f.kind === "opening") {
      const m = strip(room, f.side, f.pos + f.len / 2 - 1, 2, 24);
      const c: [number, number] = f.side === "n" ? [m.x + 1, m.y + 14] : f.side === "s" ? [m.x + 1, m.y + 10] : f.side === "w" ? [m.x + 14, m.y + 1] : [m.x + 10, m.y + 1];
      doors.push(c);
    }
  }
  const walls: Scene["walls"] = [];
  for (const q of ["n", "e", "s", "w"] as Side[]) for (const g of segs(room, q)) walls.push({ rot: SIDE_ROT[q], ...g });
  return { room, blocks, keep, tall, walls, doors };
}

const inside = (room: Room, r: Rect) => r.x >= -0.01 && r.y >= -0.01 && r.x + r.w <= room.w + 0.01 && r.y + r.h <= room.h + 0.01;

function fits(s: Scene, it: Item, others: Item[], gap = 0): boolean {
  const rs = solids(it);
  for (const r of rs) {
    if (!inside(s.room, r)) return false;
    if (s.blocks.some((b) => hit(r, b))) return false;
    if (s.keep.some((k) => !(it.kind === "stools" && k.why === "the island") && hit(r, k.r))) return false;
    if ((it.kind === "bookcase" || it.kind === "mirror") && s.tall.some((t) => hit(r, t))) return false;
    for (const o of others) if (o.kind !== "rug" && solids(o).some((q) => hit(r, q, gap))) return false;
  }
  return true;
}

// ---------- space in front of things ----------
/** floor a piece needs to be usable: [zone, comfortable, words] */
function useZones(i: Item): { r: Rect; why: string }[] {
  const h = i.w / 2;
  if (i.kind === "bed") {
    const both = i.w >= 54;
    const z = [{ r: local(i, -h - 24, -h, 20, i.d), why: "get into bed here" }, { r: local(i, h, h + 24, 20, i.d), why: "get into bed here" }];
    return both ? z : z.slice(0, 1);
  }
  if (i.kind === "dresser") return [{ r: local(i, -h, h, i.d, i.d + 30), why: "open the dresser drawers" }];
  if (i.kind === "desk") return [{ r: local(i, -14, 14, i.d, i.d + 34), why: "pull out the desk chair" }];
  if (i.kind === "bookcase" || i.kind === "console") return [{ r: local(i, -h, h, i.d, i.d + 24), why: i.kind === "console" ? "reach the console table" : "reach the shelves" }];
  if (i.kind === "tv" || i.kind === "cabinet") return [{ r: local(i, -h, h, i.d, i.d + 24), why: `open the ${lower(i.kind)}` }];
  if (i.kind === "recliner") return [{ r: local(i, -h + 4, h - 4, i.d, i.d + 22), why: "put the recliner footrest up" }];
  if (i.kind === "piano") return [{ r: local(i, -16, 16, i.d, i.d + 28), why: "sit down at the piano" }];
  if (i.kind === "dining") return [{ r: grow(box(i), i.w <= 32 ? 24 : 30), why: "pull out the dining chairs" }];
  return [];
}
function blockedZones(s: Scene, items: Item[]) {
  const out: { item: Item; why: string; by: string[] }[] = [];
  for (const i of items) {
    // chairs that belong to a table can be pushed in, so they never count as "in the way" here
    const zs = useZones(i).map((z) => {
      const by = items.filter((o) => o !== i && !o.of && o.kind !== "rug" && !(i.kind === "bed" && o.kind === "nightstand") && solids(o).some((r) => hit(r, z.r))).map((o) => o.id);
      const wall = !inside(s.room, z.r) || s.blocks.some((b) => hit(b, z.r));
      return { why: z.why, by, bad: by.length > 0 || wall };
    });
    // a twin or full bed may stand in a corner: one open long side is enough
    const bad = i.kind === "bed" && i.w < 60 ? (zs.length < 2 || zs.every((z) => z.bad) ? zs.filter((z) => z.bad).slice(0, zs.length < 2 ? 0 : 1) : []) : zs.filter((z) => z.bad);
    if (i.kind === "bed" && i.w < 54) {
      const h = i.w / 2;
      const other = local(i, h, h + 24, 20, i.d);
      const free = (r: Rect) => inside(s.room, r) && !s.blocks.some((b) => hit(b, r)) && !items.some((o) => o !== i && o.kind !== "rug" && o.kind !== "nightstand" && solids(o).some((q) => hit(q, r)));
      if (!free(other) && !free(useZones(i)[0].r)) out.push({ item: i, why: "get into bed here", by: [] });
      continue;
    }
    if (bad.length) out.push({ item: i, why: bad[0].why, by: bad.flatMap((b) => b.by) });
  }
  return out;
}

// ---------- walking paths ----------
const CELL = 4;
/** which pieces can be reached from the doors with a walkway `width` inches wide */
function reach(s: Scene, items: Item[], width: number) {
  const W = Math.ceil(s.room.w / CELL), H = Math.ceil(s.room.h / CELL), half = width / 2 - 1;
  const grid = new Uint8Array(W * H);
  // chairs can be pushed aside
  const rs = [...s.blocks, ...items.filter((i) => i.kind !== "rug" && i.kind !== "seat" && i.kind !== "deskchair").flatMap(solids)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const cx = (x + 0.5) * CELL, cy = (y + 0.5) * CELL;
    let ok = cx > half - 6 && cy > half - 6 && cx < s.room.w - half + 6 && cy < s.room.h - half + 6;
    if (ok) for (const r of rs) if (cx > r.x - half && cx < r.x + r.w + half && cy > r.y - half && cy < r.y + r.h + half && (!r.p || away(cx, cy, r.p) < half)) { ok = false; break; }
    grid[y * W + x] = ok ? 1 : 0;
  }
  const near = (px: number, py: number, d: number, v: number) => {
    const out: number[] = [];
    for (let y = Math.max(0, Math.floor((py - d) / CELL)); y <= Math.min(H - 1, Math.floor((py + d) / CELL)); y++)
      for (let x = Math.max(0, Math.floor((px - d) / CELL)); x <= Math.min(W - 1, Math.floor((px + d) / CELL)); x++) if (grid[y * W + x] === v) out.push(y * W + x);
    return out;
  };
  const start = s.doors.length ? near(s.doors[0][0], s.doors[0][1], 14, 1) : [grid.indexOf(1)].filter((n) => n >= 0);
  const q = [...start];
  start.forEach((c) => (grid[c] = 2));
  while (q.length) {
    const c = q.pop()!, x = c % W;
    for (const n of [x > 0 ? c - 1 : -1, x < W - 1 ? c + 1 : -1, c - W, c + W]) if (n >= 0 && n < W * H && grid[n] === 1) { grid[n] = 2; q.push(n); }
  }
  const lost: string[] = [];
  s.doors.slice(1).forEach(([x, y], n) => { if (!near(x, y, 16, 2).length) lost.push(`door${n + 1}`); });
  for (const i of items) {
    if (["rug", "lamp", "plant", "side", "coffee", "nightstand", "tv", "stools", "seat", "deskchair", "ottoman", "console", "bench", "mirror", "cart", "petbed", "other"].includes(i.kind)) continue;
    // touch: any reached cell within a step of the piece
    const r = grow(box(i), half + 10);
    let ok = false;
    for (let y = Math.max(0, Math.floor(r.y / CELL)); !ok && y < Math.min(H, (r.y + r.h) / CELL); y++)
      for (let x = Math.max(0, Math.floor(r.x / CELL)); x < Math.min(W, (r.x + r.w) / CELL); x++) if (grid[y * W + x] === 2) { ok = true; break; }
    if (!ok) lost.push(i.id);
  }
  return lost;
}

// ---------- building a plan ----------
function rng(seed: number) {
  let t = (seed * 2654435761) >>> 0;
  return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)];
export const sizeOf = (k: ItemKind, id?: string) => {
  const l = SIZES[k];
  return l ? l.find((z) => z.id === id) ?? l[0] : { id: "", label: "", ...ONE[k]! };
};
/** sizes to try, biggest useful first; a chosen size is the only one tried */
const sizesFor = (w: Want): { id: string; label: string; w: number; d: number; round?: boolean }[] => w.w && w.d ? [{ ...sizeOf(w.kind, w.size), id: "own", w: w.w, d: w.d, round: w.round ?? (sizeOf(w.kind, w.size).round && w.w === w.d) }] : (SIZES[w.kind] ? (w.size && w.size !== "auto" ? [sizeOf(w.kind, w.size)] : SIZES[w.kind]!.filter((z) => !z.only)) : [{ id: "", label: "", ...ONE[w.kind]! }]);
const make = (kind: ItemKind, s: { w: number; d: number; round?: boolean }, x: number, y: number, rot: Rot, n = 1): Item =>
  ({ id: n > 1 ? `${kind}${n}` : kind, kind, x, y, w: s.w, d: s.d, rot, ...(s.round ? { round: true } : {}) });

/** a piece with its back to a wall; t = 0..1 along the free stretch */
function onWall(s: Scene, kind: ItemKind, size: { w: number; d: number; round?: boolean }, wall: Scene["walls"][number], t: number, off = 0, n = 1): Item | null {
  if (wall.b - wall.a < size.w) return null;
  const c = wall.a + size.w / 2 + t * (wall.b - wall.a - size.w), k = size.d / 2 + off;
  const [x, y] = wall.rot === 0 ? [c, wall.at + k] : wall.rot === 180 ? [c, wall.at - k] : wall.rot === 270 ? [wall.at + k, c] : [wall.at - k, c];
  return make(kind, size, Math.round(x), Math.round(y), wall.rot, n);
}
const ahead = (i: Item, dist: number, side = 0): [number, number] => {
  const [fx, fy] = dir(i.rot), [ax, ay] = across(i.rot);
  return [i.x + fx * dist + ax * side, i.y + fy * dist + ay * side];
};
const windowsAt = (s: Scene, r: Rect) => s.tall.some((t) => hit(r, t));

/** rug under a group: as big as fits between the walls, never under a door */
function rugFor(s: Scene, want: Want, cx: number, cy: number, rot: Rot, items: Item[], own: ItemKind[]): Item | null {
  for (const z of sizesFor(want)) {
    const it = make("rug", z, cx, cy, rot);
    // slide a rug that sticks out a little back into the room
    const b = box(it);
    it.x += Math.max(0, 6 - b.x) - Math.max(0, b.x + b.w - s.room.w + 6);
    it.y += Math.max(0, 6 - b.y) - Math.max(0, b.y + b.h - s.room.h + 6);
    const r = box(it);
    if (!inside(s.room, r) || s.blocks.some((q) => hit(r, q)) || s.keep.some((k) => k.why === "the door" && hit(r, k.r))) continue;
    if (Math.abs(it.x - cx) > 14 || Math.abs(it.y - cy) > 14) continue;
    // an edge under half a dresser or bookcase makes it wobble
    if (items.some((o) => ["dresser", "bookcase", "tv"].includes(o.kind) && hit(box(o), r, -2))) continue;
    // one rug belongs to one group: not half under the bed or the dining table as well
    if (items.some((o) => ["bed", "dining", "desk", "sofa", "sectional"].includes(o.kind) && !own.includes(o.kind) && hit(box(o), r))) continue;
    return it;
  }
  return null;
}

type Ctx = { s: Scene; type: RoomType; r: () => number; wants: Map<ItemKind, Want>; /** how many nightstands were asked for */ stands: number; items: Item[]; pins: Item[]; left: ItemKind[] };
const has = (c: Ctx, k: ItemKind) => c.wants.has(k) && !c.items.some((i) => i.kind === k);
const push = (c: Ctx, i: Item | null, gap = 0) => { if (i && fits(c.s, i, c.items, gap)) { c.items.push(i); return true; } return false; };

/** couch, TV, coffee table, rug and seats as one group */
function seating(c: Ctx) {
  const { s, r } = c;
  const kind: ItemKind | null = c.wants.has("sectional") ? "sectional" : c.wants.has("sofa") ? "sofa" : null;
  const pinned = c.items.find((i) => i.kind === "sofa" || i.kind === "sectional");
  let couch: Item | null = pinned ?? null;
  const pinTv = c.items.find((i) => i.kind === "tv");
  if (!couch && kind) {
    for (const z of sizesFor(c.wants.get(kind)!)) {
      for (let n = 0; n < 26 && !couch; n++) {
        const wall = pick(r, s.walls);
        const depth = wall.rot % 180 === 0 ? s.room.h : s.room.w;
        const t = pick(r, [0.5, 0.5, 0, 1, 0.25, 0.75, r()]);
        // against the wall, or floated with a walkway behind it in a deep room
        const off = depth > 170 && r() < 0.4 ? pick(r, [34, 40, Math.max(34, depth - 150)]) : 2;
        let it = onWall(s, kind, z, wall, t, off);
        if (it && pinTv) {
          const rot = opp(pinTv.rot), dist = pick(r, [96, 108, 120, 84]);
          const [x, y] = ahead(pinTv, dist + z.d / 2);
          it = make(kind, z, x, y, rot);
        }
        if (it && kind === "sectional") it.flip = r() < 0.5;
        if (it && fits(s, it, c.items)) couch = it;
      }
      if (couch) break;
    }
    if (couch) c.items.push(couch); else c.left.push(kind);
  }
  if (!couch) return;
  const seat = couch.kind === "sectional" ? SEAT : couch.d;
  const front = seat - couch.d / 2; // from the couch middle to the seat edge
  // TV: on the wall the couch looks at
  if (has(c, "tv")) {
    let done = false;
    const wall = s.walls.filter((w) => w.rot === opp(couch!.rot)).sort((a, b) => a.b - a.a - (b.b - b.a)).reverse();
    for (const z of sizesFor(c.wants.get("tv")!)) {
      for (const w of wall) {
        const along = w.rot % 180 === 0 ? couch.x : couch.y;
        for (const o of [0, 6, -6, 12, -12, 18, -18, 24, -24]) {
          const p = along + o - z.w / 2;
          if (p < w.a || p + z.w > w.b) continue;
          const it = onWall(s, "tv", z, w, w.b - w.a - z.w ? (p - w.a) / (w.b - w.a - z.w) : 0, 1);
          if (!it) continue;
          const [fx, fy] = dir(couch.rot);
          const gap = (it.x - couch.x) * fx + (it.y - couch.y) * fy - couch.d / 2 - it.d / 2;
          if (gap < 40) continue;
          if (push(c, it)) { done = true; break; }
        }
        if (done) break;
      }
      if (done) break;
    }
    if (!done) c.left.push("tv");
  }
  const tv = c.items.find((i) => i.kind === "tv");
  const shift = couch.kind === "sectional" ? (couch.flip ? CHAISE / 2 : -CHAISE / 2) : 0;
  if (has(c, "coffee")) {
    let ok = false;
    const list = sizesFor(c.wants.get("coffee")!);
    const order = !c.wants.get("coffee")!.size && couch.w < 80 ? [...list].reverse() : list;
    for (const z of order) {
      if (couch.kind === "sectional" && z.w > couch.w - CHAISE - 20) continue;
      const [x, y] = ahead(couch, front + 16 + z.d / 2, shift);
      const it = make("coffee", z, x, y, couch.rot);
      const [fx, fy] = dir(couch.rot);
      if (tv && (tv.x - x) * fx + (tv.y - y) * fy - tv.d / 2 - z.d / 2 < 24) continue;
      if (push(c, it)) { ok = true; break; }
    }
    if (!ok) c.left.push("coffee");
  }
  if (has(c, "chair")) {
    const z = sizesFor(c.wants.get("chair")!)[0];
    const spots: Item[] = [];
    for (const side of r() < 0.5 ? [1, -1] : [-1, 1]) {
      for (const f of [front + 9 + z.w / 2, front + 21 + z.w / 2, front - 3 + z.w / 2]) {
        const [x, y] = ahead(couch, f, side * (couch.w / 2 + (couch.kind === "sectional" ? 11 : -1) + z.d / 2));
        spots.push(make("chair", z, x, y, turn(couch.rot, side > 0 ? 90 : -90)));
      }
      const [x, y] = ahead(couch, front + 74, side * 34);
      if (!tv) spots.push(make("chair", z, x, y, opp(couch.rot)));
    }
    if (!spots.some((p) => push(c, p, 4))) c.left.push("chair");
  }
  if (has(c, "side")) {
    const z = sizesFor(c.wants.get("side")!)[0];
    const o = couch.w / 2 + z.w / 2 + 2, f = -couch.d / 2 + z.d / 2 + 6;
    const sides = r() < 0.5 ? [1, -1] : [-1, 1];
    if (!sides.some((k) => { const [x, y] = ahead(couch!, f, k * o); return push(c, make("side", z, x, y, couch!.rot)); })) c.left.push("side");
  }
  if (has(c, "lamp")) {
    const z = sizesFor(c.wants.get("lamp")!)[0];
    const f = -couch.d / 2 + z.d / 2;
    const spots = [2.5, 20.5].flatMap((q) => [1, -1].map((k) => k * (couch!.w / 2 + z.w / 2 + q)));
    if (r() < 0.5) spots.reverse();
    spots.some((k) => { const [x, y] = ahead(couch!, f, k); return push(c, make("lamp", z, x, y, couch!.rot)); });
  }
  if (has(c, "rug")) {
    const [fx, fy] = dir(couch.rot);
    const room = tv ? (tv.x - couch.x) * fx + (tv.y - couch.y) * fy - tv.d / 2 - front : 200;
    for (const z of sizesFor(c.wants.get("rug")!)) {
      if (z.d - 10 > room) continue;
      const [x, y] = ahead(couch, front - 10 + z.d / 2, 0);
      const g = rugFor(s, { kind: "rug", size: z.id, w: z.w, d: z.d }, x, y, couch.rot, c.items, ["sofa", "sectional"]);
      if (g) { c.items.push(g); break; }
    }
  }
}

function sleeping(c: Ctx) {
  const { s, r } = c;
  let bed = c.items.find((i) => i.kind === "bed") ?? null;
  if (!bed && c.wants.has("bed")) {
    for (const z of sizesFor(c.wants.get("bed")!)) {
      for (let n = 0; n < 24 && !bed; n++) {
        const it = onWall(s, "bed", z, pick(r, s.walls), pick(r, z.w < 60 ? [0.5, 0, 1, r()] : [0.5, 0.5, 0.35, 0.65, r()]), 1);
        if (it && fits(s, it, c.items) && !blockedZones(s, [...c.items, it]).length) bed = it;
      }
      if (bed) break;
    }
    if (bed) c.items.push(bed); else c.left.push("bed");
  }
  if (!bed) return;
  if (c.wants.has("nightstand")) {
    const z = sizesFor(c.wants.get("nightstand")!)[0], got = c.items.filter((i) => i.kind === "nightstand");
    const side = (i: Item) => (i.x - bed!.x) * across(bed!.rot)[0] + (i.y - bed!.y) * across(bed!.rot)[1];
    let n = got.length;
    for (const k of c.stands < 2 && r() < 0.5 ? [-1, 1] : [1, -1]) {
      if (n >= Math.min(c.stands, bed.w < 54 ? 1 : 2)) break;
      if (got.some((i) => side(i) * k > 0)) continue; // a kept one already stands on this side
      const [x, y] = ahead(bed, -bed.d / 2 + z.d / 2, k * (bed.w / 2 + z.w / 2 + 2));
      if (push(c, make("nightstand", z, x, y, bed.rot, c.items.some((i) => i.id === "nightstand") ? 2 : 1))) n++;
    }
    if (!n) c.left.push("nightstand");
  }
  if (has(c, "bench")) {
    const z = sizesFor(c.wants.get("bench")!)[0], [x, y] = ahead(bed, bed.d / 2 + z.d / 2 + 2);
    push(c, make("bench", z, x, y, bed.rot)); // no room at the foot of the bed: a wall will do
  }
  if (has(c, "rug") && !c.items.some((i) => i.kind === "rug") && !(c.wants.has("sofa") || c.wants.has("sectional"))) {
    // under the lower two thirds of the bed, wide side across it
    for (const z of sizesFor(c.wants.get("rug")!)) {
      if (z.w < bed.w + 20) continue;
      const [x, y] = ahead(bed, -bed.d / 2 + 26 + z.d / 2);
      const g = rugFor(s, { kind: "rug", size: z.id, w: z.w, d: z.d }, x, y, bed.rot, c.items, ["bed"]);
      if (g) { c.items.push(g); break; }
    }
  }
}

function eating(c: Ctx, main: boolean) {
  const { s, r } = c;
  if (has(c, "dining")) {
    const w = c.wants.get("dining")!;
    let got: Item | null = null;
    const kitchen = s.room.fixed.filter((f) => f.kind === "counter" || f.kind === "island").map((f) => fixedRect(s.room, f));
    for (const z of !main && (!w.size || w.size === "auto") ? [...sizesFor(w)].reverse().slice(0, 2).reverse() : sizesFor(w)) {
      let best = Infinity;
      for (let n = 0; n < 40; n++) {
        const rot = (r() < 0.5 ? 0 : 90) as Rot, pad = z.w <= 32 ? 24 : 30;
        const hw = (rot ? z.d : z.w) / 2 + pad, hh = (rot ? z.w : z.d) / 2 + pad;
        if (s.room.w < hw * 2 || s.room.h < hh * 2) continue;
        const mid = main && n < 4;
        const it = make("dining", z, Math.round(mid ? s.room.w / 2 : hw + r() * (s.room.w - 2 * hw)), Math.round(mid ? s.room.h / 2 : hh + r() * (s.room.h - 2 * hh)), rot);
        if (!fits(s, it, c.items) || blockedZones(s, [...c.items, it]).length) continue;
        if (c.items.some((o) => o.kind === "rug" && hit(box(o), grow(box(it), 10)))) continue;
        if (!main && inView(c.items, box(it))) continue;
        const cost = main ? Math.hypot(it.x - s.room.w / 2, it.y - s.room.h / 2) : kitchen.length ? Math.min(...kitchen.map((k) => Math.hypot(it.x - k.x - k.w / 2, it.y - k.y - k.h / 2))) : r() * 60;
        if (cost < best) { best = cost; got = it; }
      }
      if (got) break;
    }
    if (got) c.items.push(got); else c.left.push("dining");
  }
  const t = c.items.find((i) => i.kind === "dining");
  if (main && t && has(c, "rug")) {
    for (const z of [...sizesFor(c.wants.get("rug")!)].reverse()) {
      if (!c.wants.get("rug")!.size && (z.w < t.w + 46 || z.d < t.d + 46)) continue;
      const g = rugFor(s, { kind: "rug", size: z.id, w: z.w, d: z.d }, t.x, t.y, t.rot, c.items, ["dining"]);
      if (g) { c.items.push(g); break; }
    }
  }
  if (has(c, "stools")) {
    const z = sizesFor(c.wants.get("stools")!)[0];
    const isle = s.room.fixed.find((f) => f.kind === "island");
    let ok = false;
    if (isle) {
      const q = fixedRect(s.room, isle), cx = q.x + q.w / 2, cy = q.y + q.h / 2;
      const spots: [number, number, Rot][] = q.w >= q.h ? [[cx, q.y + q.h + z.d / 2 + 1, 180], [cx, q.y - z.d / 2 - 1, 0]] : [[q.x + q.w + z.d / 2 + 1, cy, 90], [q.x - z.d / 2 - 1, cy, 270]];
      const far = (p: [number, number, Rot]) => Math.min(...s.room.fixed.filter((f) => f.kind === "counter").map((f) => { const k = fixedRect(s.room, f); return Math.hypot(p[0] - k.x - k.w / 2, p[1] - k.y - k.h / 2); }), 1e4);
      ok = spots.sort((a, b) => far(b) - far(a)).some(([x, y, rot]) => push(c, make("stools", z, x, y, rot)));
    }
    if (!ok) c.left.push("stools");
  }
}

/** pieces that stand against any wall: desk, dresser, bookcase, spare chair, lamp, plant */
function walls(c: Ctx, kinds: ItemKind[]) {
  const { s, r } = c;
  for (const k of kinds) {
    if (!has(c, k)) continue;
    const w = c.wants.get(k)!;
    let got: Item | null = null;
    for (const z of sizesFor(w)) {
      let best = Infinity;
      for (let n = 0; n < 34; n++) {
        const corner = k === "lamp" || k === "plant" || k === "chair";
        const it = onWall(s, k, z, pick(r, s.walls), corner ? pick(r, [0, 1, 0.04, 0.96, r()]) : pick(r, [0, 0.5, 1, r(), r()]), corner ? 3 : 1);
        if (!it || !fits(s, it, c.items, corner ? 2 : 3)) continue;
        const b = blockedZones(s, [...c.items, it]);
        if (b.length) continue;
        let cost = r() * 20;
        const win = windowsAt(s, box(it));
        if (k === "desk") cost += win ? -14 : 0;
        if (k === "dresser" || k === "lamp") cost += win ? 14 : 0;
        if (k === "plant") cost += win ? -10 : 0;
        if (c.type !== "living" && ["tv", "cabinet", "dresser", "console"].includes(k)) {
          // long low pieces look right in the middle of a wall; a dresser or TV also faces the bed
          const bed = c.type === "bedroom" && k !== "console" ? c.items.find((i) => i.kind === "bed") : null, flat = it.rot % 180 === 0;
          if (bed && it.rot === opp(bed.rot)) cost += Math.min(30, Math.abs(flat ? it.x - bed.x : it.y - bed.y) / 3) - 16;
          else cost += Math.min(...s.walls.filter((q) => q.rot === it.rot).map((q) => Math.abs((flat ? it.x : it.y) - (q.a + q.b) / 2))) / 6 + (bed && k === "tv" ? 30 : 0);
          if (k !== "dresser" && win) cost += 14;
        }
        if (cost < best) { best = cost; got = it; }
      }
      if (got) break;
    }
    if (got) c.items.push(got); else c.left.push(k);
  }
}

function build(s: Scene, type: RoomType, wants: Want[], pins: Item[], seed: number): Ctx {
  const c: Ctx = { s, type, stands: wants.filter((w) => w.kind === "nightstand").length, r: rng(seed), wants: new Map([...wants].reverse().map((w) => [w.kind, w])), items: pins.map((p) => ({ ...p })), pins, left: [] };
  if (type === "bedroom" || type === "studio") sleeping(c);
  if (type === "dining") eating(c, true);
  if (type === "office") walls(c, ["desk"]);
  if (c.wants.has("sofa") || c.wants.has("sectional")) seating(c);
  if (type !== "dining") eating(c, false);
  walls(c, [...["desk", "dresser", "tv"], ...(type === "living" ? [] : ["cabinet"]), ...["bookcase", "console", "bench"], ...(type === "living" ? [] : ["cart", "mirror"]), ...["chair", "lamp", "plant"]].filter((k) => !c.left.includes(k as ItemKind)) as ItemKind[]);
  // a rug that no group asked for
  if (has(c, "rug") && !c.items.some((i) => ["bed", "sofa", "sectional", "dining"].includes(i.kind))) {
    let got: Item | null = null;
    const w0 = c.wants.get("rug")!;
    for (const z of [...sizesFor(w0), ...(w0.size || w0.w ? [] : [{ id: "4x6", w: 72, d: 48 }])]) {
      for (let n = 0; n < 24 && !got; n++) {
        const rot = (n % 2 ? 90 : 0) as Rot, w = rot ? z.d : z.w, h = rot ? z.w : z.d;
        if (w > s.room.w - 14 || h > s.room.h - 14) continue;
        const mid = n < 2;
        const x = mid ? s.room.w / 2 : w / 2 + 7 + c.r() * (s.room.w - 14 - w), y = mid ? s.room.h / 2 : h / 2 + 7 + c.r() * (s.room.h - 14 - h);
        got = rugFor(s, { kind: "rug", size: z.id, w: z.w, d: z.d }, Math.round(x), Math.round(y), rot, c.items, ["desk"]);
      }
      if (got) break;
    }
    if (got) c.items.push(got); else c.left.push("rug");
  }
  for (const k of c.wants.keys()) if (!c.items.some((i) => i.kind === k) && !c.left.includes(k)) c.left.push(k);
  return c;
}

const WEIGHT: Partial<Record<ItemKind, number>> = { sofa: 120, sectional: 120, bed: 160, dining: 70, desk: 70, tv: 60, nightstand: 26, coffee: 34, dresser: 34, rug: 34, console: 14, bench: 12, ottoman: 10, seat: 6, cabinet: 24, mirror: 10, cart: 10, chair: 22, stools: 18, bookcase: 18, side: 10, lamp: 10, plant: 6 };

function rate(s: Scene, c: Ctx): number {
  const { items } = c, by = (k: ItemKind) => items.find((i) => i.kind === k);
  let v = 0;
  for (const k of c.left) v -= (WEIGHT[k] ?? 10) * 1.5;
  for (const k of c.wants.keys()) {
    const i = by(k), l = SIZES[k];
    if (i && l && l.length > 1) v += (Math.min(i.w * i.d, 9000) / 9000) * 14; // prefer the size that fills the room
  }
  const couch = by("sofa") ?? by("sectional"), tv = by("tv"), bed = by("bed"), desk = by("desk");
  if (couch && tv && opp(couch.rot) === tv.rot) {
    const [fx, fy] = dir(couch.rot), [ax, ay] = across(couch.rot);
    const dist = (tv.x - couch.x) * fx + (tv.y - couch.y) * fy, off = Math.abs((tv.x - couch.x) * ax + (tv.y - couch.y) * ay);
    v -= Math.max(0, 84 - dist) * 0.8 + Math.max(0, dist - 132) * 0.5 + off * 0.6;
    if (windowsAt(s, box(tv))) v -= 16; // glare
    const x0 = Math.min(couch.x, tv.x), y0 = Math.min(couch.y, tv.y);
    if (s.keep.some((k) => k.why === "the door" && hit(k.r, { x: x0 - 16, y: y0 - 16, w: Math.abs(couch.x - tv.x) + 32, h: Math.abs(couch.y - tv.y) + 32 }))) v -= 22; // people walk through the film
  } else if (couch && tv) v -= 60;
  const back = (i: Item) => { const r = box(i); return i.rot === 0 ? r.y : i.rot === 180 ? s.room.h - r.y - r.h : i.rot === 270 ? r.x : s.room.w - r.x - r.w; };
  const faces = (i: Item) => s.doors.some(([x, y]) => (x - i.x) * dir(i.rot)[0] + (y - i.y) * dir(i.rot)[1] > 0);
  if (couch) {
    if (!faces(couch)) v -= 10;
    if (back(couch) > 4) v -= Math.min(s.room.w, s.room.h) < 156 ? 24 : 4;
    const f = s.room.fixed.find((q) => q.kind === "fireplace");
    if (f) { const q = fixedRect(s.room, f); const [x, y] = [q.x + q.w / 2 - couch.x, q.y + q.h / 2 - couch.y]; v += x * dir(couch.rot)[0] + y * dir(couch.rot)[1] > 30 ? 14 : -8; }
  }
  if (bed) {
    if (c.stands > 1 && bed.w >= 54) v -= (2 - Math.min(2, items.filter((i) => i.kind === "nightstand").length)) * 16;
    const foot = by("bench"); // it belongs at the foot of the bed
    if (foot && Math.hypot(foot.x - ahead(bed, bed.d / 2 + foot.d / 2 + 2)[0], foot.y - ahead(bed, bed.d / 2 + foot.d / 2 + 2)[1]) > 4) v -= 10;
    v += faces(bed) ? 14 : 0;
    if (windowsAt(s, grow(box(bed), 2)) && bed.w > 0) v -= 6;
    const mid = bed.rot % 180 === 0 ? Math.abs(bed.x - s.room.w / 2) : Math.abs(bed.y - s.room.h / 2);
    if (bed.w >= 57 && !couch) v -= mid * 0.2;
    if (couch) v += Math.min(120, Math.hypot(bed.x - couch.x, bed.y - couch.y)) * 0.15;
  }
  if (desk && windowsAt(s, box(desk))) v += 6;
  v -= blockedZones(s, items).length * 40;
  return v;
}

/** where the big pieces stand: two plans with the same signature look the same to a person */
export const signature = (items: Item[]) =>
  items.filter((i) => ["sofa", "sectional", "bed", "dining", "desk", "tv", "dresser", "cabinet"].includes(i.kind)).map((i) => `${i.kind}${i.rot}:${Math.round(i.x / 30)},${Math.round(i.y / 30)}`).sort().join("|");

/** plans for a room, best first, each clearly different from the others */
export function plans(room: Room, type: RoomType, wants: Want[], pins: Item[] = [], seed = 1, tries = 220, keep = 8): Plan[] {
  const s = scene(room);
  const raw: { c: Ctx; score: number }[] = [];
  for (let n = 0; n < tries; n++) {
    const c = build(s, type, wants, pins, seed * 1000 + n);
    raw.push({ c, score: rate(s, c) });
  }
  raw.sort((a, b) => b.score - a.score);
  const out: Plan[] = [];
  const count = (l: { kind: ItemKind; of?: string }[], k: ItemKind) => l.filter((q) => q.kind === k && !q.of).length;
  const seen = new Set<string>();
  // walking paths are the slow check, so only the best ones get it
  for (const { c, score } of raw.slice(0, 60)) {
    const sig = signature(c.items);
    if (seen.has(sig)) continue;
    seen.add(sig);
    let items = c.items, left = c.left;
    // drop small extras that stand in the way before giving up on a layout
    let lost = reach(s, items, 24);
    for (const k of ["plant", "chair", "side", "bookcase", "coffee"] as ItemKind[]) {
      if (!lost.length) break;
      if (!items.some((i) => i.kind === k && !i.pinned)) continue;
      const less = items.filter((i) => i.kind !== k || i.pinned), l2 = reach(s, less, 24);
      if (l2.length < lost.length) { items = less; left = [...left, k]; lost = l2; }
    }
    out.push({ items, left: [...new Set(left)], score: score - lost.length * 70 - (items.length < c.items.length ? 12 : 0) });
  }
  out.sort((a, b) => b.score - a.score);
  // best first, then plans that look the least like the ones already shown
  const big = (p: Plan) => p.items.filter((i) => ["sofa", "sectional", "bed", "dining", "desk"].includes(i.kind));
  const alike = (a: Plan, b: Plan) => big(a).filter((i) => big(b).some((j) => j.kind === i.kind && j.rot === i.rot && Math.hypot(i.x - j.x, i.y - j.y) < 30)).length / Math.max(1, big(a).length);
  const list = out.splice(0, 1);
  while (list.length < keep && out.length) {
    const cost = (p: Plan) => p.score - Math.max(...list.map((q) => alike(p, q))) * 45;
    out.sort((a, b) => cost(b) - cost(a));
    list.push(out.shift()!);
  }
  // second armchairs and other doubles, then the pieces the group rules had no spot for
  return list.map((p, n) => {
    const items = [...p.items];
    let left: ItemKind[] = [];
    for (const k of new Set(wants.map((w) => w.kind))) {
      const l = wants.filter((w) => w.kind === k);
      while (count(items, k) < l.length) {
        const it = addPiece(room, items, l[count(items, k)], seed * 100 + n), bed = k === "nightstand" && items.find((i) => i.kind === "bed");
        // the second nightstand goes beside the bed or not at all
        if (it && bed && l.length < 3 && count(items, k) && !atBed(bed, it)) break;
        if (!it) { if (k !== "nightstand" || !count(items, k)) left = [...left, k]; break; }
        items.push(it);
      }
    }
    // a size or a number of chairs someone chose stays chosen in the next layout
    for (const w of wants) if (w.w || w.seats !== undefined) {
      const q = items.findIndex((i) => i.kind === w.kind && !i.of && !i.pinned && !i.sized && i.seats === undefined && (!w.w || (i.w === w.w && i.d === w.d)));
      if (q >= 0) items[q] = { ...items[q], ...(w.w ? { sized: true } : {}), ...(w.seats !== undefined ? { seats: w.seats } : {}) };
    }
    for (const t of items.filter((i) => (i.kind === "dining" || i.kind === "desk") && !items.some((q) => q.of === i.id)))
      items.push(...seated(room, t, t.seats ?? seatCount(t), items));
    return { ...p, items, left };
  });
}

// ---------- chairs around a table ----------
export const seatCount = (t: Item) => (t.kind === "desk" ? 1 : t.round ? (t.w < 36 ? 2 : t.w < 52 ? 4 : 6) : t.w < 44 ? (t.w >= 34 && t.d >= t.w - 6 ? 4 : 2) : t.w < 58 ? 4 : t.w < 80 ? 6 : 8);
export const newId = (items: Item[], kind: ItemKind) => { let n = 1; while (items.some((i) => i.id === (n > 1 ? `${kind}${n}` : kind))) n++; return n > 1 ? `${kind}${n}` : kind; };
export function seatsFor(t: Item, n: number, items: Item[]): Item[] {
  const kind: ItemKind = t.kind === "desk" ? "deskchair" : "seat", out: Item[] = [], z = ONE[kind]!;
  const [ax, ay] = across(t.rot), [fx, fy] = dir(t.rot);
  const put = (a: number, f: number, by: number) => out.push({ ...make(kind, z, t.x + ax * a + fx * f, t.y + ay * a + fy * f, turn(t.rot, by)), id: newId([...items, ...out], kind), of: t.id });
  if (t.kind === "desk") { if (n > 0) put(0, t.d / 2 + 9, 180); return out; }
  if (t.round) {
    for (let k = 0; k < n; k++) { const g = (k * 360) / n, r = t.w / 2 + 5; put(sin(g) * r, -cos(g) * r, g); }
    return out;
  }
  const cap = Math.max(1, Math.floor(t.w / 22)), a = Math.min(cap, Math.ceil(Math.min(n, 2 * cap) / 2)), b = Math.min(cap, n - a);
  for (let k = 0; k < a; k++) put(-t.w / 2 + ((k + 0.5) * t.w) / a, -t.d / 2 - 5, 0);
  for (let k = 0; k < b; k++) put(-t.w / 2 + ((k + 0.5) * t.w) / b, t.d / 2 + 5, 180);
  if (n - a - b > 0) put(-t.w / 2 - 5, 0, 270);
  if (n - a - b > 1) put(t.w / 2 + 5, 0, 90);
  return out;
}

/** the chairs of a table that have room: none in a doorway, a wall or another piece */
export function seated(room: Room, t: Item, n: number, items: Item[]): Item[] {
  const s = scene(room), rest = items.filter((i) => i.id !== t.id && i.of !== t.id);
  return seatsFor(t, n, items).filter((c) => fits(s, c, rest));
}

/** what is in the room, as wishes for another layout; kept pieces come first */
export const wantsOf = (items: Item[], left: ItemKind[] = []): Want[] => [
  ...items.filter((i) => !i.of).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned)).map((i): Want => ({
    kind: i.kind, ...(i.sized || i.pinned ? { w: i.w, d: i.d, round: !!i.round } : {}),
    ...(i.as ? { as: i.as, flip: i.flip } : {}),
    ...(i.kind === "dining" || i.kind === "desk" ? { seats: i.seats } : {}),
  })),
  ...left.map((kind) => ({ kind })),
];

// ---------- one more piece, without moving the others ----------
const SIT: ItemKind[] = ["chair", "recliner", "chaise"];
/** the two places next to the head of a bed */
const atHead = (bed: Item, z: { w: number; d: number }) => [1, -1].map((q) => ahead(bed, -bed.d / 2 + z.d / 2, q * (bed.w / 2 + z.w / 2 + 2)));
const atBed = (bed: Item, i: Item) => atHead(bed, i).some(([x, y]) => Math.hypot(i.x - x, i.y - y) < 6);
/** a wider or narrower bed takes the nightstands beside it along */
export const besideBed = (items: Item[], was: Item, bed: Item): Item[] =>
  items.map((i) => {
    const n = i.kind === "nightstand" && !i.pinned ? atHead(was, i).findIndex(([x, y]) => Math.hypot(i.x - x, i.y - y) < 6) : -1;
    if (n < 0) return i;
    const [x, y] = atHead(bed, i)[n];
    return { ...i, x: Math.round(x), y: Math.round(y) };
  });
export function addPiece(room: Room, items: Item[], want: Want, seed = 1): Item | null {
  const worn = want.as ? { as: want.as, ...(want.flip ? { flip: true } : {}) } : {};
  const s = scene(room), r = rng(seed), k = want.kind, id = newId(items, k);
  const couch = items.find((i) => i.kind === "sofa" || i.kind === "sectional"), tv = items.find((i) => i.kind === "tv");
  const bed = couch ? undefined : items.find((i) => i.kind === "bed"), table = couch || bed ? undefined : items.find((i) => i.kind === "dining");
  const tight = blockedZones(s, items).length, lost = reach(s, items, 24).length;
  let spare: Item | null = null, least = Infinity; // no clean spot: the one that makes the fewest things tight
  for (const z of sizesFor(want)) {
    const list: { it: Item; cost: number }[] = [];
    const add = (it: Item | null, cost: number) => { if (it && fits(s, it, items, 1)) list.push({ it, cost: cost + r() * 8 }); };
    const at = (x: number, y: number, rot: Rot, cost: number) => add(make(k, z, Math.round(x), Math.round(y), rot), cost);
    if (k === "rug") {
      const g = couch && (couch.kind === "sectional" ? SEAT : couch.d) - couch.d / 2;
      if (bed && z.w < bed.w + 16 && !want.w && !want.size) continue; // it has to show on both sides of the bed
      const c: [number, number, Rot] = couch ? [...ahead(couch, g! - 10 + z.d / 2), couch.rot] as [number, number, Rot] : bed ? [...ahead(bed, -bed.d / 2 + 26 + z.d / 2), bed.rot] as [number, number, Rot] : table ? [table.x, table.y, table.rot] : [room.w / 2, room.h / 2, z.w > room.w - 12 ? 90 : 0];
      const it = rugFor(s, { kind: k, size: z.id, w: z.w, d: z.d }, Math.round(c[0]), Math.round(c[1]), c[2], items.filter((i) => i.kind !== "rug"), ["sofa", "sectional", "dining", "desk", ...(bed ? ["bed" as const] : [])]);
      if (it) return { ...it, id };
      continue;
    }
    if (couch) {
      const front = (couch.kind === "sectional" ? SEAT : couch.d) - couch.d / 2;
      for (const q of [1, -1]) {
        if (SIT.includes(k)) for (const f of [9, 22, 36]) { const [x, y] = ahead(couch, front + f + z.w / 2, q * (couch.w / 2 + z.d / 2)); at(x, y, turn(couch.rot, q * 90), f); }
        if (SIT.includes(k)) { const [x, y] = ahead(couch, front + 58 + z.d / 2, q * 26); at(x, y, opp(couch.rot), tv ? 60 : 14); }
        if (k === "side" || k === "lamp" || k === "plant") for (const g of [2, 20]) { const [x, y] = ahead(couch, -couch.d / 2 + z.d / 2 + 4, q * (couch.w / 2 + z.w / 2 + g)); at(x, y, couch.rot, g); }
        if (k === "ottoman") { const [x, y] = ahead(couch, front + 16 + z.d / 2, q * couch.w * 0.32); at(x, y, couch.rot, 6); }
      }
      if (k === "coffee") for (const g of [16, 14, 20, 26]) { const [x, y] = ahead(couch, front + g + z.d / 2); at(x, y, couch.rot, g); }
    }
    for (const b of items) if (b.kind === "bed") {
      if (k === "nightstand" && (b.w >= 54 || !items.some((i) => i.kind === "nightstand" && atBed(b, i)))) for (const [x, y] of atHead(b, z)) at(x, y, b.rot, 0);
      if (k === "bench" || k === "ottoman") { const [x, y] = ahead(b, b.d / 2 + z.d / 2 + 2); at(x, y, b.rot, 0); }
    }
    for (const c of items) if (SIT.includes(c.kind)) {
      if (k === "ottoman") { const [x, y] = ahead(c, c.d / 2 + 8 + z.d / 2); at(x, y, c.rot, 2); }
      if (k === "side" || k === "lamp") for (const q of [1, -1]) { const [x, y] = ahead(c, 0, q * (c.w / 2 + z.w / 2 + 2)); at(x, y, c.rot, 12); }
    }
    if (k === "stools") for (const f of room.fixed) if (f.kind === "island") {
      const q = fixedRect(room, f), cx = q.x + q.w / 2, cy = q.y + q.h / 2;
      if (q.w >= q.h) { at(cx, q.y + q.h + z.d / 2 + 1, 180, 0); at(cx, q.y - z.d / 2 - 1, 0, 4); } else { at(q.x + q.w + z.d / 2 + 1, cy, 90, 0); at(q.x - z.d / 2 - 1, cy, 270, 4); }
    }
    for (const w of s.walls) for (let n = 0; n <= 10; n++) {
      const it = onWall(s, k, z, w, n / 10, SIT.includes(k) || k === "seat" || k === "deskchair" ? 3 : 1);
      if (!it) continue;
      let cost = [...SIT, "ottoman", "coffee", "dining", "side", "seat", "deskchair"].includes(k) ? 34 : 16;
      if ((k === "lamp" || k === "plant" || k === "petbed" || k === "mirror" || SIT.includes(k)) && (n === 0 || n === 10)) cost -= 12;
      if (k === "tv" && couch) cost += w.rot === opp(couch.rot) ? Math.abs((it.x - couch.x) * across(couch.rot)[0] + (it.y - couch.y) * across(couch.rot)[1]) / 4 - 16 : 40;
      if (k === "tv" && bed) cost += w.rot === opp(bed.rot) ? Math.abs((it.x - bed.x) * across(bed.rot)[0] + (it.y - bed.y) * across(bed.rot)[1]) / 4 - 16 : 30;
      if (["tv", "dresser", "lamp", "cabinet", "piano"].includes(k) && windowsAt(s, box(it))) cost += 14;
      if ((k === "desk" || k === "plant") && windowsAt(s, box(it))) cost -= 8;
      add(it, cost);
    }
    if ([...SIT, "ottoman", "coffee", "dining", "side", "seat", "deskchair", "petbed", "other"].includes(k)) // a plant or lamp in the middle of the floor looks lost: walls only
      for (let y = z.d / 2 + 4; y < room.h; y += 12) for (let x = z.w / 2 + 4; x < room.w; x += 12) at(x, y, k === "dining" && z.w > z.d && (x + y) % 24 < 12 ? 90 : 0, 44);
    for (const q of list) if (k === "dining" && items.some((o) => o.kind === "rug" && hit(box(o), box(q.it)))) q.cost += 9; // half on a rug wobbles
    list.sort((a, b) => a.cost - b.cost);
    // the view to the TV stays free; the way to every piece too
    for (const { it } of list.slice(0, 60)) {
      if (k !== "ottoman" && k !== "coffee" && k !== "tv" && !["sofa", "sectional"].includes(k) && inView(items, box(it))) continue;
      const full = want.seats ?? seatCount(it);
      const empty = k === "dining" && full ? 1 - seatsFor(it, full, items).filter((c) => fits(s, c, items)).length / full : 0;
      const more = blockedZones(s, [...items, it]).length - tight + empty * 3;
      if (more >= least) continue;
      const worse = Math.max(0, more) + Math.max(0, reach(s, [...items, it], 24).length - lost) * 1.5;
      if (!worse) return { ...it, ...worn, id };
      if (worse < least) { least = worse; spare = it; }
    }
  }
  return spare ? { ...(spare as Item), ...worn, id } : null;
}

/** after a wall or door moved: only the pieces that are now in the way look for a new spot */
export function repair(room: Room, items: Item[]): { items: Item[]; moved: number } {
  const bad = new Set(check(room, items).filter((n) => n.level === "bad").flatMap((n) => n.ids));
  const go = items.filter((i) => bad.has(i.id) && !i.pinned && !i.of).sort((a, b) => a.w * a.d - b.w * b.d);
  let now = items, moved = 0;
  for (const i of go) {
    const rest = now.filter((q) => q.id !== i.id && q.of !== i.id);
    if (!check(room, now).some((n) => n.level === "bad" && n.ids.includes(i.id))) continue;
    const same = addPiece(room, rest, { kind: i.kind, w: i.w, d: i.d, round: !!i.round }, 3);
    // a size the visitor chose stays; one that came from a set may become a usual, smaller size
    const it = same ?? (i.sized && !i.auto ? null : addPiece(room, rest, { kind: i.kind }, 3));
    if (!it) continue;
    const t: Item = { ...i, x: it.x, y: it.y, w: it.w, d: it.d, rot: it.rot, ...(same ? {} : { round: it.round, sized: undefined, auto: undefined }) }, own = now.filter((q) => q.of === i.id);
    now = [...rest, t, ...(own.length ? seated(room, t, own.length, rest) : [])];
    moved++;
  }
  return { items: now, moved };
}

/** everything a person would notice, finer than signature() */
const look = (items: Item[]) => items.filter((i) => !i.of && i.kind !== "rug").map((i) => `${i.kind}${i.rot}${i.flip ? "f" : ""}:${Math.round(i.x / 16)},${Math.round(i.y / 16)}`).sort().join("|");
/** always another layout: good ones not shown yet first, then good ones again, then anything that looks different */
export function another(room: Room, type: RoomType, wants: Want[], pins: Item[], now: Item[], seen: Set<string>, seed: number): Plan | null {
  const all: Plan[] = [], sig = signature(now), lk = look(now);
  let top = -Infinity;
  for (let n = 0; n < 4; n++) {
    const l = plans(room, type, wants, pins, seed + n, 140);
    all.push(...l);
    top = Math.max(top, l[0]?.score ?? -Infinity);
    const p = l.find((q) => q.score > top - 90 && signature(q.items) !== sig && !seen.has(signature(q.items)));
    if (p) { seen.add(signature(p.items)); return p; }
  }
  seen.clear();
  seen.add(sig);
  const good = all.filter((q) => q.score > top - 90 && signature(q.items) !== sig);
  const p = good[seed % (good.length || 1)] ?? all.find((q) => signature(q.items) !== sig) ?? all.find((q) => look(q.items) !== lk) ?? null;
  if (p) { seen.add(signature(p.items)); return p; }
  // nearly nothing to move: send one free piece somewhere else, or turn the rug
  const free = now.filter((i) => !i.pinned && !i.of);
  for (let n = 0; n < free.length * 3; n++) {
    const i = free[(seed + n) % free.length], rest = now.filter((q) => q.id !== i.id && q.of !== i.id);
    const it = i.kind === "rug" ? { ...i, rot: turn(i.rot, 90) } : addPiece(room, [...rest, { ...i, id: "old", of: undefined }], { kind: i.kind, w: i.w, d: i.d, round: !!i.round }, seed + n);
    if (!it || (i.kind === "rug" && (box(it).w > room.w || box(it).h > room.h))) continue;
    const t = { ...i, x: it.x, y: it.y, rot: it.rot }, own = now.filter((q) => q.of === i.id).length;
    return { items: [...rest, t, ...(own ? seated(room, t, own, rest) : [])], left: [], score: 0 };
  }
  return null;
}

/** what is wrong or tight in a plan, in plain words */
export function check(room: Room, items: Item[]): Note[] {
  const s = scene(room), out: Note[] = [];
  const nm = (id: string) => { const i = items.find((q) => q.id === id); return i ? lower(i.kind) : "piece"; };
  for (const i of items) {
    const rs = i.kind === "rug" ? [box(i)] : solids(i);
    if (rs.some((r) => !inside(room, r) || (s.blocks.some((b) => hit(r, b))))) { out.push({ level: "bad", text: `The ${nm(i.id)} runs into a wall or a fixed part of the room.`, ids: [i.id] }); continue; }
    if (i.kind === "rug") continue;
    const k = s.keep.find((q) => !q.soft && rs.some((r) => hit(r, q.r)));
    if (k) out.push({ level: k.why === "the door" || k.why === "the opening" ? "bad" : "tight", text: k.why === "the door" ? `The ${nm(i.id)} blocks the door.` : `The ${nm(i.id)} is too close to ${k.why}.`, ids: [i.id, k.id] });
  }
  for (const f of room.fixed) if (FREE.includes(f.kind) && cuts(room).some((c) => hit(fixedRect(room, f), c.r)))
    out.push({ level: "bad", text: `The ${FIXED_NAMES[f.kind].toLowerCase()} runs into a wall.`, ids: [f.id] });
  for (const k of s.keep) if (k.why === "the door" || k.why === "the opening") {
    const f = room.fixed.find((q) => q.id !== k.id && !["door", "opening", "window"].includes(q.kind) && hit(fixedRect(room, q), k.r));
    if (f) out.push({ level: "bad", text: `The ${FIXED_NAMES[f.kind].toLowerCase()} is in the way of ${k.why}.`, ids: [f.id, k.id] });
  }
  for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
    if (items[a].kind === "rug" || items[b].kind === "rug") continue;
    const p = items[a], q = items[b];
    if (p.of === q.id || q.of === p.id || (p.of && p.of === q.of)) continue; // chairs slide under their own table
    if (solids(items[a]).some((r) => solids(items[b]).some((q) => hit(r, q)))) out.push({ level: "bad", text: `The ${nm(items[a].id)} and the ${nm(items[b].id)} overlap.`, ids: [items[a].id, items[b].id] });
  }
  if (out.some((n) => n.level === "bad")) return out;
  for (const z of blockedZones(s, items)) out.push({ level: "tight", text: `There's little room to ${z.why}.`, ids: [z.item.id, ...z.by] });
  const lost = reach(s, items, 24);
  for (const id of lost) out.push(id.startsWith("door") && !items.some((i) => i.id === id)
    ? { level: "tight", text: "The way between the doors is narrower than 24 in.", ids: [] }
    : { level: "tight", text: `The way to the ${nm(id)} is narrower than 24 in.`, ids: [id] });
  return out;
}

/** distance worth showing for a plan: couch to TV and couch to coffee table */
export function measures(items: Item[]) {
  const by = (k: ItemKind) => items.find((i) => i.kind === k);
  const couch = by("sofa") ?? by("sectional"), tv = by("tv"), coffee = by("coffee");
  const out: { from: [number, number]; to: [number, number]; len: number; label: string }[] = [];
  if (couch && right(couch.rot)) {
    const [fx, fy] = dir(couch.rot), front = (couch.kind === "sectional" ? SEAT : couch.d) - couch.d / 2;
    const [ax, ay] = across(couch.rot);
    const along = (o: Item, what: string) => {
      const len = Math.round((o.x - couch.x) * fx + (o.y - couch.y) * fy - front - (Math.abs(fx) ? box(o).w : box(o).h) / 2);
      const side = (o.x - couch.x) * ax + (o.y - couch.y) * ay;
      const from: [number, number] = [couch.x + fx * front + ax * side, couch.y + fy * front + ay * side];
      if (len > 4 && Math.abs(side) < couch.w / 2) out.push({ from, to: [from[0] + fx * len, from[1] + fy * len], len, label: what });
    };
    if (coffee) along(coffee, "couch to table");
    if (tv && opp(tv.rot) === couch.rot) along(tv, "couch to TV");
  }
  return out;
}
