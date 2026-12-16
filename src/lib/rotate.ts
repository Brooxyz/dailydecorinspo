// Rotating picks (2026-12-16): quiz results, gift ideas and the home "Fresh picks" strip show a different
// subset on each visit, preferring products this browser has not been shown yet. The "seen" list is product
// ASINs / room slugs only (no personal data), capped, in localStorage. Browser-only: call from effects or
// event-driven renders, never during the static (server) render.

import type { Product } from "@/components/ProductCard";

const KEY = "ddi_seen_v1";
const CAP = 400;

export function loadSeen(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || "[]") as string[]);
  } catch {
    return new Set();
  }
}

export function markSeen(ids: string[]) {
  if (!ids.length) return;
  try {
    const cur = JSON.parse(localStorage.getItem(KEY) || "[]") as string[];
    const add = new Set(ids);
    localStorage.setItem(KEY, JSON.stringify([...cur.filter((x) => !add.has(x)), ...ids].slice(-CAP)));
  } catch {
    /* private mode or storage full: rotation still works, just without memory */
  }
}

/** Small seeded PRNG (LCG), so a daily seed gives the same strip all day. */
export function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const daySeed = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

function shuffle<T>(a: T[], rand: () => number): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Pick `n` items from a ranked pool: unseen ones first (in random order), then seen ones.
 * The chosen items come back in their pool (rank) order, so the best match still leads.
 */
export function pickFresh<T>(pool: T[], n: number, id: (t: T) => string, seen: Set<string>, rand: () => number = Math.random): T[] {
  const idx = pool.map((_, i) => i);
  const unseen = shuffle(idx.filter((i) => !seen.has(id(pool[i]))), rand);
  const old = shuffle(idx.filter((i) => seen.has(id(pool[i]))), rand);
  return [...unseen, ...old].slice(0, n).sort((a, b) => a - b).map((i) => pool[i]);
}

export type RotItem = Product & { roomSlug?: string; roomTitle?: string };

/** Only the fields a card needs, so the pool sent to the browser stays small. */
export const slimItem = (p: RotItem): RotItem => ({
  number: 0,
  name: p.name,
  description: p.description,
  image: p.image,
  priceRange: p.priceRange,
  amazonUrl: p.amazonUrl,
  asin: p.asin,
  roomSlug: p.roomSlug,
  roomTitle: p.roomTitle,
});
