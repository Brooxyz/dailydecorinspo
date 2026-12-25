import data from "@/data/planner-looks.json";
import products from "@/data/planner-products.json";
import { TOOL_TAG } from "@/lib/affiliate";
import type { Item, ItemKind } from "@/lib/planner";

// Colors and real pieces for the room planner. Sizes in the list are the ones the Amazon page states.
export type Palette = { id: string; name: string; floor: string; soft: string; rug: string; rug2: string; wood: string; metal: string; accent: string };
export const PALETTES: Palette[] = [
  { id: "beige", name: "Warm beige", floor: "#f4efe6", soft: "#d9ccb7", rug: "#e8dcc8", rug2: "#c9b598", wood: "#a97c50", metal: "#3a332c", accent: "#b5651d" },
  { id: "burgundy", name: "Burgundy and gold", floor: "#f7f2ec", soft: "#d9cdbb", rug: "#6d1f2c", rug2: "#a9696f", wood: "#6d4a39", metal: "#b48f4a", accent: "#a9696f" },
  { id: "sage", name: "Sage and oak", floor: "#f3f3ea", soft: "#e6e0d1", rug: "#c5cdb6", rug2: "#8d9c7a", wood: "#c49a6c", metal: "#5d5346", accent: "#7d8f69" },
  { id: "dark", name: "Black and walnut", floor: "#ece7e0", soft: "#b9ac9b", rug: "#8d8780", rug2: "#5c5751", wood: "#56392a", metal: "#1f1d1b", accent: "#33302d" },
  { id: "blue", name: "Dusty blue", floor: "#f1f3f4", soft: "#e2ddd3", rug: "#a9bccb", rug2: "#7089a0", wood: "#b98f64", metal: "#4d5964", accent: "#58758f" },
  { id: "blush", name: "Blush and white", floor: "#faf4f1", soft: "#f0e4dc", rug: "#e9cbc4", rug2: "#cf9f97", wood: "#cfa67c", metal: "#b48f4a", accent: "#c98279" },
  { id: "terracotta", name: "Terracotta and sage", floor: "#f7f1e8", soft: "#e9dfcd", rug: "#d9a184", rug2: "#a9573a", wood: "#a5713f", metal: "#4a3a2e", accent: "#8a9a72" },
  { id: "chocolate", name: "Chocolate and cream", floor: "#f6f0e6", soft: "#7a5540", rug: "#ece0cc", rug2: "#b89a7a", wood: "#5b3d2a", metal: "#b48f4a", accent: "#c9a57e" },
  { id: "navy", name: "Navy and cognac", floor: "#f3f1ec", soft: "#33475f", rug: "#dcd6ca", rug2: "#6f8197", wood: "#8b5a34", metal: "#2a2f36", accent: "#a9622f" },
  { id: "olive", name: "Olive and brass", floor: "#f5f2e7", soft: "#7b7d52", rug: "#e6dfc6", rug2: "#a8a678", wood: "#7d5a38", metal: "#b08d3f", accent: "#c4a052" },
  { id: "gray", name: "Soft gray and white", floor: "#f5f5f4", soft: "#c3c6c8", rug: "#e4e5e5", rug2: "#a3a8ab", wood: "#c8b39a", metal: "#55595c", accent: "#6e767b" },
  { id: "plum", name: "Plum and butter", floor: "#faf6ea", soft: "#efe3bd", rug: "#d9c3cb", rug2: "#8d5a70", wood: "#8f6344", metal: "#b48f4a", accent: "#5f3047" },
];

export type PlannerProduct = {
  kind: ItemKind; asin: string; name: string; facts: string;
  /** stated size in inches; rugs and round pieces too */
  w: number; d: number;
  /** palettes it belongs to; empty = goes with all of them */
  palettes: string[];
  round?: boolean;
  image?: string;
};
export const PRODUCTS = products as PlannerProduct[];
export const productUrl = (asin: string) => `https://www.amazon.com/dp/${asin}?tag=${TOOL_TAG}`;

// Hand-picked sets (tools/planner_looks.py), chosen by eye so couch, rug, wood and metal go together. The file holds
// positions in `asins`. New sets are added at the end: saved plans and shared links remember a set by its number.
const LOOKS: Record<string, string[][]> = Object.fromEntries(Object.entries(data.looks).map(([p, l]) => [p, (l as number[][]).map((s) => s.map((n) => data.asins[n]))]));
const TINT = Object.fromEntries(data.asins.map((a, n) => [a, data.tint[n]])) as Record<string, string[]>;
const BY_ASIN = new Map(PRODUCTS.map((p) => [p.asin, p]));
export const LOOK_COUNT = Math.min(...Object.values(LOOKS).map((l) => l.length));
const setOf = (palette: string, look: number) => LOOKS[palette]?.[look % LOOK_COUNT] ?? [];
/** the pieces of all sets of a palette together */
const inSets: Record<string, Set<string>> = Object.fromEntries(Object.entries(LOOKS).map(([p, l]) => [p, new Set(l.flat())]));
/** the size of the first piece of this kind in a set, so the plan can be arranged around the real thing; rugs follow the room instead */
export function lookSize(kind: ItemKind, palette: string, look: number, like?: Item): { w: number; d: number; round?: boolean } | null {
  const p = kind === "rug" ? null : setOf(palette, look).map((a) => BY_ASIN.get(a)).find((q) => q?.kind === kind && (!like || sameBed(like, q)));
  return p ? { w: p.w, d: p.d, round: !!p.round } : null;
}
const mixed = (a: string, b: string, k: number) => `#${[1, 3, 5].map((n) => Math.round(parseInt(a.slice(n, n + 2), 16) * (1 - k) + parseInt(b.slice(n, n + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;
/** the palette with the color of the real piece on it, so the plan looks like the photos */
export function dressed(p: Palette, product: PlannerProduct | null | undefined): Palette {
  const t = product && TINT[product.asin];
  if (!t) return p;
  switch (product.kind) {
    case "rug": return { ...p, rug: t[0], rug2: t[1] };
    case "sofa": case "sectional": case "recliner": case "seat": case "deskchair": case "chaise": case "stools": return { ...p, soft: t[0] };
    case "chair": case "ottoman": return { ...p, accent: t[0] };
    case "bed": return { ...p, wood: t[0], soft: mixed(p.soft, "#ffffff", 0.45) }; // the frame shows at the edge, the bedding stays in the palette
    case "bench": return { ...p, soft: t[0] };
    case "petbed": return { ...p, rug2: t[0] };
    case "lamp": case "plant": case "mirror": case "cart": return p;
    default: return { ...p, wood: t[0] };
  }
}

const goes = (p: PlannerProduct, palette: string) => !p.palettes.length || p.palettes.includes(palette) || !!inSets[palette]?.has(p.asin);
/** 0 is best: in the set on screen, then in another set of these colors, then made for the colors */
const suits = (p: PlannerProduct, palette: string, look: number) => (setOf(palette, look).includes(p.asin) ? 0 : inSets[palette]?.has(p.asin) ? 40 : 80) + (p.palettes.includes(palette) ? 0 : 10);
/** then close in size and the same shape */
const rank = (i: Item, palette: string, look: number) => (p: PlannerProduct) =>
  suits(p, palette, look) + Math.abs(Math.max(i.w, i.d) - Math.max(p.w, p.d)) / 4 + (!!p.round === !!i.round ? 0 : 8) + (p.image ? 0 : 2);
/** best match first, whatever the size of the piece now: "Swap" walks through this list and comes back to the start */
export const swapOrder = (list: PlannerProduct[], palette: string, look: number): PlannerProduct[] =>
  list.map((p) => ({ p, r: suits(p, palette, look), n: PRODUCTS.indexOf(p) })).sort((a, b) => a.r - b.r || a.n - b.n).map((q) => q.p);

/** beds are sold by mattress size (twin 38, full 54, queen 60, king 76 in wide); the frame is a little wider */
const bedSize = (w: number, d: number) => { const m = Math.min(w, d); return m < 50 ? "twin" : m < 59.5 ? "full" : m < 73 ? "queen" : "king"; };
/** a queen bed stays a queen when another one takes its place; true for every other kind */
export const sameBed = (i: Item, p: PlannerProduct) => i.kind !== "bed" || p.kind !== "bed" || bedSize(p.w, p.d) === bedSize(i.w, i.d);
/** the photo shows another size of the same bed or rug */
export const otherSizePhoto = (p: PlannerProduct) => (p.kind === "bed" || p.kind === "rug") && !!p.image?.includes("/plan-") && !p.image.includes(p.asin.toLowerCase());
/** one size of each rug pattern or bed, the one nearest to `size` in inches; the piece in the plan (`now`) always stays */
export const oneSizeEach = (list: PlannerProduct[], size: number, now?: string): PlannerProduct[] => {
  const best = new Map<string, PlannerProduct>(), off = (p: PlannerProduct) => (p.asin === now ? -1 : Math.abs(Math.max(p.w, p.d) - size));
  for (const p of list) { const k = p.image ?? p.asin, b = best.get(k); if (!b || off(p) < off(b)) best.set(k, p); }
  return list.filter((p) => best.get(p.image ?? p.asin) === p);
};
/** the stated size is right for the spot, whatever the color */
export function fitsSpot(i: Item, p: PlannerProduct): boolean {
  const spare = i.kind === "rug" ? 4 : 2, L = Math.max(i.w, i.d), S = Math.min(i.w, i.d), l = Math.max(p.w, p.d), s = Math.min(p.w, p.d);
  if (p.kind !== i.kind || (p.kind === "rug" && !!p.round !== !!i.round)) return false;
  if (!sameBed(i, p)) return false; // a full bed is not an answer to a queen
  // a rug much smaller than planned would look lost; other pieces may be a bit smaller
  return l <= L + spare && s <= S + spare && l >= L * (i.kind === "rug" ? 0.86 : 0.72);
}
/** real pieces for a spot in the plan: they must fit the space, then suit the colors; best match first */
export function piecesFor(i: Item, palette: string, look = 0): PlannerProduct[] {
  const rate = rank(i, palette, look);
  return PRODUCTS.filter((p) => goes(p, palette) && fitsSpot(i, p)).sort((a, b) => rate(a) - rate(b));
}
/** the same kind in the same colors, but longer, shorter or another shape */
export function othersFor(i: Item, palette: string, look = 0): PlannerProduct[] {
  const fit = new Set(piecesFor(i, palette)), rate = rank(i, palette, look);
  return PRODUCTS.filter((p) => p.kind === i.kind && goes(p, palette) && !fit.has(p)).sort((a, b) => rate(a) - rate(b));
}
