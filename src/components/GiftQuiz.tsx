"use client";

import { useEffect, useMemo, useState } from "react";
import { ProductCard, type Product } from "@/components/ProductCard";
import { EmailSignup } from "@/components/EmailSignup";
import { track } from "@/lib/analytics";
import { priceTier } from "@/lib/price";

export type QuizGift = Product & { guides: string[]; colors: string[]; room?: string; roomTitle?: string };

// Who it's for -> the gift guides that suit them (first = best fit)
const WHO = [
  { id: "partner", label: "My partner", guides: ["cozy-gifts", "self-care-gifts", "gifts-for-the-home-cook"] },
  { id: "parent", label: "Mom or dad", guides: ["cozy-gifts", "gifts-for-the-home-cook", "gifts-for-book-lovers", "housewarming-gifts"] },
  { id: "friend", label: "A friend", guides: ["self-care-gifts", "cozy-gifts", "cozy-stocking-stuffers"] },
  { id: "coworker", label: "Coworker or Secret Santa", guides: ["cozy-stocking-stuffers", "desk-and-dorm-gifts", "gifts-for-the-home-cook"] },
  { id: "kid", label: "A kid or new parent", guides: ["gifts-for-kids-and-new-parents"] },
  { id: "student", label: "A student", guides: ["desk-and-dorm-gifts", "cozy-stocking-stuffers"] },
  { id: "mover", label: "Someone who just moved", guides: ["housewarming-gifts", "gifts-for-the-home-cook"] },
];
const LOVES = [
  { id: "cozy", label: "Cozy nights in", guide: "cozy-gifts" },
  { id: "cook", label: "Cooking, coffee or hosting", guide: "gifts-for-the-home-cook" },
  { id: "books", label: "Reading", guide: "gifts-for-book-lovers" },
  { id: "selfcare", label: "Self-care and workouts", guide: "self-care-gifts" },
  { id: "desk", label: "Their desk or study space", guide: "desk-and-dorm-gifts" },
  { id: "decor", label: "Decorating their home", guide: "housewarming-gifts" },
  { id: "holiday", label: "Holiday decorating", guide: "christmas-decor-gifts" },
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

/** Gift finder: who, what they love, gift size, then an optional color step. Runs fully in the browser. */
export function GiftQuiz({ gifts }: { gifts: QuizGift[] }) {
  const [who, setWho] = useState<string | null>(null);
  const [love, setLove] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [colors, setColors] = useState<string[]>([]);
  const [colorDone, setColorDone] = useState(false);
  const step = !who ? 1 : !love ? 2 : !size ? 3 : !colorDone ? 4 : 5;

  // Only offer colors that at least 3 gifts come in, so a pick never ends in an empty list
  const colorChoices = useMemo(
    () => COLORS.filter((c) => gifts.filter((g) => g.colors.includes(c.id)).length >= 3),
    [gifts]
  );

  // Answers can come in the URL (?who=parent&love=cook&size=mid&color=green,white), so a result can be shared
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const w = q.get("who"), l = q.get("love"), s = q.get("size"), c = q.get("color");
    if (w && WHO.some((x) => x.id === w)) setWho(w);
    if (l && LOVES.some((x) => x.id === l)) setLove(l);
    const sz = SIZES.find((x) => s && x.id.toLowerCase().startsWith(s.toLowerCase()));
    if (sz) setSize(sz.id);
    if (w && l && sz) {
      setColors((c || "").split(",").filter((id) => COLORS.some((x) => x.id === id)));
      setColorDone(true);
    }
  }, []);

  useEffect(() => {
    if (step === 5) track("gift_quiz_complete", { who: who!, love: love!, size: size!, color: colors.join(",") || "any" });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const { results, colorHits } = useMemo(() => {
    if (step !== 5) return { results: [] as QuizGift[], colorHits: 0 };
    const whoGuides = WHO.find((x) => x.id === who)!.guides;
    const loveGuide = LOVES.find((x) => x.id === love)!.guide;
    const seen = new Set<string>();
    const scored = gifts
      .filter((g) => {
        const k = g.asin || g.image;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .map((g, i) => {
        const tier = priceTier(g.priceRange);
        const d = size === "any" ? 0 : Math.abs(SIZE_ORDER.indexOf(tier) - SIZE_ORDER.indexOf(size!));
        const whoRank = whoGuides.findIndex((s) => g.guides.includes(s));
        const colorMatch = colors.length > 0 && g.colors.some((c) => colors.includes(c));
        return {
          g,
          colorMatch,
          i,
          score:
            (loveGuide && g.guides.includes(loveGuide) ? 6 : 0) +
            (whoRank === -1 ? 0 : 4 - Math.min(whoRank, 3)) +
            (size === "any" ? 0 : d === 0 ? 4 : d === 1 ? 1 : -3) +
            (colorMatch ? 5 : 0),
        };
      })
      .sort((a, b) => b.score - a.score || a.i - b.i);
    const top = scored.slice(0, 6);
    return { results: top.map((x) => x.g), colorHits: top.filter((x) => x.colorMatch).length };
  }, [step, gifts, who, love, size, colors]);

  const option = "w-full text-left rounded-2xl border border-line bg-surface px-5 py-4 font-medium text-ink-2 hover:border-muted hover:text-ink transition-colors";
  const restart = () => { setWho(null); setLove(null); setSize(null); setColors([]); setColorDone(false); };
  const back = () => (step === 4 ? setSize(null) : step === 3 ? setLove(null) : setWho(null));

  return (
    <div>
      <p className="text-sm text-muted">{step < 4 ? `Question ${step} of 4` : step === 4 ? "Question 4 of 4 (optional)" : "Gift ideas"}</p>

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
        <fieldset className="mt-3">
          <legend className="font-display text-2xl text-ink">Do they have a favorite color?</legend>
          <p className="mt-2 text-sm text-ink-2 leading-relaxed">
            Optional. Pick a color only if it matters for this gift, and we&apos;ll put gifts in that color first.
            You can pick more than one.
          </p>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {colorChoices.map((c) => {
              const on = colors.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setColors((cs) => (on ? cs.filter((x) => x !== c.id) : [...cs, c.id]))}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium text-left transition-colors ${
                    on ? "border-accent bg-surface-2 text-ink ring-1 ring-accent" : "border-line bg-surface text-ink-2 hover:border-muted hover:text-ink"
                  }`}
                >
                  <span className="w-6 h-6 shrink-0 rounded-full ring-1 ring-line-strong" style={{ background: c.swatch }} aria-hidden="true" />
                  {c.label}
                </button>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setColorDone(true)}
              className="px-6 py-3 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
            >
              {colors.length ? "Show gifts in these colors" : "Show gifts"}
            </button>
            {colors.length > 0 && (
              <button
                type="button"
                onClick={() => { setColors([]); setColorDone(true); }}
                className="px-6 py-3 rounded-full border border-line text-ink font-semibold text-sm hover:border-muted transition-colors"
              >
                Color doesn&apos;t matter
              </button>
            )}
          </div>
        </fieldset>
      )}

      {step === 5 && (
        <>
          <h2 className="mt-3 font-display text-2xl text-ink">Gifts they&apos;ll actually use</h2>
          {colors.length > 0 && (
            <p className="mt-2 text-sm text-ink-2">
              {colorHits >= 3
                ? `Gifts in ${colors.map((c) => COLORS.find((x) => x.id === c)!.label.toLowerCase()).join(" or ")} come first.`
                : colorHits === 0
                  ? "None of the best matches come in that color yet, so here are the top picks in other colors."
                  : `Only ${colorHits} of these come${colorHits === 1 ? "s" : ""} in that color (shown first), so we added the best picks in other colors too.`}
            </p>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((p, i) => (
              <ProductCard key={p.asin || p.image} product={{ ...p, number: i + 1 }} />
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <button type="button" onClick={restart} className="text-ink-2 underline underline-offset-2 hover:text-ink">
              Start over
            </button>
            <button type="button" onClick={() => setColorDone(false)} className="text-ink-2 underline underline-offset-2 hover:text-ink">
              Change color
            </button>
            <a href="/gifts/" className="font-semibold text-accent hover:text-accent-hover underline underline-offset-4">
              Browse all gift guides
            </a>
          </div>
          <div className="mt-10">
            <EmailSignup compact />
          </div>
        </>
      )}

      {step > 1 && step < 5 && (
        <button type="button" onClick={back} className="mt-6 text-sm text-ink-2 underline underline-offset-2 hover:text-ink">
          Back
        </button>
      )}
    </div>
  );
}
