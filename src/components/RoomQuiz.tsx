"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { loadSeen, markSeen, pickFresh } from "@/lib/rotate";
import { RoomImg, ProductImg } from "@/components/RoomImg";
import { ROOM_GROUPS } from "@/lib/groups";
import { EmailSignup } from "@/components/EmailSignup";
import { track } from "@/lib/analytics";

export type QuizPiece = { name: string; image: string; asin: string; href: string; label: string; /** 0 = the lowest-priced piece of its room */ low: number; number: number };
export type QuizLink = { href: string; label: string };
export type QuizRoom = { slug: string; title: string; image: string; code: string; group: string; moods: string[]; tier: string; category: string; pieces: QuizPiece[] };

// Swatches: the first two colors of each mood match the home page palette filter (RoomsExplorer MOODS); the third is a mid tone
const VIBES = [
  { id: "light-airy", label: "Light & airy", swatch: ["#f1ebe2", "#e0d3c1", "#c9bba6"] },
  { id: "warm-wood", label: "Warm wood", swatch: ["#c39a74", "#7a5238", "#a37652"] },
  { id: "greenery", label: "Greenery & sage", swatch: ["#a7b49a", "#5f7357", "#82946f"] },
  { id: "moody", label: "Moody & dark", swatch: ["#5b5550", "#2a2420", "#403a35"] },
  { id: "warm-neutral", label: "Warm neutral", swatch: ["#e6dccd", "#b9a48c", "#d0c0aa"] },
  { id: "festive", label: "Festive & holiday", swatch: ["#9b2d30", "#2f5d3a", "#d4af37"] },
  { id: "winter", label: "Cozy winter", swatch: ["#e9eef2", "#8fa3b3", "#b8a58f"] },
  { id: "romantic", label: "Romantic & blush", swatch: ["#f2d4d4", "#d9a5a5", "#a86f78"] },
];
const BUDGETS = [
  { id: "Budget-friendly look", label: "Budget-friendly" },
  { id: "Mid-range look", label: "Mid-range" },
  { id: "Investment look", label: "Investment / Mix" },
];

/** Three taps (space, vibe, budget) and the three closest rooms. Runs fully in the browser. */
export function RoomQuiz({ rooms, links = {} }: { rooms: QuizRoom[]; links?: Record<string, QuizLink[]> }) {
  const [space, setSpace] = useState<string | null>(null);
  const [vibe, setVibe] = useState<string | null>(null);
  const [budget, setBudget] = useState<string | null>(null);
  const step = !space ? 1 : !vibe ? 2 : !budget ? 3 : 4;

  // Answers can come in the URL (?space=kitchen&vibe=warm-wood&budget=mid), so a result can be shared
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const sp = q.get("space"), vb = q.get("vibe"), bd = q.get("budget");
    if (sp && ROOM_GROUPS.some((g) => g.id === sp)) setSpace(sp);
    if (vb && VIBES.some((v) => v.id === vb)) setVibe(vb);
    const b = BUDGETS.find((x) => x.id.toLowerCase().startsWith((bd || "").toLowerCase()) && bd);
    if (b) setBudget(b.id);
  }, []);

  useEffect(() => {
    if (space && vibe && budget) track("quiz_complete", { space, vibe, budget });
  }, [space, vibe, budget]);

  // Each new question (or the result) takes focus, so keyboard and screen-reader users land on it (2026-12-08)
  const stepRef = useRef<HTMLDivElement>(null);
  // Only after the visitor's own tap (round 2): a shared ?space=&vibe=&budget= link must not steal focus on load
  const acted = useRef(false);
  useEffect(() => {
    if (!acted.current) return;
    stepRef.current?.focus({ preventScroll: false });
  }, [step]);

  // "Show me different picks" (2026-12-16): each round draws 3 rooms from the close matches and 3 pieces per room
  // from its pool, preferring rooms and products this browser has not been shown yet (src/lib/rotate.ts)
  const [round, setRound] = useState(0);
  const { results, pieces } = useMemo(() => {
    if (step !== 4) return { results: [] as QuizRoom[], pieces: {} as Record<string, QuizPiece[]> };
    const ranked = rooms
      .map((r) => ({
        r,
        score:
          (r.group === space ? 6 : 0) +
          (r.moods.includes(vibe!) ? 3 : 0) +
          // budget outweighs vibe (2026-12-08): "Budget-friendly" used to return Mid-range rooms that matched the vibe
          (r.tier === budget ? 4 : budget === "Investment look" && r.tier === "Mid-range look" ? 1 : 0),
      }))
      .sort((a, b) => b.score - a.score);
    // close matches: the best 6, plus any within 2 points of the third-best room (at most 8); the first round
    // still leads with the best match because pickFresh keeps rank order
    // in-space rooms first (2026-12-16): an off-space room never outranks one from the chosen space;
    // only when fewer than 6 rooms exist in the space do the best others top it up
    const inSpace = ranked.filter((x) => x.r.group === space);
    const base = inSpace.length >= 6 ? inSpace : [...inSpace, ...ranked.filter((x) => x.r.group !== space)];
    const floor = (base[2]?.score ?? 0) - 2;
    const pool = base.slice(0, Math.min(8, Math.max(6, base.filter((x) => x.score >= floor).length))).map((x) => x.r);
    const seen = loadSeen();
    const picked = pickFresh(pool, 3, (r) => `room:${r.slug}`, seen);
    const pieces: Record<string, QuizPiece[]> = {};
    for (const r of picked) pieces[r.slug] = pickFresh(piecePool(r, budget), 3, (p) => p.asin, seen);
    return { results: picked, pieces };
  }, [step, rooms, space, vibe, budget, round]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!results.length) return;
    markSeen([...results.map((r) => `room:${r.slug}`), ...Object.values(pieces).flat().map((p) => p.asin)]);
  }, [results, pieces]);

  const option = (active: boolean) =>
    `w-full text-left rounded-2xl border px-5 py-4 font-medium transition-colors ${
      active ? "border-ink bg-surface-2 text-ink" : "border-line-strong bg-surface text-ink hover:border-ink hover:text-ink"
    }`;

  return (
    <div onClickCapture={() => { acted.current = true; }}>
      <div ref={stepRef} tabIndex={-1} className="scroll-mt-20 focus:outline-none">
      <p className="text-sm text-muted" aria-live="polite">{step < 4 ? `Question ${step} of 3` : "Your rooms are ready"}</p>
      {step === 1 && (
        <fieldset className="mt-3">
          <legend className="font-display text-2xl text-ink">Which space are you refreshing?</legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {ROOM_GROUPS.map((g) => (
              <button key={g.id} type="button" className={option(false)} onClick={() => setSpace(g.id)}>{g.label}</button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="mt-3">
          <legend className="font-display text-2xl text-ink">Pick your vibe</legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {VIBES.map((v) => (
              <button key={v.id} type="button" className={option(false)} onClick={() => setVibe(v.id)}>
                <span className="block">{v.label}</span>
                <span aria-hidden="true" className="mt-2 flex gap-1.5">
                  {v.swatch.map((c) => (
                    <span key={c} className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: c }} />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 3 && (
        <fieldset className="mt-3">
          <legend className="font-display text-2xl text-ink">What&apos;s your budget comfort?</legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {BUDGETS.map((b) => (
              <button key={b.id} type="button" className={option(false)} onClick={() => setBudget(b.id)}>{b.label}</button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 4 && (
        <>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">Your style</p>
          <h2 className="font-display text-3xl text-ink leading-tight">{styleName(space, vibe, budget)}</h2>
          <p className="mt-1 text-ink-2">Three rooms that match it:</p>
          <p className="mt-1 text-sm text-muted">
            Matched for: {ROOM_GROUPS.find((g) => g.id === space)?.label} · {VIBES.find((v) => v.id === vibe)?.label} · {BUDGETS.find((b) => b.id === budget)?.label}
          </p>
          <div className="mt-5 grid gap-6 sm:grid-cols-3">
            {results.map((r) => (
              <div key={r.slug} className="panel overflow-hidden flex flex-col">
                <a href={`/room/${r.slug}/`} className="relative block aspect-[4/5] overflow-hidden">
                  <RoomImg src={r.image} sizes="(min-width: 640px) 240px, calc(100vw - 32px)" width={1000} height={1500} alt={r.title} className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 rounded-btn bg-white/90 px-2 py-0.5 text-xs font-semibold text-ink-fixed">Room #{r.code}</span>
                </a>
                <div className="p-4 flex flex-col flex-1">
                  <p className="font-display text-lg text-ink leading-snug">{r.title}</p>
                  <p className="text-xs text-muted mt-1">{r.category} · {r.tier}</p>
                  {/* Top pieces with a direct Amazon button: one tap from the quiz to Amazon (2026-12-08) */}
                  <ul className="mt-4 space-y-3" aria-label={`Top pieces from ${r.title}`}>
                    {(pieces[r.slug] ?? []).map((p) => (
                      <li key={`${p.asin}-${p.number}`} className="flex items-center gap-3" data-asin={p.asin} data-cta="quiz_product">
                        <span className="w-14 h-14 shrink-0 rounded-lg bg-well overflow-hidden flex items-center justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <ProductImg src={p.image} sizes="56px" alt="" loading="lazy" width={56} height={56} className="w-full h-full object-contain mix-blend-multiply" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold text-ink leading-snug line-clamp-2">{p.name}</span>
                          <span className="block text-xs text-muted mt-0.5">{p.label}</span>
                          <a
                            href={p.href}
                            target="_blank"
                            rel="noopener noreferrer nofollow sponsored"
                            className="mt-1 inline-flex items-center min-h-10 px-3 rounded-btn bg-accent text-accent-ink text-[0.8125rem] font-semibold hover:bg-accent-hover transition-colors"
                          >
                            See it on Amazon<span className="sr-only">: {p.name}</span>
                          </a>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <a href={`/room/${r.slug}/`} className="mt-4 block text-center rounded-btn bg-ink text-canvas py-2.5 text-sm font-semibold hover:bg-ink-2 transition-colors">
                    Shop the whole room
                  </a>
                </div>
              </div>
            ))}
          </div>
          {(links[space!] ?? []).length > 0 && (
            <div className="mt-8 panel p-5">
              <h3 className="font-display text-xl text-ink">More for this space</h3>
              <p className="text-sm text-ink-2 mt-1">Problem-first fixes and budget picks, all real Amazon finds we checked.</p>
              <nav className="mt-4 flex flex-wrap gap-2" aria-label="Fixes and budget picks for this space">
                {links[space!].map((l) => (
                  <a key={l.href} href={l.href} data-cta="quiz_more" className="px-3 py-1.5 rounded-btn bg-surface border border-line text-ink-2 text-xs font-semibold hover:text-ink hover:border-muted">
                    {l.label}
                  </a>
                ))}
              </nav>
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={() => { setRound((n) => n + 1); track("quiz_shuffle", { quiz: "room", space: space!, vibe: vibe!, budget: budget! }); }}
              className="rounded-btn border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-muted"
            >
              Show me different picks
            </button>
            <button
              type="button"
              onClick={() => { setSpace(null); setVibe(null); setBudget(null); }}
              className="text-sm text-ink-2 underline underline-offset-2 hover:text-ink"
            >
              Take the quiz again
            </button>
          </div>
          <div className="mt-10">
            <EmailSignup compact />
          </div>
        </>
      )}

      </div>

      {step > 1 && step < 4 && (
        <button
          type="button"
          onClick={() => (step === 3 ? setVibe(null) : setSpace(null))}
          className="mt-6 text-sm text-ink-2 underline underline-offset-2 hover:text-ink"
        >
          Back
        </button>
      )}
    </div>
  );
}

const VIBE_NAME: Record<string, string> = {
  "light-airy": "Light & Airy", "warm-wood": "Warm Wood", greenery: "Sage Green", moody: "Moody Dark",
  "warm-neutral": "Warm Neutral", festive: "Festive", winter: "Cozy Winter", romantic: "Blush Romantic",
};
const SPACE_NAME: Record<string, string> = {
  bedrooms: "Bedroom", living: "Living Room", kitchen: "Kitchen & Dining", bath: "Bath & Laundry",
};
const BUDGET_NAME: Record<string, string> = { "Budget-friendly look": "Budget-Smart", "Investment look": "Investment" };

/** "Your style" heading, e.g. "Warm Wood Living Room" or "Budget-Smart Light & Airy Kitchen" (self-reference: the result feels like theirs) */
function styleName(space: string | null, vibe: string | null, budget: string | null): string {
  const room = (space && SPACE_NAME[space]) || ROOM_GROUPS.find((g) => g.id === space)?.label || "Space";
  const v = (vibe && VIBE_NAME[vibe]) || "";
  const b = (budget && BUDGET_NAME[budget]) || "";
  return [b, v, room].filter(Boolean).join(" ");
}

/** Pieces a result can show (3 are drawn per round): the 6 cheapest for a budget answer, otherwise the whole room in order. */
function piecePool(r: QuizRoom, budget: string | null): QuizPiece[] {
  return budget === "Budget-friendly look" ? [...r.pieces].sort((a, b) => a.low - b.low).slice(0, 6) : [...r.pieces].sort((a, b) => a.number - b.number);
}
