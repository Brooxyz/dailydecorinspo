"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import {
  plans, another, addPiece, besideBed, repair, seated, seatCount, seatsFor, newId, turn, wantsOf, check, measures, clampFixed, settle, tidy, segs, segAt, wallAt, cuts, turnCut, lower, box, fixedRect, solids, hit, signature,
  ROOM_TYPES, SIZES, LIMITS, limitsOf, NAMES, FIXED_NAMES, FIXED_SIZE, FREE, SIDE_ROT, sizeOf,
  type Room, type Cut, type RoomType, type Fixed, type FixedKind, type Item, type ItemKind, type Side, type Rot, type Look, type Want,
} from "@/lib/planner";
import { PALETTES, PRODUCTS, LOOK_COUNT, dressed, fitsSpot, lookSize, piecesFor, othersFor, productUrl, sameBed, swapOrder, oneSizeEach, otherSizePhoto, type Palette, type PlannerProduct } from "@/lib/plannerStyle";
import { cartUrl } from "@/lib/affiliate";
import { track } from "@/lib/analytics";
import { planPicture } from "@/lib/planPicture";
import { NumberField } from "./CalcBits";
import { UnitToggle, useUnits, type Units } from "./units";
import { FixedShape, PieceShape, Shell, outline } from "./PlannerArt";
import { PlannerFinish } from "@/components/PlannerFinish";
import { ProductImg } from "./RoomImg";

// Everything is done on the plan itself: drag a piece, turn it with the round arrow, stretch it with the corner arrow.
// Adding or moving one thing never rearranges the rest; only "New layout" (places) and "Surprise me" (places, colors and pieces) do, and locked pieces stay.
// Every room type keeps its own plan; what a type starts with and may contain is in lib/planner.ts (ROOM_TYPES).

type Tab = "add" | "fixed" | "room" | "colors";
const TABS: [Tab, string, string][] = [
  ["add", "Add furniture", "M10 4v12M4 10h12"],
  ["fixed", "Doors, extras", "M5 17V3h10v14M3 17h14M12 10h.01"],
  ["room", "Room size", "M3 3h14v14H3zM7 3v3M11 3v3M3 7h3M3 11h3"],
  ["colors", "Colors", "M10 3a7 7 0 1 0 0 14c1.5 0 1.6-1.2.9-2-.8-1 0-2 1-2H14a3 3 0 0 0 3-3c0-4-3-7-7-7zM6.5 10h.01M8.5 6.5h.01M12.5 6.8h.01"],
];
/** own: the visitor moved something, so a change of the room fixes only what is in the way; mine: they changed the furniture at some point, so "Surprise me" keeps their list of pieces; look: which set of real pieces; have: what they own already */
type State = { type: RoomType; room: Room; palette: string; look: number; items: Item[]; left: ItemKind[]; own: boolean; mine?: boolean; picks?: Partial<Record<ItemKind, string>>; have?: ItemKind[] };

const fx = (id: string, kind: FixedKind, side: Side, pos: number, len = FIXED_SIZE[kind].len): Fixed => ({ id, kind, side, pos, len, depth: FIXED_SIZE[kind].depth, x: 0, y: 0 });
const KEY = "ddi-planner2", KEYS = "ddi-planner2-rooms", MAX_ITEMS = 120, MAX_FIXED = 24;
const enc = (s: State) => btoa(JSON.stringify(s)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const num = (v: unknown, a: number, b: number): v is number => typeof v === "number" && v >= a && v <= b;
/** a saved or shared plan, or null when it is damaged */
/** a saved look is kept only when it is one we can draw at that size */
function worn(i: Item): Item {
  if (i.as === undefined) return i;
  const l = Object.hasOwn(LIMITS, i.as) && limitsOf(i), ok = i.kind === "other" && LOOKS.some((q) => q.as === i.as) && (!l || (i.w >= l[0] && i.w <= l[1] && i.d >= l[2] && i.d <= l[3]));
  return ok ? i : { ...i, as: undefined };
}
function dec(raw: string): State | null {
  try {
    const s = JSON.parse(atob(raw.replace(/-/g, "+").replace(/_/g, "/"))) as State;
    const sides = ["n", "e", "s", "w"];
    if (!Object.hasOwn(ROOM_TYPES, s.type) || !num(s.room.w, 60, 480) || !num(s.room.h, 60, 480) || !PALETTES.some((p) => p.id === s.palette)) return null;
    const n = s.room.notch;
    if (n && (!["nw", "ne", "se", "sw"].includes(n.corner) || !num(n.w, 6, 480) || !num(n.h, 6, 480))) return null;
    if (!Array.isArray(s.room.fixed) || s.room.fixed.length > MAX_FIXED || !s.room.fixed.every((f) => typeof f.id === "string" && Object.hasOwn(FIXED_SIZE, f.kind) && sides.includes(f.side) && num(f.len, 4, 480) && num(f.depth, 0, 120) && num(f.pos, -480, 480) && num(f.x, -480, 480) && num(f.y, -480, 480))) return null;
    if (!Array.isArray(s.items) || s.items.length > MAX_ITEMS || !s.items.every((i) => typeof i.id === "string" && Object.hasOwn(NAMES, i.kind) && (i.seats === undefined || num(i.seats, 0, 12)) && num(i.x, -200, 700) && num(i.y, -200, 700) && num(i.w, 4, 300) && num(i.d, 4, 300) && num(i.rot, 0, 360))) return null;
    if (new Set([...s.items, ...s.room.fixed].map((i) => i.id)).size !== s.items.length + s.room.fixed.length) return null;
    const picks = Object.fromEntries(PRODUCTS.filter((p) => s.picks && Object.hasOwn(s.picks, p.kind) && s.picks[p.kind] === p.asin).map((p) => [p.kind, p.asin]));
    return { picks, look: num(s.look, 0, LOOK_COUNT - 1) ? Math.floor(s.look) : 0, have: Array.isArray(s.have) ? s.have.filter((k) => Object.hasOwn(NAMES, k)) : [], type: s.type, room: tidy({ ...s.room, notch: n && { corner: n.corner, w: n.w, h: n.h, ...(n.slant ? { slant: true } : {}), ...(n.both ? { both: true } : {}) } }), palette: s.palette, items: s.items.map(worn), left: Array.isArray(s.left) ? s.left.filter((k) => Object.hasOwn(NAMES, k)) : [], own: !!s.own, mine: !!s.mine || !!s.own };
  } catch {
    return null;
  }
}
/** the size of the real piece, unless the visitor chose one */
const real = (w: Want, palette: string, look: number): Want => { const z = w.w || w.as ? null : lookSize(w.kind, palette, look); return z ? { ...w, ...z } : w; };
/** marks the sizes that came from a set; the ones the visitor chose in the plan before (was) stay theirs */
const auto = (items: Item[], was: Item[] = []) => items.map((i) => (i.sized && !i.pinned && !was.some((q) => q.sized && !q.auto && q.kind === i.kind && q.w === i.w && q.d === i.d) ? { ...i, auto: true } : i));
/** a rug bigger than any we can show becomes 8 x 10 ft; the side at the couch stays where it is */
function realRug(room: Room, items: Item[], palette: string, look: number): Item[] {
  const r = items.find((i) => i.kind === "rug"), c = items.find((i) => i.kind === "sofa" || i.kind === "sectional");
  if (!r || r.pinned || r.round || (r.sized && !r.auto) || r.w <= 120 || piecesFor(r, palette, look).length) return items;
  const b = box(r), to: Item = { ...r, w: 120, d: 96, sized: true, auto: true }, n = box(to);
  const near = (at: number, half: number, size: number, goal: number) => (goal < at - half * 0.5 ? at - half + size / 2 : goal > at + half * 0.5 ? at + half - size / 2 : at);
  if (c) { to.x = near(r.x, b.w / 2, n.w, c.x); to.y = near(r.y, b.h / 2, n.h, c.y); }
  const next = items.map((i) => (i === r ? to : i));
  return check(room, next).length <= check(room, items).length ? next : items;
}
/** how many pieces have no real product in their size */
const missing = (items: Item[], palette: string, look: number) => items.filter((i) => !i.of && !piecesFor(i, palette, look).length).length;
/** arranges a room around the real pieces of a set; when they are too big for it, around the usual sizes */
function furnish(type: RoomType, room: Room, kinds: ItemKind[], palette: string, look: number, seed = 1) {
  const plain = kinds.map((kind): Want => ({ kind })), a = plans(room, type, plain.map((w) => real(w, palette, look)), [], seed);
  const done = (p: { items: Item[]; left: ItemKind[] }) => { const items = realRug(room, auto(p.items), palette, look); return { items, left: p.left, short: p.left.length + missing(items, palette, look) }; };
  if (a[0] && !a[0].left.length) return done(a[0]);
  const b = plans(room, type, plain, [], seed)[0], c = a[0] && a[0].left.length <= b.left.length ? a[0] : b;
  return done(c);
}
/** the room a type starts with, furnished in the colors on screen */
function start(type: RoomType, palette: string, look: number): State {
  const t = ROOM_TYPES[type], count: Partial<Record<FixedKind, number>> = {};
  const room: Room = { w: t.start.w, h: t.start.h, notch: null, fixed: t.start.fixed.map(([kind, side, pos, len]) => fx(`${kind}${(count[kind] = (count[kind] ?? 0) + 1)}`, kind, side, pos, len)) };
  const { items, left } = furnish(type, room, t.wants, palette, look);
  return { type, room, palette, look, items, left, own: false };
}
const TYPES = Object.keys(ROOM_TYPES) as RoomType[];
const first: State = start("living", "beige", 0);

/** "Something else" can be a plain shape or wear the drawing of any other piece */
const LOOKS: { name: string; as?: Look; round?: boolean }[] = [
  { name: "Rectangle" }, { name: "Round", round: true }, { name: "Oval", as: "oval" }, { name: "Half round", as: "half" }, { name: "Corner", as: "corner" }, { name: "L-shape", as: "l" },
  ...(["sofa", "sectional", "chair", "recliner", "chaise", "ottoman", "coffee", "side", "dining", "tv", "cabinet", "bookcase", "console", "desk", "dresser", "nightstand", "bed", "bench", "cart", "lamp", "plant", "mirror", "piano", "petbed"] as ItemKind[]).map((k) => ({ name: NAMES[k], as: k as Look })),
];
/** shapes of a room; the missing part starts at the top left and can go round */
const SHAPES: { name: string; cut: ((r: Room) => Cut) | null }[] = [
  { name: "Rectangle", cut: null },
  { name: "L-shape", cut: (r) => ({ corner: "ne", w: Math.round(r.w * 0.35), h: Math.round(r.h * 0.35) }) },
  { name: "T-shape", cut: (r) => ({ corner: "nw", both: true, w: Math.round(r.w * 0.22), h: Math.round(r.h * 0.28) }) },
  { name: "Angled corner", cut: (r) => ({ corner: "ne", slant: true, w: Math.round(Math.min(r.w, r.h) * 0.3), h: Math.round(Math.min(r.w, r.h) * 0.3) }) },
  { name: "Bay", cut: (r) => ({ corner: "nw", both: true, slant: true, w: Math.round(r.w * 0.2), h: 24 }) },
];
const shapeOf = (n: Cut | null) => (!n ? "Rectangle" : n.both ? (n.slant ? "Bay" : "T-shape") : n.slant ? "Angled corner" : "L-shape");
const PRESETS = ["Small", "Medium", "Large"];

const chip = (on: boolean) => `min-h-11 px-3.5 rounded-btn text-sm font-medium border transition-colors ${on ? "bg-ink text-canvas border-ink" : "border-line-strong text-ink-2 hover:text-ink"}`;
const tool = "min-h-11 px-3.5 rounded-btn text-sm font-medium border border-line-strong text-ink hover:border-accent disabled:opacity-40 disabled:hover:border-line-strong";
/** buttons on the plan card, which stays light in the dark theme */
const onWell = "min-h-11 rounded-btn border border-ink-fixed/40 bg-white text-sm font-medium text-ink-fixed hover:border-ink-fixed disabled:opacity-45";
const Icon = ({ d, className = "h-5 w-5" }: { d: string; className?: string }) => <svg viewBox="0 0 20 20" className={className} aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></svg>;
const ICON = {
  turn: "M15.5 6.5A6.5 6.5 0 1 0 16.5 10M16 2.5v4.2h-4.2",
  size: "M5 5l10 10M5 9V5h4M15 11v4h-4",
  del: "M4 6h12M8 6V4h4v2M6 6l.7 10h6.6L14 6",
  lock: "M5.5 9h9v7h-9zM7.5 9V6.5a2.5 2.5 0 0 1 5 0V9",
  open: "M5.5 9h9v7h-9zM7.5 9V6.5a2.5 2.5 0 0 1 4.8-1",
  hinge: "M7 4 3 8l4 4M3 8h14M13 16l4-4",
  inout: "M10 3v14M6.5 6.5 10 3l3.5 3.5M6.5 13.5 10 17l3.5-3.5",
  undo: "M7 4 3.5 7.5 7 11M4 7.5h7.5a4.5 4.5 0 0 1 0 9H8",
};

function sizeText(i: Pick<Item, "kind" | "w" | "d" | "round">, u: Units) {
  if (i.kind === "rug" && i.round) return `${u.metric ? u.len(i.w) : u.ft(i.w / 12)} round`;
  if (i.kind === "rug") return u.size(Math.min(i.w, i.d) / 12, Math.max(i.w, i.d) / 12);
  return i.round ? `${u.len(i.w)} across` : `${u.len(i.w)} wide, ${u.len(i.d)} deep`;
}

type Mode = "move" | "turn" | "size";
type Grip = { mode: Mode; id: string; before: State; x: number; y: number; px: number; py: number; moved: boolean };

export function RoomPlanner() {
  const u = useUnits();
  const [s, set] = useState<State>(first);
  const [past, setPast] = useState<State[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [say, setSay] = useState("");
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [calm, setCalm] = useState(true); // the saved plan appears at once, without pieces flying in
  const [picture, setPicture] = useState<{ url: string; file: File } | null>(null);
  const [tab, setTab] = useState<Tab>("add");
  const [busy, setBusy] = useState<Mode | null>(null);
  const [view, setView] = useState({ w: 340, h: 380 }); // the plan on screen, in pixels
  const seen = useRef(new Set<string>());
  const seed = useRef(2);
  const bag = useRef<[string, number][]>([]); // color and set combinations not shown yet
  const svg = useRef<SVGSVGElement>(null);
  const panel = useRef<HTMLDivElement>(null), strip = useRef<HTMLUListElement>(null);
  const grip = useRef<Grip | null>(null);
  const loaded = useRef(false), dirty = useRef(false);
  const stash = useRef<Partial<Record<RoomType, State>>>({}); // the last plan of every room type

  // a shared link wins over the plan saved in this browser
  useEffect(() => {
    if (loaded.current) return;
    let mine: State | null = null;
    const m = location.hash.match(/^#p=(.+)$/), sent = m && dec(m[1]);
    try { const raw = localStorage.getItem(KEY); if (raw) mine = dec(raw); } catch {}
    try {
      const all = JSON.parse(localStorage.getItem(KEYS) ?? "{}") as Record<string, unknown>;
      for (const t of TYPES) { const p = typeof all[t] === "string" ? dec(all[t] as string) : null; if (p?.type === t) stash.current[t] = p; }
    } catch {}
    if (mine) stash.current[mine.type] = mine;
    const asked = TYPES.find((t) => location.hash === `#${t}`); // a link such as /room-planner/#bedroom
    if (sent) {
      set(sent);
      const own = [...new Set([mine, stash.current[sent.type]])].filter((p) => !!p); // their own plan of this room type is the first step back
      if (own.length) { setPast(own); setSay("This is the plan from the link. Undo brings your own plan back."); }
    } else if (asked) {
      set(stash.current[asked] ?? start(asked, mine?.palette ?? first.palette, mine?.look ?? 0));
    } else {
      if (mine) set(mine);
      if (m) setSay("That link is not complete, so the plan in it could not be opened.");
    }
    loaded.current = true;
    setTimeout(() => setCalm(false), 300);
    // later edits are saved in this browser, so the link must not win again after a reload
    if (m || asked) history.replaceState(null, "", location.pathname + location.search);
  }, []);
  useEffect(() => {
    if (!loaded.current || (s === first && !dirty.current) || grip.current) return;
    dirty.current = true;
    stash.current[s.type] = s;
    try {
      localStorage.setItem(KEY, enc(s));
      localStorage.setItem(KEYS, JSON.stringify(Object.fromEntries(Object.entries(stash.current).map(([t, p]) => [t, enc(p)]))));
    } catch {}
  }, [s, busy]);
  /** phones: the panel opens below the screen, so go there; beside the plan nothing moves */
  const toPanel = () => setTimeout(() => { if (panel.current && panel.current.getBoundingClientRect().top > innerHeight * 0.6) panel.current.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }, 30);
  // the piece tapped in the plan comes into view in the row of photos
  useEffect(() => {
    const ul = strip.current, li = ul?.querySelector<HTMLElement>("[aria-current]")?.parentElement;
    if (ul && li) ul.scrollTo({ left: li.offsetLeft - ul.offsetLeft - 80, behavior: "smooth" });
  }, [sel]);
  // a change makes the picture in the share panel old
  useEffect(() => setSharing(false), [s]);
  useLayoutEffect(() => {
    const el = svg.current!;
    const o = new ResizeObserver(() => { if (el.clientWidth) setView({ w: el.clientWidth, h: el.clientHeight }); });
    o.observe(el);
    return () => o.disconnect();
  }, []);

  // phones: a finger that holds a piece must not scroll the page (touch-action on parts of an SVG is not reliable everywhere)
  useEffect(() => {
    const el = svg.current!, stop = (e: TouchEvent) => { if (grip.current && e.cancelable) e.preventDefault(); };
    el.addEventListener("touchmove", stop, { passive: false });
    return () => el.removeEventListener("touchmove", stop);
  }, []);

  const keep = useCallback((before: State) => setPast((p) => [...p.slice(-39), before]), []);
  const go = (next: Partial<State>, msg = "") => { keep(s); set({ ...s, ...next }); if (msg) setSay(msg); };

  /** another kind of room: its own plan comes back, or a first one in the colors on screen */
  const toType = (type: RoomType) => {
    if (type === s.type) return;
    setSel(null);
    stash.current[s.type] = s;
    seen.current.clear();
    const back = stash.current[type];
    keep(s);
    set(back ?? start(type, s.palette, s.look));
    setSay(back ? `${ROOM_TYPES[type].label}, as you left it.` : `${ROOM_TYPES[type].label}. Set its size under Room size, or tap Surprise me.`);
    track("planner_room_type", { room_type: type });
  };

  /** everything arranged again; sizes that came from our set give way when the room is too small for them */
  const best = (room: Room, st: State) => {
    const base = st.items.map((i) => (i.auto ? { ...i, sized: false } : i));
    const wants = wantsOf(base, st.left), a = plans(room, st.type, wants.map((w) => real(w, st.palette, st.look)))[0];
    const b = a && !a.left.length ? a : plans(room, st.type, wants)[0];
    const p = a && b && a.left.length <= b.left.length ? a : b;
    return p && { ...p, items: realRug(room, auto(p.items, st.items), st.palette, st.look) };
  };
  /** the room changed: furnish an untouched plan again, otherwise move only what is in the way */
  const settled = (st: State, room0: Room, resized = false): [State, string] => {
    const room = tidy(room0), dw = room.w - st.room.w, dh = room.h - st.room.h;
    // pieces along the right and bottom wall go with that wall
    const base = st.items.map((i) => {
      if (i.of) return i;
      const b = box(i);
      return inRoom(room, { ...i, x: i.x + (dw && st.room.w - b.x - b.w < 10 && b.x > 10 ? dw : 0), y: i.y + (dh && st.room.h - b.y - b.h < 10 && b.y > 10 ? dh : 0) });
    });
    const items = st.items.map((i) => {
      const t = i.of && base.find((q) => q.id === i.of), o = i.of && st.items.find((q) => q.id === i.of);
      return t && o ? { ...i, x: i.x + t.x - o.x, y: i.y + t.y - o.y } : base.find((q) => q.id === i.id)!;
    });
    const bad = check(room, items).some((n) => n.level === "bad");
    const gone = room0.fixed.filter((f) => !room.fixed.some((q) => q.id === f.id)), other = room0.fixed.filter((f) => room.fixed.some((q) => q.id === f.id && q.side !== f.side));
    const name = (l: Fixed[]) => l.map((f) => FIXED_NAMES[f.kind].toLowerCase()).join(", ");
    const told = gone.length ? `No wall left for: ${name(gone)}. Undo brings it back.` : other.length ? `Moved to another wall to make room: ${name(other)}.` : "";
    const again = (left: ItemKind[]) => {
      const lost = left.filter((k) => !st.left.includes(k));
      return `${told || "Furniture arranged again for the new room."}${lost.length ? ` No good spot for: ${lost.map(lower).join(", ")}. Undo brings it back.` : ""}`;
    };
    if (!st.own && !st.items.some((i) => i.pinned) && (resized || bad)) {
      const p = best(room, st);
      if (p) return [{ ...st, room, items: p.items, left: p.left }, again(p.left)];
    }
    if (!bad) return [{ ...st, room, items }, told];
    const r = repair(room, items);
    // moving one or two pieces is not enough for the new walls: arrange everything again
    if (resized && !st.items.some((i) => i.pinned) && check(room, r.items).some((n) => n.level === "bad")) {
      const p = best(room, st);
      if (p) return [{ ...st, room, items: p.items, left: p.left, own: false }, again(p.left)];
    }
    // a rug that still runs into a wall comes out; the list says so
    const off = new Set(check(room, r.items).filter((n) => n.level === "bad").flatMap((n) => n.ids)), rug = r.items.find((i) => i.kind === "rug" && !i.pinned && off.has(i.id));
    if (rug) return [{ ...st, room, items: r.items.filter((i) => i !== rug), left: [...st.left.filter((q) => q !== "rug"), "rug"] }, `${told ? `${told} ` : ""}The rug no longer fits, so it is out. Undo brings it back.`];
    if (told) return [{ ...st, room, items: r.items }, told];
    return [{ ...st, room, items: r.items }, r.moved ? `${r.moved === 1 ? "One piece was" : `${r.moved} pieces were`} in the way and moved.` : ""];
  };
  const setRoom = (room: Room, msg = "", resized = false) => { const [n, m] = settled(s, room, resized); keep(s); set(n); setSay(m || msg); };

  /** what may move and what stays, for a new layout */
  const loosen = () => {
    // a locked chair stays even when its table goes elsewhere
    const alone = (i: Item) => !!i.of && !!i.pinned && !s.items.some((q) => q.id === i.of && q.pinned);
    const now = s.items.map((i) => {
      if (alone(i)) return { ...i, of: undefined };
      const own = s.items.filter((q) => q.of === i.id);
      return own.some(alone) ? { ...i, seats: own.filter((q) => !alone(q)).length } : i;
    });
    return { now, pins: now.filter((i) => i.pinned || (i.of && s.items.some((q) => q.id === i.of && q.pinned))) };
  };
  const shuffle = () => {
    setSel(null);
    const loose = s.items.filter((i) => !i.of && !i.pinned);
    if (!loose.length) return setSay(s.items.length ? "Every piece is locked. Unlock one, then try again." : "Add furniture first.");
    if (!seen.current.size) seen.current.add(signature(s.items));
    const { now, pins } = loosen();
    seed.current += 4;
    const p = another(s.room, s.type, wantsOf(now, s.left), pins, now, seen.current, seed.current);
    if (!p) return setSay("There is no other spot for these pieces. Make one smaller or take one out.");
    go({ items: auto(p.items, s.items), left: p.left, own: false }, p.left.length ? `New layout. No good spot for: ${p.left.map(lower).join(", ")}.` : pins.length ? "New layout. Locked pieces stayed." : "New layout. Lock a piece to keep it where it is.");
    track("planner_shuffle", { room_type: s.type });
  };
  /** another layout, other colors and other real pieces, all at once; the room, locked pieces and sizes the visitor chose stay */
  const surprise = () => {
    setSel(null);
    if (s.items.length && !s.items.some((i) => !i.of && !i.pinned)) return setSay("Every piece is locked. Unlock one, then try again.");
    if (!bag.current.length) {
      const all = PALETTES.flatMap((p) => Array.from({ length: LOOK_COUNT }, (_, n): [string, number] => [p.id, n]));
      for (let n = all.length - 1; n > 0; n--) { const q = Math.floor(Math.random() * (n + 1)); [all[n], all[q]] = [all[q], all[n]]; }
      bag.current = all;
    }
    const at = Math.max(0, bag.current.findIndex(([p]) => p !== s.palette)), [[palette, look]] = bag.current.splice(at, 1);
    const { now, pins } = loosen(), n = (seed.current += 4 + Math.floor(Math.random() * 40)), sig = signature(s.items);
    let got: { items: Item[]; left: ItemKind[]; short: number } | null = null;
    if (!s.items.length || (!s.mine && !pins.length)) {
      const { wants, mixes } = ROOM_TYPES[s.type], all = [wants, ...mixes], any = () => all[Math.floor(Math.random() * all.length)];
      for (const mix of [any(), any(), wants]) {
        const p = furnish(s.type, s.room, mix, palette, look, n);
        if (!got || p.short < got.short) got = p;
        if (!got.short && signature(got.items) !== sig) break;
      }
    } else {
      const base = now.map((i) => (i.auto && !i.pinned ? { ...i, sized: false } : i)), wants = wantsOf(base, s.left);
      for (const w of [wants.map((q) => real(q, palette, look)), wants]) {
        const p = another(s.room, s.type, w, pins, base, seen.current, n);
        if (p && (!got || p.left.length < got.left.length)) got = { items: realRug(s.room, auto(p.items, now), palette, look), left: p.left, short: p.left.length };
        if (got && !got.left.length) break;
      }
    }
    if (!got) return setSay("There is no other spot for these pieces. Make one smaller or take one out.");
    go({ palette, look, items: got.items, left: got.left, picks: held() }, `${PALETTES.find((p) => p.id === palette)!.name}.${got.left.length ? ` No good spot for: ${got.left.map(lower).join(", ")}.` : pins.length ? " Locked pieces stayed." : " Like one piece? Tap it and lock it, then go on."}`);
    track("planner_surprise", { palette, look: look + 1, room_type: s.type });
  };
  /** the choices for locked pieces stay when everything else changes */
  const held = () => Object.fromEntries(rows.filter((r) => r.p && r.held).map((r) => [r.i.kind, r.p!.asin]));
  /** same places and colors, other real pieces: each takes its own size where it fits */
  const refit = (st: State): State => {
    let items = st.items;
    for (const i of st.items) {
      if (i.pinned || i.of || i.as || (i.sized && !i.auto) || st.items.some((q) => q.of === i.id)) continue;
      const z = lookSize(i.kind, st.palette, st.look, i), fits = piecesFor(i, st.palette, st.look).length > 0;
      if (z && z.w === i.w && z.d === i.d) continue;
      // nothing real in this size and these colors: the other real sizes are worth a try too
      for (const t of [...(z ? [z] : []), ...(fits || i.kind === "rug" ? [] : othersFor(i, st.palette, st.look).slice(0, 5))]) {
        const next = items.map((q) => (q.id === i.id ? { ...inRoom(st.room, resized(i, { w: t.w, d: t.d, round: !!t.round })), auto: true } : q));
        if (check(st.room, next).length <= check(st.room, items).length) { items = next; break; }
      }
    }
    return { ...st, items };
  };
  const otherSet = () => {
    keep(s);
    set(refit({ ...s, look: (s.look + 1) % LOOK_COUNT, picks: held() }));
    setSay(`Other pieces in ${pal.name.toLowerCase()}.${s.items.some((i) => i.pinned) ? " Locked pieces stayed." : ""}`);
    track("planner_set", { palette: s.palette });
  };
  const undo = () => { const b = past[past.length - 1]; if (!b) return; setPast(past.slice(0, -1)); set(b); setSel(null); setSay(b.type === s.type ? "Undone." : `Back in the ${ROOM_TYPES[b.type].label.toLowerCase()}.`); };

  // ---- changes to one piece ----
  /** a table takes its chairs along when it moves or turns; a stretched table gets new ones */
  const change = (st: State, id: string, to: Item): State => {
    const i = st.items.find((q) => q.id === id)!, own = st.items.filter((q) => q.of === id);
    let next = inRoom(st.room, to);
    if (next.auto && (next.w !== i.w || next.d !== i.d)) next = { ...next, auto: undefined };
    if (own.length && next.w === i.w && next.d === i.d) {
      const b = around(own.map((q) => ride(q, i, next))), R = st.room;
      if (b.x1 - b.x0 < R.w && b.y1 - b.y0 < R.h) next = { ...next, x: next.x + Math.max(0, -b.x0) - Math.max(0, b.x1 - R.w), y: next.y + Math.max(0, -b.y0) - Math.max(0, b.y1 - R.h) };
    }
    let items = st.items.map((q) => (q.id === id ? next : q));
    if (i.kind === "bed" && next.w !== i.w && next.rot === i.rot) {
      const along = besideBed(items, i, next);
      if (check(st.room, along).length <= check(st.room, items).length) items = along;
    }
    if (own.length) {
      if (next.w !== i.w || next.d !== i.d) {
        const n = i.seats ?? seatCount(next);
        items = [...items.filter((q) => q.of !== id), ...seated(st.room, next, n, items)];
      } else {
        items = items.map((q) => (q.of === id ? ride(q, i, next) : q));
      }
    }
    return { ...st, items, own: true, mine: true };
  };
  const edit = (id: string, p: Partial<Item>, msg = "") => { const i = s.items.find((q) => q.id === id)!; keep(s); set(change(s, id, { ...i, ...p })); if (msg) setSay(msg); };
  const quarter = (i: Item) => edit(i.id, { rot: (Math.floor(i.rot / 90 + 0.01) * 90 + 90) % 360, turned: true }, `${NAMES[i.kind]} turned.`);
  const remove = (id: string) => {
    const i = s.items.find((q) => q.id === id), f = s.room.fixed.find((q) => q.id === id);
    setSel(null);
    svg.current?.focus({ preventScroll: true });
    if (i) go({ own: true, mine: true, items: s.items.filter((q) => q.id !== id && q.of !== id).map((q) => (q.id === i.of ? { ...q, seats: s.items.filter((c) => c.of === q.id).length - 1 } : q)), left: s.left.filter((k) => k !== i.kind) }, `${NAMES[i.kind]} removed.`);
    else if (f) go({ room: { ...s.room, fixed: s.room.fixed.filter((q) => q.id !== id) } }, `${FIXED_NAMES[f.kind]} removed.`);
  };
  const FULL = "That is as much as this plan can hold. Take something out first.";
  const add = (kind: ItemKind) => {
    if (s.items.length > MAX_ITEMS - 9) return setSay(FULL);
    const desk = kind === "deskchair" && s.items.find((i) => i.kind === "desk" && !s.items.some((q) => q.of === i.id));
    const table = desk || (kind === "seat" && (s.items.find((i) => i.kind === "dining" && i.id === sel) ?? s.items.find((i) => i.kind === "dining")));
    if (table && chairs(table, 1)) return;
    if (kind === "bed" && s.items.some((i) => i.kind === "bed") && !addPiece(s.room, s.items, { kind }, 1)) return setSay("There is no room for another bed. Make the first one smaller, then try again.");
    // sizes of real products, best match for the set on screen first; the usual sizes come after them
    const spot: Item = { id: "", kind, x: 0, y: 0, rot: 0, ...(({ w, d, round }) => ({ w, d, round: !!round }))(sizeOf(kind)) };
    const goods = kind === "rug" || kind === "dining" || kind === "desk" ? [] : [...piecesFor(spot, s.palette, s.look), ...othersFor(spot, s.palette, s.look)].slice(0, 5);
    const usual = addPiece(s.room, s.items, { kind }, s.items.length + 1);
    let it = usual;
    if (!usual || !piecesFor(usual, s.palette, s.look).length) for (const p of goods) {
      const q = addPiece(s.room, s.items, { kind, w: p.w, d: p.d, round: !!p.round }, s.items.length + 1);
      if (q) { it = q; break; }
    }
    // no room for a second couch, or only for one we have no product for: the new one takes the place of the old one
    const bare = !it || (goods.length > 0 && !piecesFor(it, s.palette, s.look).length);
    const old = bare && (kind === "sofa" || kind === "sectional") && s.items.find((i) => (i.kind === "sofa" || i.kind === "sectional") && !i.pinned);
    if (old) {
      // first the same spot, so the rest of the room stays as it is; the coffee table may step aside
      const rest = s.items.filter((i) => i.id !== old.id), table = rest.find((i) => i.kind === "coffee" && !i.pinned);
      for (const z of [...goods.map((p) => ({ id: p.asin, label: "", w: p.w, d: p.d })), ...(it ? [] : SIZES[kind]!.filter((q) => !q.only))]) for (const aside of table ? [false, true] : [false]) for (const flip of kind === "sectional" ? [false, true] : [false]) {
        const it = inRoom(s.room, { ...resized({ ...old, kind }, z), id: newId(rest, kind), flip }), others = aside ? rest.filter((i) => i !== table) : rest;
        if (check(s.room, [...others, it]).some((n) => n.level === "bad")) continue;
        const t = aside && addPiece(s.room, [...others, it], { kind: "coffee", ...(table!.sized ? { w: table!.w, d: table!.d, round: !!table!.round } : {}) });
        if (aside && !t) continue;
        go({ items: [...others, it, ...(t ? [{ ...t, sized: table!.sized, auto: table!.auto }] : [])], left: s.left.filter((q) => q !== kind), own: true, mine: true }, `The ${lower(kind)} took the place of the ${lower(old.kind)}. Undo brings it back.`);
        setSel(it.id);
        return;
      }
      // then the whole room again around the new one: a real size first, as long as nothing drops out for it
      const want = wantsOf(s.items.filter((i) => i.id !== old.id && i.kind !== kind), s.left.filter((q) => q !== kind && q !== old.kind)), pins = s.items.filter((i) => i.pinned && !i.of);
      let p: ReturnType<typeof plans>[number] | undefined;
      for (const w of [...goods.slice(0, 3).map((g): Want => ({ kind, w: g.w, d: g.d, round: !!g.round })), ...(it ? [] : [{ kind } as Want])]) {
        const q = plans(s.room, s.type, [w, ...want], pins)[0];
        if (q?.items.some((i) => i.kind === kind) && (!w.w || q.left.length <= s.left.length)) { p = q; break; }
      }
      const got = p?.items.find((i) => i.kind === kind);
      if (p && got) {
        go({ items: auto(p.items, s.items), left: p.left, mine: true }, `The ${lower(kind)} took the place of the ${lower(old.kind)}. ${p.left.length ? `No spot left for: ${p.left.map(lower).join(", ")}. ` : ""}Undo brings it back.`);
        setSel(got.id);
        return;
      }
    }
    const small = SIZES[kind]?.filter((q) => !q.only), z = sizeOf(kind, small?.[small.length - 1].id);
    // what was added keeps its size when the layout changes
    const got: Item = it ? { ...it, sized: true } : { id: newId(s.items, kind), kind, x: Math.round(s.room.w / 2), y: Math.round(s.room.h / 2), w: z.w, d: z.d, rot: 0, ...(z.round ? { round: true } : {}) };
    const set4 = kind === "dining" || kind === "desk" ? seated(s.room, got, seatCount(got), s.items) : [];
    go({ own: true, mine: true, items: [...s.items, got, ...set4], left: s.left.filter((k) => k !== kind) }, it ? `${NAMES[kind]} added. Drag it, or tap New layout.` : `No free spot for a ${lower(kind)}, so it is in the middle. Drag it, or make it smaller.`);
    setSel(got.id);
    track("planner_add_piece", { piece: kind });
  };
  /** locked, or a size the visitor chose: another product must fit it, not change it */
  const fixedSize = (i: Item) => !!i.pinned || (!!i.sized && !i.auto);
  /** a real piece for one in the plan, which takes its size */
  const placed = (i: Item, p: PlannerProduct): State => {
    if (fixedSize(i) && fitsSpot(i, p)) return { ...s, picks: { ...s.picks, [i.kind]: p.asin } };
    const wide = i.kind === "rug" ? { w: Math.max(p.w, p.d), d: Math.min(p.w, p.d) } : { w: p.w, d: p.d };
    const st = change(s, i.id, resized(i, { ...wide, round: !!p.round }));
    return { ...st, own: s.own, mine: s.mine, items: st.items.map((q) => (q.id === i.id ? { ...q, auto: true } : q)), picks: { ...s.picks, [i.kind]: p.asin } };
  };
  const choose = (i: Item, p: PlannerProduct) => {
    keep(s);
    set(placed(i, p));
    setSay(`In your plan now: ${p.name}.`);
    track("planner_choose", { piece: i.kind });
  };
  /** the next real piece for one row of the list that does not get in the way */
  const swap = (i: Item, now: PlannerProduct | null) => {
    const L = Math.max(i.w, i.d), all = swapOrder(oneSizeEach([...piecesFor(i, s.palette, s.look), ...(fixedSize(i) ? [] : othersFor(i, s.palette, s.look))].filter((p) => (i.kind !== "rug" || !!p.round === !!i.round) && sameBed(i, p) && Math.max(p.w, p.d) >= L * 0.7), L, now?.asin), s.palette, s.look);
    const bad = (st: State) => check(st.room, st.items).filter((n) => n.level === "bad").length, was = bad(s), at = all.findIndex((p) => p.asin === now?.asin);
    for (let n = 1; n < all.length + (at < 0 ? 1 : 0); n++) {
      const p = all[(at + n + all.length) % all.length], st = placed(i, p);
      if (bad(st) > was) continue;
      keep(s);
      set(st);
      setSay(`In your plan now: ${p.name}.`);
      track("planner_swap", { piece: i.kind });
      return;
    }
    setSay(`This is the only ${lower(i.kind)} we have that fits here.`);
  };
  /** another shape for "Something else": plain shapes keep the size, a furniture drawing brings its usual one */
  const wear = (i: Item, q: (typeof LOOKS)[number]) => {
    const kind = q.as && Object.hasOwn(LIMITS, q.as) ? (q.as as ItemKind) : null;
    const z = kind ? sizeOf(kind) : q.round ? { w: Math.min(i.w, i.d), d: Math.min(i.w, i.d), round: true } : i.round && (!q.as || q.as === "oval") ? { w: Math.round(i.w * 1.5), d: i.w } : { w: i.w, d: i.d };
    edit(i.id, { w: z.w, d: z.d, round: !!z.round, as: q.as, flip: false, sized: true }, `Shape: ${q.name}. Drag the corner arrow to resize it.`);
    track("planner_shape", { shape: q.name });
  };
  /** one chair more or fewer at a table; false when it has no room */
  const chairs = (t: Item, by: number): boolean => {
    const own = s.items.filter((q) => q.of === t.id), rest = s.items.filter((q) => q.of !== t.id), n = own.length + by;
    if (n < 0) return false;
    if (by < 0) { go({ own: true, mine: true, items: s.items.filter((q) => q !== own[own.length - 1]).map((q) => (q.id === t.id ? { ...q, seats: n } : q)) }, "Chair removed."); return true; }
    if (s.items.length >= MAX_ITEMS) { setSay(FULL); return true; }
    // chairs someone moved, turned or locked stay; the new one takes a free side
    const neat = seatsFor(t, own.length, rest).every((c) => own.some((q) => !q.pinned && !q.turned && Math.hypot(q.x - c.x, q.y - c.y) < 3));
    const free = neat ? undefined : [n, 8, 4].flatMap((m) => seated(s.room, t, m, rest)).find((c) => own.every((q) => Math.hypot(q.x - c.x, q.y - c.y) > 17));
    const got = neat ? seated(s.room, t, n, rest) : free ? [...own, { ...free, id: newId(s.items, free.kind) }] : [];
    if (got.length !== n) { setSay("No room for another chair at this table. Make the table bigger."); return false; }
    go({ own: true, mine: true, items: [...rest.map((q) => (q.id === t.id ? { ...q, seats: n } : q)), ...got] }, "Chair added.");
    return true;
  };

  // ---- doors, windows and other fixed things ----
  const setFixed = (id: string, p: Partial<Fixed>, msg = "") => setRoom({ ...s.room, fixed: s.room.fixed.map((f) => (f.id === id ? { ...f, ...p } : f)) }, msg);
  const addFixed = (kind: FixedKind) => {
    if (s.room.fixed.length >= MAX_FIXED) return setSay(FULL);
    const f = place(s.room, kind, s.items);
    if (!f) return setSay(FREE.includes(kind) ? `No free floor for ${kind === "island" ? "an island" : kind === "stairs" ? "stairs" : "another column"} in this room.` : `No free wall for another ${FIXED_NAMES[kind].toLowerCase()}. Make a door or window shorter first.`);
    setRoom({ ...s.room, fixed: [...s.room.fixed, f] }, `${FIXED_NAMES[kind]} added. ${FREE.includes(kind) ? "Drag it to its place." : "Drag it along the wall, or onto another wall."}`);
    setSel(f.id);
    track("planner_add_fixed", { kind });
  };

  // ---- pointer: one grip for moving, turning and stretching ----
  const at = (e: PointerEvent) => {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    return [q.x, q.y] as const;
  };
  const down = (e: PointerEvent<SVGGElement>, id: string, mode: Mode = "move") => {
    e.stopPropagation();
    if (e.button !== 0 || grip.current) return;
    // the rug covers half the plan: on a phone a swipe over it scrolls the page, a tap picks it, and then it can be dragged
    if (e.pointerType === "touch" && mode === "move" && id !== sel && s.items.some((i) => i.id === id && i.kind === "rug")) return;
    const [x, y] = at(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { mode, id, before: s, x, y, px: e.clientX, py: e.clientY, moved: false };
    setSel(id);
  };
  const move = (e: PointerEvent<SVGGElement>) => {
    const g = grip.current;
    if (!g || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (!g.moved) {
      if (Math.hypot(e.clientX - g.px, e.clientY - g.py) < 5) return;
      g.moved = true;
      setBusy(g.mode);
    }
    const [x, y] = at(e), dx = x - g.x, dy = y - g.y;
    const b = g.before, i = b.items.find((q) => q.id === g.id), f = b.room.fixed.find((q) => q.id === g.id);
    if (g.id === "cut" && b.room.notch) {
      const n = b.room.notch, q = n.slant ? 2 : 1; // the handle of a slanted corner is halfway along it
      const notch = { ...n, w: Math.round(n.w + (n.corner.endsWith("w") ? dx : -dx) * q), h: Math.round(n.h + (n.corner.startsWith("n") ? dy : -dy) * q) };
      return set((c) => ({ ...c, room: tidy({ ...b.room, notch }) }));
    }
    if (i) set((c) => {
      const cur = c.items.find((q) => q.id === g.id);
      if (!cur) return c;
      if (g.mode === "move") return change(b, i.id, snap(b.room, { ...i, rot: cur.rot, x: Math.round(i.x + dx), y: Math.round(i.y + dy) }));
      if (g.mode === "turn") return change(b, i.id, { ...i, rot: angle(i, g, x, y), turned: true });
      return change(b, i.id, stretch(b.room, i, dx, dy));
    });
    else if (f) set((c) => {
      const cur = c.room.fixed.find((q) => q.id === g.id);
      if (!cur) return c;
      const next = g.mode === "size" ? stretchFixed(b.room, f, dx, dy) : slide(b.room, f, cur, x, y, dx, dy);
      return next ? { ...c, room: { ...b.room, fixed: b.room.fixed.map((q) => (q.id === g.id ? next : q)) } } : c;
    });
  };
  const last = useRef(0); // when a finger or mouse last let go of a handle
  /** screen readers send a click without a pointer gesture */
  const alone = (f: () => void) => () => { if (Date.now() - last.current > 600) f(); };
  const up = () => {
    const g = grip.current;
    last.current = Date.now();
    grip.current = null;
    setBusy(null);
    if (!g) return;
    const i = s.items.find((q) => q.id === g.id), f = s.room.fixed.find((q) => q.id === g.id);
    if (!g.moved) {
      // a tap on the round arrow is a quarter turn
      if (g.mode === "turn" && i) quarter(i);
      if (g.mode === "turn" && f) setFixed(f.id, { flip: !f.flip });
      return;
    }
    keep(g.before);
    if (g.id === "cut") {
      const [n, m] = settled({ ...s, room: g.before.room }, { ...g.before.room, notch: s.room.notch }, true);
      set(n);
      return setSay(m || "Room shape changed.");
    }
    if (f) {
      const [n, m] = settled({ ...s, room: g.before.room }, s.room);
      set(n);
      setSay(m || `${FIXED_NAMES[f.kind]} ${g.mode === "size" ? "resized" : "moved"}.`);
    } else if (i) {
      // a chair pulled away from its table stands on its own
      const t = i.of && s.items.find((q) => q.id === i.of);
      if (t && !hit(solids(i)[0], solids(t)[0], 10)) set({ ...s, items: s.items.map((q) => (q.id === i.id ? { ...q, of: undefined } : q.id === t.id ? { ...q, seats: s.items.filter((c) => c.of === t.id).length - 1 } : q)) });
      else set({ ...s });
      setSay(g.mode === "turn" ? `${NAMES[i.kind]} turned.` : g.mode === "size" ? `${NAMES[i.kind]}: ${sizeText(i, u)}.` : `${NAMES[i.kind]} moved.`);
    }
    track("planner_drag", { piece: g.id.replace(/\d+$/, ""), how: g.mode });
  };
  // a handle that vanished mid-drag never tells us it was let go
  const drop = useRef(up);
  drop.current = up;
  useEffect(() => {
    const end = () => setTimeout(() => { if (grip.current) drop.current(); }, 60);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => { window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end); };
  }, []);
  const hold = (id: string, mode: Mode = "move") => ({ onPointerDown: (e: PointerEvent<SVGGElement>) => down(e, id, mode), onPointerMove: move, onLostPointerCapture: up, style: { touchAction: "none" as const } });

  const keys = (e: KeyboardEvent, id: string, mode: Mode = "move") => {
    const i = s.items.find((q) => q.id === id), f = s.room.fixed.find((q) => q.id === id);
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (mode === "turn" && i) return quarter(i);
      if (mode === "turn" && f) return setFixed(id, { flip: !f.flip });
      return setSel(id);
    }
    if (grip.current) return;
    if (e.key === "Escape") return setSel(null);
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); return remove(id); }
    if (mode === "move" && i && e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey && !e.altKey) return quarter(i);
    const d = ({ ArrowUp: [0, -2], ArrowDown: [0, 2], ArrowLeft: [-2, 0], ArrowRight: [2, 0] } as Record<string, [number, number]>)[e.key];
    if (!d) return;
    e.preventDefault();
    setSel(id);
    if (i) {
      if (mode === "turn") return edit(id, { rot: turn(i.rot, (d[0] || d[1]) > 0 ? 5 : -5), turned: true });
      if (mode === "size") { keep(s); return set(change(s, id, stretch(s.room, i, d[0], d[1], true))); }
      return edit(id, { x: i.x + d[0], y: i.y + d[1] });
    }
    if (!f) return;
    const next = mode === "size" ? stretchFixed(s.room, f, d[0], d[1]) : FREE.includes(f.kind) ? clampFixed(s.room, { ...f, x: f.x + d[0], y: f.y + d[1] }) : settle(s.room, { ...f, pos: f.pos + (f.side === "n" || f.side === "s" ? d[0] : d[1]) });
    if (!next) return;
    const by = f.side === "n" || f.side === "s" ? d[0] : d[1];
    if (mode === "move" && !FREE.includes(f.kind) && by && Math.abs(next.pos - f.pos) < 0.5) {
      // the end of this piece of wall: go on along the next one that looks the same way
      const g = segs(s.room, f.side).filter((q) => (by > 0 ? q.a > f.pos : q.b < f.pos + f.len)).sort((a, b) => (by > 0 ? a.a - b.a : b.b - a.b))[0];
      const far = g && settle(s.room, { ...f, pos: by > 0 ? g.a : g.b - f.len });
      if (far) return setFixed(id, far);
    }
    setFixed(id, next);
  };

  // ---- what is drawn ----
  const pal = PALETTES.find((p) => p.id === s.palette)!;
  const notes = useMemo(() => check(s.room, s.items), [s.room, s.items]);
  const lines = useMemo(() => measures(s.items), [s.items]);
  const flagged = new Set(notes.filter((n) => n.level === "bad").flatMap((n) => n.ids)), tight = notes.find((n) => n.level === "tight")?.text;
  const item = s.items.find((i) => i.id === sel), fixed = s.room.fixed.find((f) => f.id === sel);
  // inches per screen pixel, with 34 px of air around the room for sizes and handles
  const k = Math.max(s.room.w / Math.max(60, view.w - 68), s.room.h / Math.max(60, view.h - 68));
  const pad = (side: Side) => Math.max(34 * k, ...s.room.fixed.filter((f) => f.kind === "door" && f.out && f.side === side).map((f) => f.len + 6 * k));
  const [pn, pe, ps, pw] = (["n", "e", "s", "w"] as Side[]).map(pad);
  const vb = { x: -pw, y: -pn, w: s.room.w + pw + pe, h: s.room.h + pn + ps };
  const px = Math.max(vb.w / view.w, vb.h / view.h); // the real scale, doors that open outward included
  const drawn = [...s.items].sort((a, b) => order(a) - order(b));
  /** keeps a handle on the picture */
  const seenAt = (x: number, y: number): [number, number] => {
    const mx = (view.w * px - vb.w) / 2, my = (view.h * px - vb.h) / 2, r = 17 * px;
    return [Math.max(vb.x - mx + r, Math.min(vb.x + vb.w + mx - r, x)), Math.max(vb.y - my + r, Math.min(vb.y + vb.h + my - r, y))];
  };

  const share = async () => {
    const url = `${location.origin}${location.pathname}#p=${enc(s)}`;
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); setSay("Link copied."); } catch { location.hash = `p=${enc(s)}`; setSay("The link to this plan is now in the address bar."); }
    track("planner_share", { room_type: s.type });
  };

  const openShare = async () => {
    setSel(null);
    setSharing(true);
    toPanel();
    setPicture(null);
    const live = rows.filter((r) => r.p?.image);
    try {
      // the plan is drawn again without a tapped piece before it is copied
      await new Promise((ok) => setTimeout(ok, 60));
      const blob = await planPicture(svg.current!, `My ${ROOM_TYPES[s.type].label.toLowerCase()} plan`, `${u.dims(s.room.w / 12, s.room.h / 12)}, ${pal.name.toLowerCase()}`, live.map((r) => ({ src: r.p!.image!, label: NAMES[r.i.kind] })));
      if (blob) setPicture({ url: URL.createObjectURL(blob), file: new File([blob], "my-room-plan.png", { type: "image/png" }) });
      else setSay("The picture could not be made in this browser. Copy the link instead.");
    } catch { setSay("The picture could not be made in this browser. Copy the link instead."); }
    track("planner_picture", { room_type: s.type });
  };
  const send = async () => { try { await navigator.share({ files: [picture!.file] }); } catch {} };

  // ---- shopping list: one row per kind, in the order people buy ----
  const ORDER: ItemKind[] = ["sofa", "sectional", "bed", "dining", "desk", "deskchair", "rug", "coffee", "tv", "nightstand", "dresser", "chair", "recliner", "chaise", "ottoman", "side", "lamp", "bookcase", "cabinet", "console", "bench", "seat", "stools", "cart", "mirror", "plant", "petbed"];
  const rows = ORDER.flatMap((kind) => {
    const l = s.items.filter((i) => i.kind === kind), mine = PRODUCTS.find((p) => p.kind === kind && p.asin === s.picks?.[kind] && l.some((i) => fitsSpot(i, p)));
    if (!l.length) return [];
    const i = (mine && l.find((q) => fitsSpot(q, mine))) ?? l[0], fit = piecesFor(i, s.palette, s.look), rest = othersFor(i, s.palette, s.look).length;
    return [{ i, n: l.length, held: l.some((q) => q.pinned), p: mine ?? fit[0] ?? null, more: fit.length + (fixedSize(i) ? 0 : rest) > 1, other: !fit.length && rest > 0 }];
  });
  const has = (k: ItemKind) => !!s.have?.includes(k);
  const buy = rows.filter((r) => r.p && !has(r.i.kind));
  const shown = new Map(rows.map((r) => [r.i.kind, r.p]));
  /** the plan is drawn in the colors of the real pieces */
  const inColor = (i: Item) => { const p = shown.get(i.kind); return p && fitsSpot(i, p) ? dressed(pal, p) : pal; };
  const catalog = [...new Set([...ROOM_TYPES[s.type].wants, ...ROOM_TYPES[s.type].extra])].filter((q) => q !== "stools" || s.room.fixed.some((f) => f.kind === "island"));
  const status = notes.find((n) => n.level === "bad")?.text;
  const inch6 = (n: number) => Math.max(72, Math.min(480, n));

  const handles = () => {
    if (item) {
      const b = box(item), cx = item.x, cy = item.y;
      const hx = Math.max(b.w / 2 + 12 * px, 25 * px), hy = Math.max(b.h / 2 + 12 * px, 25 * px);
      const name = lower(item.kind), [tx, ty] = [cx, cy - hy];
      const text = busy === "turn" ? `${Math.round(item.rot)}°` : item.kind === "rug" ? sizeText(item, u) : item.round ? u.len(item.w) : `${u.len(item.w)} x ${u.len(item.d)}`;
      // the size tag goes above the piece, or below it at the top wall
      const up1 = ty - 24 * px > vb.y ? ty - 14 * px : cy + hy + 14 * px;
      return (
        <>
          <Tag x={cx} y={hx > 62 * px ? cy - hy : up1} px={px} text={text} />
          {!busy && <Handle p={seenAt(cx - hx, cy - hy)} px={px} d={ICON.del} label={`Remove the ${name}`} onClick={() => remove(item.id)} />}
          {!busy && <Handle p={seenAt(cx - hx, cy + hy)} px={px} d={item.pinned ? ICON.lock : ICON.open} on={item.pinned} label={item.pinned ? `Unlock the ${name}` : `Lock the ${name} here`} onClick={() => go({ items: s.items.map((q) => (q.id === item.id ? { ...q, pinned: !q.pinned } : q)) }, item.pinned ? "Unlocked. The next layout can move it." : "Locked. It stays here, whatever you tap.")} />}
          {busy !== "move" && busy !== "size" && <Handle p={seenAt(cx + hx, cy - hy)} px={px} d={ICON.turn} main label={`Turn the ${name}. Tap for a quarter turn, drag for any angle.`} {...hold(item.id, "turn")} onClick={alone(() => quarter(item))} onKeyDown={(e) => keys(e, item.id, "turn")} />}
          {busy !== "move" && busy !== "turn" && <Handle p={seenAt(cx + hx, cy + hy)} px={px} d={ICON.size} main label={`Resize the ${name}. Drag, or use the arrow keys.`} {...hold(item.id, "size")} onKeyDown={(e) => keys(e, item.id, "size")} />}
        </>
      );
    }
    const cut = s.room.notch;
    if (!fixed && tab === "room" && cut) {
      const west = cut.corner.endsWith("w"), north = cut.corner.startsWith("n"), q = cut.slant ? 0.5 : 1;
      const p: [number, number] = [west ? cut.w * q : s.room.w - cut.w * q, north ? cut.h * q : s.room.h - cut.h * q];
      const nudge = (e: KeyboardEvent) => {
        const d = ({ ArrowUp: [0, -2], ArrowDown: [0, 2], ArrowLeft: [-2, 0], ArrowRight: [2, 0] } as Record<string, [number, number]>)[e.key];
        if (!d) return;
        e.preventDefault();
        setRoom({ ...s.room, notch: { ...cut, w: cut.w + (west ? d[0] : -d[0]), h: cut.h + (north ? d[1] : -d[1]) } }, "", true);
      };
      return <Handle p={p} px={px} d="M10 3v14M3 10h14M7.5 5.5 10 3l2.5 2.5M7.5 14.500l2.5 2.500 2.500-2.500" main label="Move this corner of the room. Drag, or use the arrow keys." {...hold("cut")} onKeyDown={nudge} />;
    }
    if (!fixed || busy === "move") return null;
    const name = FIXED_NAMES[fixed.kind].toLowerCase();
    if (FREE.includes(fixed.kind)) {
      const w = fixed.flip ? fixed.depth : fixed.len, h = fixed.flip ? fixed.len : fixed.depth;
      const cx = fixed.x + w / 2, cy = fixed.y + h / 2, hx = Math.max(w / 2 + 12 * px, 25 * px), hy = Math.max(h / 2 + 12 * px, 25 * px);
      return (
        <>
          {!busy && <Handle p={seenAt(cx - hx, cy - hy)} px={px} d={ICON.del} label={`Remove the ${name}`} onClick={() => remove(fixed.id)} />}
          {!busy && <Handle p={seenAt(cx + hx, cy - hy)} px={px} d={ICON.turn} main label={`Turn the ${name}`} onClick={() => setFixed(fixed.id, { flip: !fixed.flip }, `${FIXED_NAMES[fixed.kind]} turned.`)} />}
          <Handle p={seenAt(cx + hx, cy + hy)} px={px} d={ICON.size} main label={`Resize the ${name}. Drag, or use the arrow keys.`} {...hold(fixed.id, "size")} onKeyDown={(e) => keys(e, fixed.id, "size")} />
        </>
      );
    }
    // along the wall: a row of buttons inside the room, and the stretch handle at the end of the opening
    const v = fixed.side === "e" || fixed.side === "w", L = v ? s.room.h : s.room.w, wall = wallAt(s.room, fixed);
    const inn = fixed.kind === "door" && !fixed.out ? fixed.len + 22 * px : fixed.depth + 30 * px;
    const P = (along: number, off: number): [number, number] => {
      const o = fixed.side === "n" || fixed.side === "w" ? wall + off : wall - off;
      return seenAt(v ? o : along, v ? along : o);
    };
    const n = fixed.kind === "door" ? 3 : 1, gap = 44 * px, mid = Math.max(((n - 1) / 2) * gap, Math.min(L - ((n - 1) / 2) * gap, fixed.pos + fixed.len / 2));
    const spot = (q: number) => P(mid + (q - (n - 1) / 2) * gap, inn);
    return (
      <>
        <Tag x={P(mid, 0)[0]} y={P(mid, 0)[1]} px={px} text={u.len(Math.round(fixed.len))} />
        {!busy && <Handle p={spot(0)} px={px} d={ICON.del} label={`Remove the ${name}`} onClick={() => remove(fixed.id)} />}
        {!busy && n > 1 && <Handle p={spot(1)} px={px} d={ICON.hinge} r={v ? 90 : 0} main label="Hinge on the other side" onClick={() => setFixed(fixed.id, { flip: !fixed.flip }, "Hinge is on the other side.")} />}
        {!busy && n > 1 && <Handle p={spot(2)} px={px} d={ICON.inout} r={v ? 90 : 0} main label={fixed.out ? "Open the door into the room" : "Open the door outward"} onClick={() => setFixed(fixed.id, { out: !fixed.out }, fixed.out ? "The door opens into the room." : "The door opens outward, so the space inside is free.")} />}
        <Handle p={P(fixed.pos + fixed.len + 14 * px, 0)} px={px} d={ICON.size} r={v ? 45 : -45} main label={`Change how wide the ${name} is. Drag, or use the arrow keys.`} {...hold(fixed.id, "size")} onKeyDown={(e) => keys(e, fixed.id, "size")} />
      </>
    );
  };

  return (
    <div>
      <div className="mb-3 grid grid-cols-5 gap-1 rounded-2xl border border-line-strong p-1 lg:max-w-[40rem]" role="group" aria-label="Which room">
        {TYPES.map((t) => (
          <button key={t} type="button" aria-pressed={s.type === t} aria-label={ROOM_TYPES[t].label} onClick={() => toType(t)} className={`min-h-11 rounded-xl px-0.5 text-[0.8rem] sm:text-sm font-semibold ${s.type === t ? "bg-ink text-canvas" : "text-ink-2 hover:text-ink"}`}>{ROOM_TYPES[t].tab}</button>
        ))}
      </div>
      <div className="grid gap-3 lg:gap-10 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
        <div className="lg:sticky lg:top-20">
          <div data-print-sheet className="rounded-2xl bg-well text-ink-fixed">
            <div className="print:hidden flex items-center gap-2 px-2 pt-2 sm:px-3 sm:pt-3">
              <button type="button" onClick={surprise} className="min-h-11 px-4 sm:px-5 rounded-btn bg-ink text-canvas font-semibold hover:bg-ink-2">Surprise me</button>
              <button type="button" onClick={shuffle} className={`${onWell} px-3.5`}>New layout</button>
              <button type="button" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo" className={`${onWell} ml-auto grid w-11 place-items-center`}><Icon d={ICON.undo} /></button>
            </div>
            <svg
              ref={svg}
              viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
              className="block w-full h-[43svh] min-h-[18rem] lg:h-[46vh] select-none"
              role="group"
              tabIndex={-1}
              style={{ outline: "none" }}
              aria-label={`Floor plan of a ${ROOM_TYPES[s.type].label.toLowerCase()}, ${u.dims(s.room.w / 12, s.room.h / 12)}. ${s.items.length} pieces of furniture.`}
              onPointerDown={() => { if (!grip.current) setSel(null); }}
            >
              <Shell room={s.room} floor={pal.floor} />
              {drawn.map((i) => {
                const on = i.id === sel, warn = flagged.has(i.id), g = 2 * px;
                return (
                  <g
                    key={i.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${NAMES[i.kind]}, ${sizeText(i, u)}. Arrow keys move it, R turns it, Delete removes it.`}
                    aria-pressed={on}
                    className={`cursor-grab active:cursor-grabbing !outline-none [&:focus-visible>.ring]:opacity-100 ${busy || calm ? "" : "transition-transform duration-300 motion-reduce:transition-none"}`}
                    {...hold(i.id)}
                    onClick={() => setSel(i.id)}
                    style={{ touchAction: i.kind === "rug" && !on ? "auto" : "none", transform: `translate(${i.x}px, ${i.y}px) rotate(${i.rot}deg)` }}
                    onKeyDown={(e) => keys(e, i.id)}
                  >
                    <rect x={-Math.max(i.w / 2 + g, (i.of ? 9 : 18) * px)} y={-Math.max(i.d / 2 + g, (i.of ? 9 : 18) * px)} width={2 * Math.max(i.w / 2 + g, (i.of ? 9 : 18) * px)} height={2 * Math.max(i.d / 2 + g, (i.of ? 9 : 18) * px)} fill="transparent" />
                    <PieceShape item={i} p={inColor(i)} />
                    <rect className={`ring ${on || warn ? "opacity-100" : "opacity-0"}`} x={-i.w / 2 - g} y={-i.d / 2 - g} width={i.w + 2 * g} height={i.d + 2 * g} rx={3 * px} fill="none" stroke={warn ? "var(--warn)" : "var(--accent)"} strokeWidth={2 * px} strokeDasharray={warn ? `${5 * px} ${4 * px}` : undefined} />
                    {i.pinned && !on && <circle cx={i.w / 2 - 3 * px} cy={-i.d / 2 + 3 * px} r={4.5 * px} fill="var(--accent)" stroke="#fff" strokeWidth={1.5 * px} />}
                  </g>
                );
              })}
              {s.room.fixed.map((f) => (
                <g
                  key={f.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${FIXED_NAMES[f.kind]}. Arrow keys move it, Delete removes it.`}
                  aria-pressed={f.id === sel}
                  className="cursor-grab active:cursor-grabbing outline-none focus-visible:outline-2 focus-visible:outline-focus"
                  {...hold(f.id)}
                  onClick={() => setSel(f.id)}
                  onKeyDown={(e) => keys(e, f.id)}
                >
                  {!FREE.includes(f.kind) && <rect {...grab(s.room, f, 17 * px)} fill="transparent" />}
                  <FixedShape room={s.room} f={f} on={f.id === sel} />
                </g>
              ))}
              {!item && !fixed && lines.map((l) => {
                const x = (l.from[0] + l.to[0]) / 2, y = (l.from[1] + l.to[1]) / 2, v = Math.abs(l.from[0] - l.to[0]) < 1;
                const off = l.label === "couch to TV" ? 24 : 0, [a, b] = v ? [off, 0] : [0, off];
                return (
                  <g key={l.label} pointerEvents="none">
                    <path d={`M${l.from[0] + a} ${l.from[1] + b}L${l.to[0] + a} ${l.to[1] + b}`} stroke="var(--ink-fixed)" strokeWidth={1.5 * px} />
                    <Tag x={x + a} y={y + b} px={px} text={u.len(l.len)} />
                  </g>
                );
              })}
              <g fontSize={12.5 * px} fontWeight={600} fill="var(--ink-fixed)" textAnchor="middle" pointerEvents="none">
                <text x={s.room.w / 2} y={-14 * px}>{feet(s.room.w, u)}</text>
                <text transform={`translate(${-15 * px} ${s.room.h / 2}) rotate(-90)`}>{feet(s.room.h, u)}</text>
              </g>
              <g data-ui="">{handles()}</g>
            </svg>
            <div className="flex items-start gap-3 px-3 pb-2.5">
            <p aria-live="polite" className="min-h-11 flex-1 max-w-none text-sm leading-snug">
              {status && !say.startsWith("No free spot") ? <><span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-full bg-warn" />{status}</> : say ? <>{say}{tight && !busy && <span className="block text-ink-fixed/75">{tight}</span>}</> : "Drag a piece to move it. Tap it to turn it, resize it or swap it."}
            </p>
            <button type="button" onClick={openShare} className={`${onWell} print:hidden shrink-0 px-4`}>Share</button>
            </div>
            {rows.some((r) => r.p) && (
              <div className="print:hidden border-t border-ink-fixed/10 px-3 pb-3 pt-1">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold">Real pieces in this plan</h2>
                  <button type="button" onClick={otherSet} className="min-h-11 text-sm font-semibold underline underline-offset-2">Other pieces</button>
                </div>
                <ul ref={strip} className="flex gap-2 overflow-x-auto pb-1">
                  {rows.filter((r) => r.p).map(({ i, p }) => (
                    <li key={i.kind} className="w-[4.5rem] shrink-0">
                      <button type="button" aria-current={item?.kind === i.kind || undefined} onClick={() => { setSharing(false); setSel(i.id); toPanel(); }} aria-label={`${NAMES[i.kind]}: ${p!.name}. Show the link and others that fit.`} className="block w-full text-center">
                        <span className={`grid h-[4.5rem] place-items-center overflow-hidden rounded-xl border bg-white p-1.5 ${item?.kind === i.kind ? "border-accent ring-2 ring-accent" : "border-ink-fixed/20"}`}>
                          {p!.image && <ProductImg src={p!.image} sizes="72px" alt="" className="h-full w-full object-contain" />}
                        </span>
                        <span className="mt-1 block text-xs leading-tight">{NAMES[i.kind]}</span>
                      </button>
                    </li>
                  ))}
                  <li className="w-[4.5rem] shrink-0"><a href="#pieces" className="grid h-[4.5rem] place-items-center rounded-xl border border-ink-fixed/40 p-1 text-center text-xs font-semibold leading-tight">See the full list</a></li>
                </ul>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="grid grid-cols-4 gap-1 rounded-2xl border border-line-strong p-1" role="group" aria-label="Change the room">
            {TABS.map(([t, label, d]) => {
              const on = tab === t && !item && !fixed && !sharing;
              return (
                <button key={t} type="button" aria-pressed={on} onClick={() => { setSel(null); setSharing(false); setTab(t); }} className={`grid min-h-13 place-items-center content-center gap-1 rounded-xl px-1 text-center text-xs font-semibold leading-tight ${on ? "bg-ink text-canvas" : "text-ink-2 hover:text-ink"}`}>
                  <Icon d={d} />{label}
                </button>
              );
            })}
          </div>

          <div ref={panel} className="mt-3 scroll-mt-20">
            {!item && !fixed && sharing && (
              <div>
                <Head title="Share your plan" detail="" onClose={() => setSharing(false)} />
                <p className="mt-1 text-sm text-ink-2">Ask a friend which layout they would pick. The picture is made on your device.</p>
                <div className="mt-3 grid min-h-52 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2">
                  {/* a picture made in the browser, so no next/image */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {picture ? <img src={picture.url} alt="Your plan with the real pieces under it" className="block w-full max-w-72" /> : <span className="p-6 text-sm text-ink-2">Making the picture</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {picture && typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [picture.file] }) && <button type="button" onClick={send} className={chip(true)}>Send picture</button>}
                  {picture && <a href={picture.url} download="my-room-plan.png" className={`${tool} inline-flex items-center`}>Save picture</a>}
                  <button type="button" onClick={share} className={tool}>{copied ? "Copied" : "Copy link"}</button>
                  <button type="button" onClick={() => window.print()} className={`${tool} hidden sm:inline-block`}>Print</button>
                </div>
                {picture && <p className="mt-2 text-sm text-ink-2">If saving does not start, press and hold the picture. The link opens this same plan, ready to change.</p>}
              </div>
            )}
            {item && (
              <div key={item.id}>
                <Head title={NAMES[item.kind]} detail={sizeText(item, u)} onClose={() => setSel(null)} />
                {(item.kind === "dining" || item.kind === "desk") && (
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-sm text-ink-2">Chairs</span>
                    <Step value={String(s.items.filter((q) => q.of === item.id).length)} what="chair" onStep={(by) => chairs(item, by)} />
                  </div>
                )}
                {item.kind === "other" && (
                  <div className="mt-2 grid grid-flow-col grid-rows-2 auto-cols-[5rem] gap-2 overflow-x-auto pb-2" role="group" aria-label="Shape">
                    {LOOKS.map((q) => {
                      const kind = q.as && Object.hasOwn(LIMITS, q.as) ? (q.as as ItemKind) : null, z = kind ? sizeOf(kind) : { w: 40, d: q.round ? 40 : q.as === "l" ? 40 : 26, round: q.round }, m = Math.max(z.w, z.d) * 1.15;
                      const on = item.as === q.as && (!!q.as || !!item.round === !!q.round);
                      return (
                        <button key={q.name} type="button" aria-pressed={on} onClick={() => wear(item, q)} className={`grid min-h-20 place-items-center content-center gap-1 rounded-xl border px-1 text-center text-xs font-medium leading-tight ${on ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-ink-2 hover:text-ink"}`}>
                          <span className="grid h-10 w-12 place-items-center rounded-md bg-[#dde3e1]"><svg viewBox={`${-m / 2} ${-m / 2} ${m} ${m}`} className="h-9 w-9" aria-hidden="true"><PieceShape item={{ kind: "other", ...z, as: q.as }} p={pal} /></svg></span>
                          {q.name}
                        </button>
                      );
                    })}
                  </div>
                )}
                {item.kind === "other" && (item.as === "l" || item.as === "sectional") && <button type="button" onClick={() => edit(item.id, { flip: !item.flip }, "The short side is on the other end.")} className={`${tool} mt-2`}>Flip the L</button>}
                {(SIZES[item.kind] || item.kind === "sectional") && (
                  <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="group" aria-label={`${NAMES[item.kind]} size`}>
                    {(SIZES[item.kind] ?? []).map((z) => {
                      const on = Math.abs(item.w - z.w) < 1 && Math.abs(item.d - z.d) < 1 && !!item.round === !!z.round;
                      return <button key={z.id} type="button" aria-pressed={on} onClick={() => edit(item.id, resized(item, z), `${NAMES[item.kind]}: ${sizeText({ ...item, ...z }, u)}.`)} className={`${chip(on)} shrink-0`}>{z.label}</button>;
                    })}
                    {item.kind === "sectional" && <button type="button" onClick={() => edit(item.id, { flip: !item.flip }, "The long seat is on the other side.")} className={`${tool} shrink-0`}>Flip long seat</button>}
                  </div>
                )}
                <Suggestions key={item.id} fit={piecesFor(item, s.palette, s.look)} rest={othersFor(item, s.palette, s.look)} palette={pal} chosen={shown.get(item.kind)?.asin} onChoose={(p) => choose(item, p)} />
                <details className="mt-2">
                  <summary className="cursor-pointer py-2 text-sm font-medium text-ink">Type an exact size</summary>
                  <div className="mt-1 grid grid-cols-2 gap-3">
                    <NumberField label={item.round ? "Across" : "Width"} kind="in" units={u} value={item.w} min={limitsOf(item)[0]} max={limitsOf(item)[1]} onChange={(w) => edit(item.id, { w: Math.round(w), ...(item.round ? { d: Math.round(w) } : {}), sized: true })} />
                    {!item.round && <NumberField label="Depth" kind="in" units={u} value={item.d} min={limitsOf(item)[2]} max={limitsOf(item)[3]} onChange={(d) => edit(item.id, { d: Math.round(d), sized: true })} />}
                  </div>
                </details>
              </div>
            )}
            {fixed && (
              <div key={fixed.id}>
                <Head title={FIXED_NAMES[fixed.kind]} detail={`${u.len(Math.round(fixed.len))} ${fixed.depth ? `wide, ${u.len(fixed.depth)} deep` : "wide"}`} onClose={() => setSel(null)} />
                <p className="mt-1 text-sm text-ink-2">{FREE.includes(fixed.kind) ? "Drag it to its place in the room." : "Drag it along the wall, or onto another wall. It never covers another door or window."}</p>
                {fixed.kind === "door" && (
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="How the door opens">
                    <button type="button" aria-pressed={!fixed.out} onClick={() => fixed.out && setFixed(fixed.id, { out: false }, "The door opens into the room.")} className={chip(!fixed.out)}>Opens in</button>
                    <button type="button" aria-pressed={!!fixed.out} onClick={() => !fixed.out && setFixed(fixed.id, { out: true }, "The door opens outward, so the space inside is free.")} className={chip(!!fixed.out)}>Opens out</button>
                  </div>
                )}
                <details className="mt-2">
                  <summary className="cursor-pointer py-2 text-sm font-medium text-ink">Type an exact size</summary>
                  <div className="mt-1 grid grid-cols-2 gap-3">
                    <NumberField label="Width" kind="in" units={u} value={Math.round(fixed.len)} min={FIXED_SIZE[fixed.kind].min} max={FIXED_SIZE[fixed.kind].max} onChange={(len) => setFixed(fixed.id, { len: Math.round(len) })} />
                    {fixed.depth > 0 && <NumberField label="Depth" kind="in" units={u} value={fixed.depth} min={4} max={96} onChange={(depth) => setFixed(fixed.id, { depth: Math.round(depth) })} />}
                  </div>
                </details>
              </div>
            )}
            {!item && !fixed && !sharing && tab === "add" && (
              <Tiles>
                {catalog.map((q) => {
                  const z = sizeOf(q, q === "dining" ? "r42" : undefined), n = s.items.filter((i) => i.kind === q).length, m = Math.max(z.w, z.d) + 8;
                  return (
                    <Tile key={q} label={NAMES[q]} n={n} onClick={() => add(q)}>
                      <svg viewBox={`${-m / 2} ${-m / 2} ${m} ${m}`} className="h-12 w-12" aria-hidden="true"><PieceShape item={{ kind: q, ...z }} p={pal} /></svg>
                    </Tile>
                  );
                })}
              </Tiles>
            )}
            {!item && !fixed && !sharing && tab === "fixed" && (
              <Tiles>
                {(["door", "window", "opening", "closet", "fireplace", "counter", "island", "radiator", "stairs", "column"] as FixedKind[]).map((q) => {
                  const z = FIXED_SIZE[q], m = Math.max(z.len, z.depth) + 12, bare: Room = { w: z.len + 12, h: m, notch: null, fixed: [] };
                  return (
                    <Tile key={q} label={FIXED_NAMES[q]} n={s.room.fixed.filter((f) => f.kind === q).length} onClick={() => addFixed(q)}>
                      <svg viewBox={`${(bare.w - m) / 2} ${z.depth || q === "door" ? -6 : -m / 2} ${m} ${m}`} className="h-12 w-12 rounded-lg bg-[#f4efe6] text-[#2b2622]" aria-hidden="true">
                        {!z.depth && <path d={`M0 -2.5H6M${z.len + 6} -2.5h6`} stroke="currentColor" strokeWidth={5} />}
                        <FixedShape room={bare} f={{ ...fx("t", q, "n", 6), x: 6, y: m / 2 - z.depth / 2 - 6 }} on={false} />
                      </svg>
                    </Tile>
                  );
                })}
              </Tiles>
            )}
            {!item && !fixed && !sharing && tab === "room" && (
              <div>
                <div className="grid grid-cols-2 gap-x-3">
                  <div className="grid justify-items-start gap-1"><span className="text-sm text-ink-2">Width</span><Step value={feet(s.room.w, u)} what="6 inches of width" onStep={(by) => setRoom({ ...s.room, w: inch6(s.room.w + by * 6) }, "", true)} /></div>
                  <div className="grid justify-items-start gap-1"><span className="text-sm text-ink-2">Length</span><Step value={feet(s.room.h, u)} what="6 inches of length" onStep={(by) => setRoom({ ...s.room, h: inch6(s.room.h + by * 6) }, "", true)} /></div>
                </div>
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Common room sizes">
                  {ROOM_TYPES[s.type].sizes.map(([w, h], n) => [PRESETS[n], w, h] as const).map(([name, w, h]) => <button key={name} type="button" aria-pressed={s.room.w === w && s.room.h === h} onClick={() => setRoom({ ...s.room, w, h }, "", true)} className={`${chip(s.room.w === w && s.room.h === h)} shrink-0`}>{name}, {u.dims(w / 12, h / 12)}</button>)}
                </div>
                <div className="mt-3 grid grid-cols-5 gap-2" role="group" aria-label="Room shape">
                  {SHAPES.map(({ name, cut }) => {
                    const on = shapeOf(s.room.notch) === name, r: Room = { w: 100, h: 100, notch: null, fixed: [] };
                    if (cut) r.notch = { ...cut(r), ...(on && s.room.notch ? { corner: s.room.notch.corner } : {}) };
                    return (
                      <button key={name} type="button" aria-pressed={on} onClick={() => !on && setRoom({ ...s.room, notch: cut ? cut(s.room) : null }, cut ? "Drag the round handle to move that corner." : "", true)}
                        className={`grid min-h-16 place-items-center content-center gap-1 rounded-xl border text-center text-xs font-medium leading-tight ${on ? "bg-ink text-canvas border-ink" : "border-line-strong text-ink-2 hover:text-ink"}`}>
                        <svg viewBox="-8 -8 116 116" className="h-6 w-6" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth={9} strokeLinejoin="round" d={`M${outline(r).map((q) => q.join(" ")).join("L")}Z`} /></svg>
                        {name}
                      </button>
                    );
                  })}
                </div>
                {s.room.notch && <button type="button" onClick={() => setRoom({ ...s.room, notch: turnCut(s.room.notch!) }, "The shape is turned.", true)} className={`${tool} mt-2 inline-flex items-center gap-2`}><Icon d={ICON.turn} />Turn the shape</button>}
                <details className="mt-2" >
                  <summary className="cursor-pointer py-2 text-sm font-medium text-ink">Type exact sizes</summary>
                  <div className="mb-3"><UnitToggle units={u} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <NumberField label="Width" kind="ft" units={u} step={0.5} value={s.room.w / 12} min={6} max={40} onChange={(n) => setRoom({ ...s.room, w: Math.round(n * 12) }, "", true)} />
                    <NumberField label="Length" kind="ft" units={u} step={0.5} value={s.room.h / 12} min={6} max={40} onChange={(n) => setRoom({ ...s.room, h: Math.round(n * 12) }, "", true)} />
                    {s.room.notch && <NumberField label="Corner width" kind="ft" units={u} step={0.5} value={s.room.notch.w / 12} min={0.5} max={Math.floor(s.room.w / 12) - 4} onChange={(n) => setRoom({ ...s.room, notch: { ...s.room.notch!, w: Math.round(n * 12) } }, "", true)} />}
                    {s.room.notch && <NumberField label="Corner length" kind="ft" units={u} step={0.5} value={s.room.notch.h / 12} min={0.5} max={Math.floor(s.room.h / 12) - 4} onChange={(n) => setRoom({ ...s.room, notch: { ...s.room.notch!, h: Math.round(n * 12) } }, "", true)} />}
                  </div>
                </details>
              </div>
            )}
            {!item && !fixed && !sharing && tab === "colors" && (
              <div className="grid grid-flow-col auto-cols-[6.750rem] gap-2 overflow-x-auto p-1 pb-2 sm:grid-flow-row sm:grid-cols-3 sm:auto-cols-auto" role="group" aria-label="Color palette">
                {PALETTES.map((p) => (
                  <button key={p.id} type="button" aria-pressed={p.id === s.palette} onClick={() => { if (p.id === s.palette) return; keep(s); set(refit({ ...s, palette: p.id, look: 0, picks: held() })); setSay(`${p.name}.`); track("planner_palette", { palette: p.id }); }}
                    className={`rounded-xl border p-2 text-left ${p.id === s.palette ? "border-accent bg-accent-soft ring-2 ring-accent" : "border-line-strong"}`}>
                    <svg viewBox="-62 -46 124 84" className="block w-full rounded-md" style={{ background: p.floor }} aria-hidden="true">
                      <PieceShape item={{ kind: "rug", w: 104, d: 60 }} p={p} />
                      <g transform="translate(-6 -24)"><PieceShape item={{ kind: "sofa", w: 76, d: 34 }} p={p} /></g>
                      <g transform="translate(-6 14)"><PieceShape item={{ kind: "coffee", w: 26, d: 26, round: true }} p={p} /></g>
                      <g transform="translate(42 12) rotate(90)"><PieceShape item={{ kind: "chair", w: 28, d: 28 }} p={p} /></g>
                    </svg>
                    <span className="mt-1.5 block text-xs sm:text-sm font-medium leading-tight text-ink">{p.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {(notes.length > 0 || s.left.length > 0) && (
            <div className="mt-5 border-t border-line pt-4 text-sm leading-relaxed">
              <ul className="space-y-1.5">
                {notes.slice(0, 5).map((n) => <li key={n.text + n.ids.join()} className="flex gap-2 text-ink"><span aria-hidden="true" className="mt-[0.45rem] h-2 w-2 shrink-0 rounded-full bg-warn" />{n.text}</li>)}
              </ul>
              {s.left.length > 0 && <p className="mt-2 text-ink-2">Left out, no good spot: {s.left.map((q) => lower(q)).join(", ")}.</p>}
            </div>
          )}
        </div>
      </div>

      <section data-print-sheet className="mt-14">
        <h2 id="pieces" className="scroll-mt-24 font-display text-2xl sm:text-3xl text-ink">Pieces that fit this plan</h2>
        <p className="mt-2 max-w-[40rem] text-ink-2">The same pieces as in the plan above. Swap one here and the plan changes with it.</p>
        <p className="mt-3 text-xs text-muted"><strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases. <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a></p>
        <ul className="mt-5 border-t border-line divide-y divide-line">
          {rows.map(({ i, n, p, more, other }) => (
            <li key={i.kind} className="grid grid-cols-[4.5rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_minmax(0,1fr)_auto] gap-x-4 gap-y-3 py-4 sm:items-center">
              <div className="grid h-[4.5rem] w-[4.5rem] place-items-center overflow-hidden rounded-xl border border-line bg-white p-1.5">
                {p?.image
                  ? <ProductImg src={p.image} sizes="72px" alt={p.name} className="h-full w-full object-contain" />
                  : <svg viewBox={`${-Math.max(i.w, i.d) / 2 - 8} ${-Math.max(i.w, i.d) / 2 - 8} ${Math.max(i.w, i.d) + 16} ${Math.max(i.w, i.d) + 16}`} className="h-full w-full" aria-hidden="true"><PieceShape item={i} p={pal} /></svg>}
              </div>
              <div>
                <h3 className="font-medium text-ink">{NAMES[i.kind]}{n > 1 ? `, ${n} of them` : ""}</h3>
                <p className="text-sm text-ink-2">Space in the plan: {sizeText(i, u)}</p>
                {p && <p className="mt-1 text-sm text-ink">{p.name} <span className="text-ink-2">({p.facts}){otherSizePhoto(p) ? p.kind === "rug" ? " Photo: another size." : " Photo: the queen size." : ""}</span>{sets(n, p) > 1 ? <span className="font-medium"> · get {sets(n, p)}</span> : null}</p>}
                {!p && <p className="mt-1 text-sm text-ink-2">We have no pick in this size and color yet.</p>}
                {!p && other && <button type="button" onClick={() => { setSel(i.id); svg.current?.scrollIntoView({ block: "center" }); }} className="min-h-11 text-sm font-medium text-ink underline underline-offset-2">See other sizes</button>}
                {p && <div className="print:hidden flex flex-wrap gap-x-5">
                  {more && !has(i.kind) && <button type="button" onClick={() => swap(i, p)} aria-label={`Swap the ${lower(i.kind)} for another one`} className="min-h-11 text-sm font-medium text-ink underline underline-offset-2">Swap</button>}
                  <button type="button" aria-label={has(i.kind) ? `Put the ${lower(i.kind)} back on the list` : `I have one already: ${lower(i.kind)}`} onClick={() => go({ have: has(i.kind) ? s.have!.filter((q) => q !== i.kind) : [...(s.have ?? []), i.kind] })} className="min-h-11 text-sm font-medium text-ink underline underline-offset-2">{has(i.kind) ? "Put it back on the list" : "I have one"}</button>
                </div>}
              </div>
              {p && !has(i.kind) && (
                <a href={productUrl(p.asin)} target="_blank" rel="noopener noreferrer nofollow sponsored" data-cta="planner_piece"
                  className="col-span-2 sm:col-span-1 inline-flex min-h-11 items-center justify-center rounded-btn border border-accent px-5 text-sm font-semibold text-accent hover:bg-accent hover:text-accent-ink">See it on Amazon</a>
              )}
            </li>
          ))}
        </ul>
        {buy.length > 1 && (
          <div className="print:hidden mt-6">
            <a href={cartUrl(buy.map((r) => r.p!.asin), buy.map((r) => sets(r.n, r.p!)))} target="_blank" rel="noopener noreferrer nofollow sponsored" data-cta="planner_cart"
              className="inline-flex min-h-12 items-center rounded-btn bg-accent px-6 font-semibold text-accent-ink hover:bg-accent-hover">Add these {buy.length} to my Amazon cart</a>
            <p className="mt-2 text-sm text-ink-2">As many of each as in your plan, without the ones you already have.</p>
          </div>
        )}
      </section>
      <PlannerFinish palette={s.palette} name={pal.name} type={s.type} seat={s.items.some((i) => ["chair", "recliner"].includes(i.kind))} />
    </div>
  );
}

/** how many to order: some come as a set of 2 */
const sets = (n: number, p: PlannerProduct) => Math.ceil(n / (/set of 2/i.test(p.name + p.facts) ? 2 : 1));
/** rugs at the bottom, then tables and seats, then small things on top so they can be grabbed */
const order = (i: Item) => (i.kind === "rug" ? 0 : i.of ? 1 : ["side", "lamp", "plant", "seat", "deskchair", "ottoman"].includes(i.kind) ? 3 : 2);

function Tag({ x, y, px, text }: { x: number; y: number; px: number; text: string }) {
  const w = (text.length * 6.7 + 12) * px;
  return (
    <g pointerEvents="none">
      <rect x={x - w / 2} y={y - 9 * px} width={w} height={18 * px} rx={5 * px} fill="#fff" stroke="var(--ink-fixed)" strokeOpacity={0.25} strokeWidth={px} />
      <text x={x} y={y + 4.3 * px} textAnchor="middle" fontSize={12 * px} fontWeight={600} fill="var(--ink-fixed)">{text}</text>
    </g>
  );
}

type HandleProps = { p: [number, number]; px: number; d: string; label: string; r?: number; main?: boolean; on?: boolean; onClick?: () => void } & Partial<Record<"onPointerDown" | "onPointerMove" | "onLostPointerCapture", (e: PointerEvent<SVGGElement>) => void>> & { onKeyDown?: (e: KeyboardEvent) => void; style?: object };
/** a round button on the plan: 32 px to look at, 44 px to touch */
function Handle({ p, px, d, label, r = 0, main, on, onClick, onPointerDown, onKeyDown, ...rest }: HandleProps) {
  return (
    <g role="button" tabIndex={0} aria-label={label} transform={`translate(${p[0]} ${p[1]}) scale(${px})`} className="cursor-pointer text-ink-fixed !outline-none [&:focus-visible>.dot]:stroke-[4]"
      onPointerDown={onPointerDown ?? ((e) => e.stopPropagation())}
      onClick={onClick}
      onKeyDown={onKeyDown ?? ((e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick?.(); } })}
      {...rest}>
      <title>{label}</title>
      <circle r={22} fill="transparent" />
      <circle className="dot" r={15.5} fill={main || on ? "var(--accent)" : "#fff"} stroke={main || on ? "#fff" : "var(--ink-fixed)"} strokeWidth={1.5} />
      <g transform={`rotate(${r}) translate(-9 -9) scale(0.9)`}><path d={d} fill="none" stroke={main || on ? "var(--accent-ink)" : "currentColor"} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" /></g>
    </g>
  );
}

const Head = ({ title, detail, onClose }: { title: string; detail: string; onClose: () => void }) => (
  <div className="flex items-center gap-3">
    <h2 className="font-display text-xl text-ink">{title}</h2>
    <span className="text-sm text-ink-2">{detail}</span>
    <button type="button" onClick={onClose} className="ml-auto min-h-11 px-2 text-sm font-semibold text-ink underline underline-offset-2">Done</button>
  </div>
);
const Step = ({ value, what, onStep }: { value: string; what: string; onStep: (by: number) => void }) => (
  <span className="inline-flex items-center rounded-full border border-line-strong">
    <button type="button" aria-label={`Less: ${what}`} onClick={() => onStep(-1)} className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-surface-2"><Icon d="M5 10h10" /></button>
    <span aria-live="polite" className="min-w-14 text-center text-sm font-semibold text-ink">{value}</span>
    <button type="button" aria-label={`More: ${what}`} onClick={() => onStep(1)} className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-surface-2"><Icon d="M10 5v10M5 10h10" /></button>
  </span>
);
/** one row to swipe on a phone, a plain grid beside the plan on a computer */
const Tiles = ({ children }: { children: ReactNode }) => <div className="grid grid-flow-col grid-rows-2 auto-cols-[5.250rem] gap-2 overflow-x-auto pb-2 lg:grid-rows-none lg:grid-flow-row lg:grid-cols-4 lg:auto-cols-auto">{children}</div>;
const Tile = ({ label, n, onClick, children }: { label: string; n: number; onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} aria-label={`Add: ${label}${n ? `, ${n} in the room` : ""}`} className="relative grid min-h-[5.5rem] place-items-center content-center gap-1 rounded-xl border border-line-strong bg-surface p-1 text-center text-xs font-medium leading-tight text-ink hover:border-accent">
    {children}{label}
    {n > 0 && <span aria-hidden="true" className="absolute right-1.5 top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-surface-2 px-1 text-[0.7rem] font-semibold text-ink">{n}</span>}
  </button>
);

/** real pieces for the tapped piece, in the chosen colors: first the ones that fit its spot, then other sizes */
function Suggestions({ fit, rest, palette, chosen, onChoose }: { fit: PlannerProduct[]; rest: PlannerProduct[]; palette: Palette; chosen?: string; onChoose: (p: PlannerProduct) => void }) {
  const [all, setAll] = useState("");
  if (!fit.length && !rest.length) return null;
  // every photo shows once; only the piece in the plan also lists its other sizes, first in the second row
  const mine = [...fit, ...rest].find((p) => p.asin === chosen), size = mine ? Math.max(mine.w, mine.d) : fit.length ? Math.max(fit[0].w, fit[0].d) : 0;
  const near = oneSizeEach(fit, size, chosen), shown = new Set(near.map((p) => p.image)), same = (p: PlannerProduct) => !!mine?.image && p.image === mine.image;
  const more = [...[...fit, ...rest].filter((p) => same(p) && !near.includes(p)), ...oneSizeEach(rest.filter((p) => !same(p) && !(p.image && shown.has(p.image))), size)];
  const top = [...near].sort((a, b) => Number(b.asin === chosen) - Number(a.asin === chosen));
  const card = (p: PlannerProduct) => {
    const on = p.asin === chosen;
    return (
      <li key={p.asin} className="flex w-32 shrink-0 snap-start flex-col">
        <a href={productUrl(p.asin)} target="_blank" rel="noopener noreferrer nofollow sponsored" data-cta="planner_suggestion" className="group block">
          <span className={`grid h-32 place-items-center overflow-hidden rounded-xl border bg-white p-2 ${on ? "border-accent ring-2 ring-accent" : "border-line"}`}>
            {p.image ? <ProductImg src={p.image} sizes="128px" alt="" className="h-full w-full object-contain" /> : <span className="grid justify-items-center gap-1.5 text-center text-xs text-[#5b6468]"><svg viewBox={`${-Math.max(p.w, p.d) / 2 - 6} ${-Math.max(p.w, p.d) / 2 - 6} ${Math.max(p.w, p.d) + 12} ${Math.max(p.w, p.d) + 12}`} className="h-20 w-20" aria-hidden="true"><PieceShape item={p} p={palette} /></svg>Photo on Amazon</span>}
          </span>
          <span className="mt-2 block text-sm font-medium leading-snug text-ink">{p.name}</span>
          <span className="block text-xs text-ink-2">{p.facts}{otherSizePhoto(p) ? (p.kind === "bed" ? ". Photo: the queen size." : ". Photo: another size.") : ""}</span>
          <span className="mt-1 block text-sm font-semibold text-ink underline underline-offset-2 group-hover:text-accent">See it on Amazon</span>
        </a>
        <button type="button" aria-pressed={on} aria-label={`${on ? "In your plan" : "Use this one"}: ${p.name}`} onClick={() => !on && onChoose(p)} className={`${chip(on)} mt-2 w-full !px-1`}>{on ? "In your plan" : "Use this one"}</button>
      </li>
    );
  };
  const row = "mt-2 flex snap-x gap-3 overflow-x-auto pb-2";
  // ten photos at first, the rest on request, so the page stays light on a phone
  const strip = (id: string, list: PlannerProduct[]) => (
    <ul className={row}>
      {(all.includes(id) ? list : list.slice(0, 10)).map(card)}
      {list.length > 10 && !all.includes(id) && <li className="flex w-32 shrink-0 snap-start"><button type="button" onClick={() => setAll(all + id)} className="grid h-32 w-full place-items-center rounded-xl border border-line-strong bg-surface p-2 text-center text-sm font-semibold text-ink hover:border-accent">Show more like these</button></li>}
    </ul>
  );
  return (
    <div className="mt-3">
      <p className="mb-2 text-xs text-muted"><strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.</p>
      {fit.length > 0 && <><p className="text-sm text-ink-2">About this size, and they go with {palette.name.toLowerCase()}:</p>{strip("f", top)}</>}
      {more.length > 0 && <><p className="mt-2 text-sm text-ink-2">Other sizes and shapes. Choose one and the plan takes its size:</p>{strip("r", more)}</>}
    </div>
  );
}

const feet = (inches: number, u: Units) => {
  if (u.metric) return u.ft(inches / 12);
  const f = Math.floor(inches / 12), r = Math.round(inches - f * 12);
  return r ? `${f}' ${r}"` : `${f}'`;
};

/** a chair goes along when its table moves or turns */
function ride(q: Item, from: Item, to: Item): Item {
  const a = ((to.rot - from.rot) * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
  return { ...q, x: to.x + (q.x - from.x) * c - (q.y - from.y) * n, y: to.y + (q.x - from.x) * n + (q.y - from.y) * c, rot: turn(q.rot, to.rot - from.rot) };
}
function around(l: Item[]) {
  const b = l.map(box);
  return { x0: Math.min(...b.map((r) => r.x)), y0: Math.min(...b.map((r) => r.y)), x1: Math.max(...b.map((r) => r.x + r.w)), y1: Math.max(...b.map((r) => r.y + r.h)) };
}
/** keeps a piece inside the walls */
function inRoom(room: Room, i: Item): Item {
  const b = box(i);
  return { ...i, x: b.w >= room.w ? room.w / 2 : Math.max(b.w / 2, Math.min(room.w - b.w / 2, i.x)), y: b.h >= room.h ? room.h / 2 : Math.max(b.h / 2, Math.min(room.h - b.h / 2, i.y)) };
}
/** pieces that stand with their back to a wall turn with it when they are dragged there, unless the visitor chose the angle */
const BACKED: ItemKind[] = ["sofa", "sectional", "tv", "bookcase", "console", "dresser", "bed", "desk", "bench", "cabinet", "piano", "cart", "mirror"];
/** another size for a piece; furniture with a back keeps it where it is, so it does not leave its wall */
function resized(i: Item, z: { w: number; d: number; round?: boolean }): Item {
  const a = (i.rot * Math.PI) / 180, by = BACKED.includes(i.kind) ? (z.d - i.d) / 2 : 0;
  return { ...i, w: z.w, d: z.d, round: !!z.round, x: i.x - Math.sin(a) * by, y: i.y + Math.cos(a) * by, sized: true };
}
/** while dragging: stay inside, and click to a wall that is close */
function snap(room: Room, it: Item): Item {
  let i = inRoom(room, it), b = box(i);
  const near = 7;
  if (i.kind === "rug") return i;
  if (BACKED.includes(i.kind) && !i.turned) {
    const touch: [Side, number][] = [["n", b.y], ["s", room.h - b.y - b.h], ["w", b.x], ["e", room.w - b.x - b.w]];
    const walls = touch.filter(([, d]) => d < 3).map(([w]) => SIDE_ROT[w]);
    if (walls.length && !walls.includes(i.rot)) { i = inRoom(room, { ...it, rot: walls[0] }); b = box(i); }
  }
  let { x, y } = i;
  if (b.x < near) x = b.w / 2 + 1; else if (room.w - b.x - b.w < near) x = room.w - b.w / 2 - 1;
  if (b.y < near) y = b.h / 2 + 1; else if (room.h - b.y - b.h < near) y = room.h - b.h / 2 - 1;
  for (const { r: n } of cuts(room)) if (!n.p) {
    const overX = b.x < n.x + n.w && b.x + b.w > n.x, overY = b.y < n.y + n.h && b.y + b.h > n.y;
    if (overX && Math.abs(b.y - (n.y + n.h)) < near) y = n.y + n.h + b.h / 2 + 1;
    if (overX && Math.abs(b.y + b.h - n.y) < near) y = n.y - b.h / 2 - 1;
    if (overY && Math.abs(b.x - (n.x + n.w)) < near) x = n.x + n.w + b.w / 2 + 1;
    if (overY && Math.abs(b.x + b.w - n.x) < near) x = n.x - b.w / 2 - 1;
  }
  return { ...i, x, y };
}
/** the angle under the pointer, with a soft stop at 0, 45, 90 and so on */
function angle(i: Item, g: Grip, x: number, y: number): Rot {
  const a = ((Math.atan2(y - i.y, x - i.x) - Math.atan2(g.y - i.y, g.x - i.x)) * 180) / Math.PI;
  const r = turn(Math.round(i.rot + a), 0), stop = Math.round(r / 45) * 45;
  return Math.abs(r - stop) <= 5 ? stop % 360 : r;
}
/** pulls the bottom right corner; the top left one stays, and common sizes are easy to hit */
function stretch(room: Room, i: Item, dx: number, dy: number, exact = false): Item {
  const [w0, w1, d0, d1] = limitsOf(i), a = (i.rot * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
  const sw = c + n >= -0.001 ? 1 : -1, sd = c - n >= -0.001 ? 1 : -1; // which side of the piece looks to the bottom right
  const lim = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
  let w = lim(i.w + sw * (dx * c + dy * n), w0, Math.min(w1, Math.max(room.w, room.h))), d = lim(i.d + sd * (dy * c - dx * n), d0, Math.min(d1, Math.max(room.w, room.h)));
  if (i.round) w = d = lim(i.w + (Math.abs(dx) > Math.abs(dy) ? dx : dy), w0, w1);
  if (!exact) for (const z of SIZES[i.kind] ?? []) if (!!z.round === !!i.round && Math.abs(z.w - w) <= 3 && Math.abs(z.d - d) <= 3) { w = z.w; d = z.d; }
  const gw = ((w - i.w) / 2) * sw, gd = ((d - i.d) / 2) * sd;
  return i.round ? { ...i, w, d, x: i.x + (w - i.w) / 2, y: i.y + (d - i.d) / 2, sized: true } : { ...i, w, d, x: i.x + gw * c - gd * n, y: i.y + gw * n + gd * c, sized: true };
}
/** a door or window follows the pointer along the nearest wall and jumps over the ones already there; null = no room on that wall */
function slide(room: Room, f: Fixed, cur: Fixed, x: number, y: number, dx: number, dy: number): Fixed | null {
  if (FREE.includes(f.kind)) return clampFixed(room, { ...f, x: Math.round(f.x + dx), y: Math.round(f.y + dy) });
  const off = (q: Side) => Math.min(...segs(room, q).map((g) => { const [l, o] = q === "n" || q === "s" ? [x, y] : [y, x]; return Math.hypot(Math.max(0, g.a - l, l - g.b), g.at - o); }));
  const far = (["n", "s", "w", "e"] as Side[]).map((q): [Side, number] => [q, off(q)]);
  const best = [...far].sort((a, b) => a[1] - b[1])[0], here = far.find(([q]) => q === cur.side)![1];
  const side = best[1] < 16 && here > 26 ? best[0] : cur.side, flat = side === "n" || side === "s";
  return settle(room, { ...f, side, pos: Math.round(side === f.side ? f.pos + (flat ? dx : dy) : (flat ? x : y) - f.len / 2) });
}
/** pulls the far end of a door, window or counter; it stops at the next one */
function stretchFixed(room: Room, f: Fixed, dx: number, dy: number): Fixed | null {
  const z = FIXED_SIZE[f.kind], lim = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
  if (FREE.includes(f.kind)) return clampFixed(room, { ...f, len: lim(f.len + (f.flip ? dy : dx), z.min, z.max), depth: lim(f.depth + (f.flip ? dx : dy), 6, 96) });
  const end = segAt(room, f.side, f.pos + f.len / 2).b;
  for (let len = lim(f.len + (f.side === "n" || f.side === "s" ? dx : dy), z.min, Math.max(z.min, Math.min(z.max, end - f.pos))); len >= z.min; len--) {
    const q = settle(room, { ...f, len });
    if (q && Math.abs(q.pos - f.pos) < 0.5) return q;
  }
  return null;
}
/** a bigger touch area around a door or window */
function grab(room: Room, f: Fixed, n: number) {
  const v = f.side === "e" || f.side === "w";
  const a = wallAt(room, f) - n * (f.side === "n" || f.side === "w" ? 1.6 : 0.6);
  return v ? { x: a, y: f.pos, width: n * 2.2, height: f.len } : { x: f.pos, y: a, width: f.len, height: n * 2.2 };
}
/** first free stretch of wall for a new fixed thing */
function place(room: Room, kind: FixedKind, items: Item[]): Fixed | null {
  const z = FIXED_SIZE[kind];
  const ids = new Set(room.fixed.map((f) => f.id));
  let n = 1;
  while (ids.has(`${kind}${n}`)) n++;
  const base: Fixed = { id: `${kind}${n}`, kind, side: "n", pos: 0, len: z.len, depth: z.depth, x: 0, y: 0 };
  if (FREE.includes(kind)) {
    const at = (x: number, y: number, flip: boolean) => clampFixed(room, { ...base, flip, x: Math.round(x), y: Math.round(y) });
    const spots: Fixed[] = [], c = room.fixed.find((f) => f.kind === "counter");
    if (kind === "island") {
      // an island goes one walkway in front of the counter, else in the middle
      if (c) {
        const mid = c.pos + c.len / 2 - z.len / 2, v = c.side === "e" || c.side === "w", wall = wallAt(room, c), gap = c.depth + 40;
        spots.push(at(v ? (c.side === "w" ? wall + gap : wall - gap - z.depth) : mid, v ? mid : c.side === "n" ? wall + gap : wall - gap - z.depth, v));
      }
      for (const flip of [false, true]) for (const cx of [0.5, 0.3, 0.7]) for (const cy of [0.5, 0.3, 0.7]) spots.push(at(cx * room.w - (flip ? z.depth : z.len) / 2, cy * room.h - (flip ? z.len : z.depth) / 2, flip));
    } else for (const flip of [false, true]) for (const cx of [1, 0, 0.5]) for (const cy of [0, 1, 0.5]) {
      // stairs and columns stand along a wall
      const w = flip ? z.depth : z.len, h = flip ? z.len : z.depth;
      if ((cx !== 0.5 || cy !== 0.5) && w <= room.w && h <= room.h) spots.push(at(cx * (room.w - w), cy * (room.h - h), flip));
    }
    // the spot that is in the way of the fewest things
    let best: Fixed | null = null, least = Infinity;
    for (const f of spots) {
      if (room.fixed.some((q) => !["door", "window", "opening", "closet"].includes(q.kind) && hit(fixedRect(room, f), fixedRect(room, q)))) continue;
      const n = check({ ...room, fixed: [...room.fixed, f] }, items).reduce((t, q) => t + (q.level === "bad" ? (q.ids.includes(f.id) ? 6 : 2) : 0.2), 0);
      if (n < least) { least = n; best = f; }
    }
    return best;
  }
  const order: Side[] = ["w", "e", "n", "s"];
  for (const len of [z.len, Math.max(z.min, z.len * 0.7)]) for (const side of order) for (const { a, b } of segs(room, side)) {
    for (const pos of [(a + b - len) / 2, a, b - len, a + (b - a) / 4, a + (b - a) / 2]) {
      if (pos < a || pos + len > b) continue;
      if (room.fixed.some((f) => !FREE.includes(f.kind) && f.side === side && f.pos < pos + len && pos < f.pos + f.len)) continue;
      const f = { ...base, side, pos: Math.round(pos), len: Math.round(len) };
      if (room.fixed.some((q) => FREE.includes(q.kind) && hit(fixedRect(room, f), fixedRect(room, q)))) continue;
      if (check({ ...room, fixed: [...room.fixed, f] }, []).some((n) => n.ids.includes(f.id))) continue;
      return f;
    }
  }
  return null;
}
