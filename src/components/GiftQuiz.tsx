"use client";

import { useEffect, useMemo, useState } from "react";
import { TOOL_TAG } from "@/lib/affiliate";
import { ProductCard, type Product } from "@/components/ProductCard";
import { PrimeTrial } from "@/components/PrimeTrial";
import { EmailSignup } from "@/components/EmailSignup";
import { track } from "@/lib/analytics";
import { priceTier } from "@/lib/price";
import { loadSeen, markSeen, pickFresh } from "@/lib/rotate";

export type QuizGift = Product & { guides: string[]; colors: string[]; room?: string; roomTitle?: string };

// Who it's for -> the gift guides that suit them (first = best fit)
const WHO = [
  { id: "partner", label: "My partner", guides: ["cozy-gifts", "valentines-day-gifts", "self-care-gifts", "gifts-for-the-home-cook"] },
  { id: "parent", label: "Mom or dad", guides: ["cozy-gifts", "mothers-day-gifts", "gifts-for-the-home-cook", "gifts-for-coffee-lovers", "gifts-for-book-lovers", "housewarming-gifts"] },
  { id: "friend", label: "A friend", guides: ["self-care-gifts", "cozy-gifts", "gifts-for-coffee-lovers", "gifts-for-hosts", "cozy-stocking-stuffers"] },
  { id: "coworker", label: "Coworker or Secret Santa", guides: ["cozy-stocking-stuffers", "desk-and-dorm-gifts", "gifts-for-coffee-lovers", "gifts-for-the-home-cook"] },
  { id: "kid", label: "A kid or new parent", guides: ["gifts-for-kids-and-new-parents"] },
  { id: "teen", label: "A teen", guides: ["gifts-for-teens", "cozy-stocking-stuffers", "desk-and-dorm-gifts"] },
  { id: "student", label: "A student", guides: ["desk-and-dorm-gifts", "gifts-for-teens", "cozy-stocking-stuffers"] },
  { id: "mover", label: "Someone who just moved", guides: ["housewarming-gifts", "gifts-for-hosts", "faux-plant-gifts", "gifts-for-the-home-cook"] },
];
const LOVES = [
  { id: "cozy", label: "Cozy nights in", guide: "cozy-gifts" },
  { id: "cook", label: "Cooking", guide: "gifts-for-the-home-cook" },
  { id: "coffee", label: "Coffee", guide: "gifts-for-coffee-lovers" },
  { id: "hosting", label: "Hosting and parties", guide: "gifts-for-hosts" },
  { id: "books", label: "Reading", guide: "gifts-for-book-lovers" },
  { id: "selfcare", label: "Self-care and workouts", guide: "self-care-gifts" },
  { id: "desk", label: "Their desk or study space", guide: "desk-and-dorm-gifts" },
  { id: "decor", label: "Decorating their home", guide: "housewarming-gifts" },
  { id: "plants", label: "Plants and greenery", guide: "faux-plant-gifts" },
  { id: "holiday", label: "Holiday decorating", guide: "christmas-decor-gifts" },
  { id: "valentine", label: "A Valentine's night in", guide: "valentines-day-gifts" },
  { id: "unsure", label: "Not sure, surprise me", guide: "" },
];
const SIZES = [
  { id: "Budget find", label: "Small gift", note: "Stocking stuffers and thank-yous" },
  { id: "Mid-range", label: "Medium gift", note: "A solid present" },
  { id: "Investment piece", label: "Big gift", note: "Something special" },
  { id: "any", label: "Any size", note: "Show me everything" },
];
export const COLORS: { id: string; label: string; swatch: string }[] = [
  { id: "white", label: "White", swatch: "#ffffff" },
  { id: "cream", label: "Cream & beige", swatch: "#e8dcc6" },
  { id: "grey", label: "Grey", swatch: "#9aa0a3" },
  { id: "black", label: "Black", swatch: "#1d1f21" },
  { id: "wood", label: "Wood & brown", swatch: "#8a5a36" },
  { id: "green", label: "Green", swatch: "#5f7d5a" },
  { id: "blue", label: "Blue", swatch: "#3f6a8f" },
  { id: "pink", label: "Pink & red", swatch: "#c46a72" },
  { id: "gold", label: "Gold & brass", swatch: "#c9a24a" },
];
const SIZE_ORDER = ["Budget find", "Mid-range", "Investment piece"];

/** Gift finder: who, what they love, gift size. A color filter on the results narrows them (optional). Runs fully in the browser. */
export function GiftQuiz({ gifts }: { gifts: QuizGift[] }) {
  const [who, setWho] = useState<string | null>(null);
  const [love, setLove] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [colors, setColors] = useState<string[]>([]);
  const [colorOpen, setColorOpen] = useState(false);
  const step = !who ? 1 : !love ? 2 : !size ? 3 : 4;

  // Answers can come in the URL (?who=parent&love=cook&size=mid&color=green,white), so a result can be shared
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const w = q.get("who"), l = q.get("love"), s = q.get("size"), c = q.get("color");
    if (w && WHO.some((x) => x.id === w)) setWho(w);
    if (l && LOVES.some((x) => x.id === l)) setLove(l);
    const sz = SIZES.find((x) => s && x.id.toLowerCase().startsWith(s.toLowerCase()));
    if (sz) setSize(sz.id);
    const cs = (c || "").split(",").filter((id) => COLORS.some((x) => x.id === id));
    if (cs.length) { setColors(cs); setColorOpen(true); }
  }, []);

  useEffect(() => {
    if (step === 4) track("gift_quiz_complete", { who: who!, love: love!, size: size! });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // Every gift ranked for the answers (each product once)
  const ranked = useMemo(() => {
    if (step !== 4) return [] as QuizGift[];
    const whoGuides = WHO.find((x) => x.id === who)!.guides;
    const loveGuide = LOVES.find((x) => x.id === love)!.guide;
    const seen = new Set<string>();
    return gifts
      // what they love decides: a coffee lover never gets dumbbells to fill the list (every guide holds 6+ gifts)
      .filter((g) => !loveGuide || g.guides.includes(loveGuide))
      .filter((g) => {
        const k = g.asin || g.image;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .map((g, i) => {
        const tier = priceTier(g.tier);
        const d = size === "any" ? 0 : Math.abs(SIZE_ORDER.indexOf(tier) - SIZE_ORDER.indexOf(size!));
        const whoRank = whoGuides.findIndex((s) => g.guides.includes(s));
        return {
          g,
          i,
          score:
            (whoRank === -1 ? 0 : 4 - Math.min(whoRank, 3)) +
            (size === "any" ? 0 : d === 0 ? 4 : d === 1 ? 1 : -3),
        };
      })
      .sort((a, b) => b.score - a.score || a.i - b.i)
      .map((x) => x.g);
  }, [step, gifts, who, love, size]);

  // Color filter: only colors that 3+ of the top 24 come in, so a tap never empties the list
  const pool = ranked.slice(0, 24);
  const colorChoices = COLORS.filter((c) => pool.filter((g) => g.colors.includes(c.id)).length >= 3);
  const inColor = colors.length ? pool.filter((g) => g.colors.some((c) => colors.includes(c))) : [];
  // Rotating results (2026-12-16): 6 drawn from the best 18 (or the color matches), unseen gifts first,
  // so a return visit or "Show me different gifts" brings new ideas (src/lib/rotate.ts)
  // The asked size comes first; other sizes only fill up the six, under their own heading
  const [round, setRound] = useState(0);
  const [results, others] = useMemo(() => {
    if (step !== 4) return [[], []] as QuizGift[][];
    const id = (g: QuizGift) => g.asin || g.image, seen = loadSeen();
    const base = colors.length && inColor.length ? inColor : ranked;
    const fits = (g: QuizGift) => size === "any" || priceTier(g.tier) === size;
    const first = pickFresh(base.filter(fits).slice(0, 18), 6, id, seen);
    const near = first.length < 6 ? pickFresh(base.filter((g) => !fits(g)).slice(0, 6), 6 - first.length, id, seen) : [];
    return [first, near];
  }, [step, ranked, size, colors.join(","), round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (results.length + others.length) markSeen([...results, ...others].map((g) => g.asin || g.image));
  }, [results, others]);
  const toggleColor = (id: string) => {
    const next = colors.includes(id) ? colors.filter((x) => x !== id) : [...colors, id];
    setColors(next);
    if (next.length) track("gift_quiz_color", { color: next.join(",") });
  };

  const option = "w-full text-left panel px-5 py-4 font-medium text-ink-2 hover:border-muted hover:text-ink transition-colors";
  const restart = () => { setWho(null); setLove(null); setSize(null); setColors([]); setColorOpen(false); };
  const back = () => (step === 3 ? setLove(null) : setWho(null));

  return (
    <div>
      <p className="text-sm text-muted">{step < 4 ? `Question ${step} of 3` : "Gift ideas"}</p>

      {step === 1 && (
        <fieldset className="mt-3">
          <legend className="font-display text-2xl text-ink">Who are you shopping for?</legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {WHO.map((x) => (
              <button key={x.id} type="button" className={option} onClick={() => setWho(x.id)}>{x.label}</button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 2 && (
        <fieldset className="mt-3">
          <legend className="font-display text-2xl text-ink">What do they love?</legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {LOVES.map((x) => (
              <button key={x.id} type="button" className={option} onClick={() => setLove(x.id)}>{x.label}</button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 3 && (
        <fieldset className="mt-3">
          <legend className="font-display text-2xl text-ink">How big a gift?</legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {SIZES.map((x) => (
              <button key={x.id} type="button" className={option} onClick={() => setSize(x.id)}>
                <span className="block text-ink">{x.label}</span>
                <span className="block text-sm font-normal text-muted mt-0.5">{x.note}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 4 && (
        <>
          <h2 className="mt-3 font-display text-2xl text-ink">Gifts they&apos;ll actually use</h2>

          {/* Optional color filter: closed by default, so it never reads as a required question */}
          <div className="mt-4 panel">
            <button
              type="button"
              aria-expanded={colorOpen}
              aria-controls="gift-color-filter"
              onClick={() => setColorOpen((o) => !o)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm"
            >
              <span className="flex -space-x-1.5 shrink-0" aria-hidden="true">
                {["#e8dcc6", "#5f7d5a", "#c46a72"].map((c) => (
                  <span key={c} className="w-4 h-4 rounded-full ring-2 ring-surface" style={{ background: c }} />
                ))}
              </span>
              <span className="flex-1">
                <span className="font-semibold text-ink">Want a certain color?</span>{" "}
                <span className="text-muted">Optional</span>
                {colors.length > 0 && <span className="block text-ink-2 mt-0.5">Showing: {colors.map((c) => COLORS.find((x) => x.id === c)!.label).join(", ")}</span>}
              </span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 text-muted transition-transform ${colorOpen ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {colorOpen && (
              <div id="gift-color-filter" className="px-4 pb-4">
                <p className="text-sm text-ink-2 leading-relaxed">If color matters for this gift, tap one or more to narrow the list.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {colorChoices.map((c) => {
                    const on = colors.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleColor(c.id)}
                        className={`flex items-center gap-2 rounded-btn border px-3 py-1.5 text-sm font-medium transition-colors ${
                          on ? "border-ink bg-surface-2 text-ink ring-1 ring-ink" : "border-line bg-surface text-ink-2 hover:border-muted hover:text-ink"
                        }`}
                      >
                        <span className="w-4 h-4 shrink-0 rounded-full ring-1 ring-line-strong" style={{ background: c.swatch }} aria-hidden="true" />
                        {c.label}
                      </button>
                    );
                  })}
                  {colors.length > 0 && (
                    <button type="button" onClick={() => setColors([])} className="px-3 py-1.5 text-sm text-ink-2 underline underline-offset-2 hover:text-ink">
                      Clear
                    </button>
                  )}
                </div>
                {colors.length > 0 && inColor.length === 0 && (
                  <p className="mt-3 text-sm text-ink-2">No close matches in that color yet, so these are the top picks in any color.</p>
                )}
              </div>
            )}
          </div>

          <div aria-live="polite">
            {results.length > 0 ? (
              <div className="mt-5 grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-8 sm:gap-x-6">
                {results.map((p, i) => (
                  <ProductCard key={p.asin || p.image} product={{ ...p, number: i + 1 }} gripTag={TOOL_TAG} hideNumber stack />
                ))}
              </div>
            ) : (
              <p className="mt-5 text-ink-2">We have no {SIZES.find((x) => x.id === size)!.label.toLowerCase()} for this yet. These come closest.</p>
            )}
          </div>
          {others.length > 0 && (
            <>
              {results.length > 0 && (
                <h3 className="mt-10 font-display text-xl text-ink">
                  {size === "Budget find" ? "A few bigger ideas" : size === "Investment piece" ? "A few smaller ideas" : "Other sizes they might like"}
                </h3>
              )}
              <div className="mt-4 grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-8 sm:gap-x-6">
                {others.map((p, i) => (
                  <ProductCard key={p.asin || p.image} product={{ ...p, number: results.length + i + 1 }} gripTag={TOOL_TAG} hideNumber stack />
                ))}
              </div>
            </>
          )}
          <PrimeTrial where="quiz" className="mt-5" />
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <button
              type="button"
              onClick={() => { setRound((n) => n + 1); track("quiz_shuffle", { quiz: "gift", who: who!, love: love!, size: size! }); }}
              className="rounded-btn border border-line bg-surface px-4 py-2 font-semibold text-ink hover:border-muted"
            >
              Show me different gifts
            </button>
            <button type="button" onClick={restart} className="text-ink-2 underline underline-offset-2 hover:text-ink">
              Start over
            </button>
            <a href="/gifts/" className="font-semibold text-ink underline underline-offset-4">
              Browse all gift guides
            </a>
          </div>
          <div className="mt-10">
            <EmailSignup compact />
          </div>
        </>
      )}

      {step > 1 && step < 4 && (
        <button type="button" onClick={back} className="mt-6 text-sm text-ink-2 underline underline-offset-2 hover:text-ink">
          Back
        </button>
      )}
    </div>
  );
}
