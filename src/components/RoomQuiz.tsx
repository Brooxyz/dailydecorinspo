"use client";

import { useEffect, useState } from "react";
import { ROOM_GROUPS } from "@/lib/groups";
import { EmailSignup } from "@/components/EmailSignup";
import { track } from "@/lib/analytics";

export type QuizRoom = { slug: string; title: string; image: string; code: string; group: string; moods: string[]; tier: string; category: string };

const VIBES = [
  { id: "light-airy", label: "Light & airy" },
  { id: "warm-wood", label: "Warm wood" },
  { id: "greenery", label: "Greenery & sage" },
  { id: "moody", label: "Moody & dark" },
  { id: "warm-neutral", label: "Warm neutral" },
  { id: "festive", label: "Festive & holiday" },
];
const BUDGETS = [
  { id: "Budget-friendly look", label: "Budget-friendly" },
  { id: "Mid-range look", label: "Mid-range" },
  { id: "Investment look", label: "Investment / Mix" },
];

/** Three taps (space, vibe, budget) and the three closest rooms. Runs fully in the browser. */
export function RoomQuiz({ rooms }: { rooms: QuizRoom[] }) {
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

  const results =
    step === 4
      ? rooms
          .map((r) => ({
            r,
            score:
              (r.group === space ? 6 : 0) +
              (r.moods.includes(vibe!) ? 3 : 0) +
              (r.tier === budget ? 2 : budget === "Investment look" && r.tier === "Mid-range look" ? 1 : 0),
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 3)
          .map((x) => x.r)
      : [];

  const option = (active: boolean) =>
    `w-full text-left rounded-2xl border px-5 py-4 font-medium transition-colors ${
      active ? "border-accent bg-surface-2 text-ink" : "border-line bg-surface text-ink-2 hover:border-muted hover:text-ink"
    }`;

  return (
    <div>
      <p className="text-sm text-muted">{step < 4 ? `Question ${step} of 3` : "Your rooms"}</p>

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
              <button key={v.id} type="button" className={option(false)} onClick={() => setVibe(v.id)}>{v.label}</button>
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
          <h2 className="mt-3 font-display text-2xl text-ink">Rooms that match your style</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-3">
            {results.map((r) => (
              <div key={r.slug} className="rounded-2xl border border-line bg-surface overflow-hidden flex flex-col">
                <a href={`/room/${r.slug}/`} className="relative block aspect-[4/5] overflow-hidden">
                  <img src={r.image} alt={r.title} className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-[#14232b]">Room #{r.code}</span>
                </a>
                <div className="p-4 flex flex-col flex-1">
                  <p className="font-display text-lg text-ink leading-snug">{r.title}</p>
                  <p className="text-xs text-muted mt-1">{r.category} · {r.tier}</p>
                  <a href={`/room/${r.slug}/`} className="mt-4 block text-center rounded-full bg-accent text-accent-ink py-2.5 text-sm font-semibold hover:bg-accent-hover transition-colors">
                    Shop this room
                  </a>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => { setSpace(null); setVibe(null); setBudget(null); }}
            className="mt-6 text-sm text-ink-2 underline underline-offset-2 hover:text-ink"
          >
            Take the quiz again
          </button>
          <div className="mt-10">
            <EmailSignup compact />
          </div>
        </>
      )}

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
