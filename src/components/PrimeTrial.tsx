"use client";

import { useEffect, useState } from "react";
import { SITE_TAG, TOOL_TAG } from "@/lib/affiliate";

// Amazon Prime free trial (Associates bounty page amazon.com/prime). One quiet line, used on:
//   gifts index (prime_trial_gifts), gift guides (prime_trial_guide), gift quiz result (prime_trial_quiz),
//   home gift strip (prime_trial_home): guide tag; room pages under Add all to cart (prime_trial_room): site tag.
// ChannelTag.tsx re-tags this link for TikTok / YouTube / Instagram visitors like every other amazon.com link.
// GA4: each click is amazon_outbound_click with cta_type = the data-cta below.
//
// OFF SWITCH: the offer hides itself after PRIME_TRIAL_END on the visitor's clock (checked in the browser,
// so a static page that was not rebuilt never shows a dead offer). To turn it off now, set PRIME_TRIAL_ON = false
// (removes it from the built HTML too). Clean-up after the holidays: delete the 5 <PrimeTrial> uses.
export const PRIME_TRIAL_ON = true;
export const PRIME_TRIAL_END = "2026-12-31"; // last day shown (UTC)

const endMs = Date.parse(`${PRIME_TRIAL_END}T23:59:59Z`);
export const primeTrialLive = (now = Date.now()) => PRIME_TRIAL_ON && now <= endMs;

type Where = "gifts" | "guide" | "quiz" | "home" | "room";

const LEAD: Record<Where, string> = {
  gifts: "Shipping gifts this month?",
  guide: "Shipping this gift?",
  quiz: "Sending one of these?",
  home: "Shipping gifts this month?",
  room: "Need it fast?",
};

export function PrimeTrial({ where, className = "" }: { where: Where; className?: string }) {
  // Same first render on server and browser (no hydration mismatch); the effect drops it after the end date
  const [live, setLive] = useState(PRIME_TRIAL_ON);
  useEffect(() => setLive(primeTrialLive()), []);
  if (!live) return null;
  const tag = where === "room" ? SITE_TAG : TOOL_TAG;
  return (
    <p className={`text-sm text-ink-2 leading-relaxed ${className}`} data-cta={`prime_trial_${where}`}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="inline-block -mt-0.5 mr-1.5 text-accent"
      >
        <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
        <circle cx="7" cy="17.5" r="1.6" />
        <circle cx="17" cy="17.5" r="1.6" />
      </svg>
      {LEAD[where]}{" "}
      <a
        href={`https://www.amazon.com/prime?tag=${tag}`}
        target="_blank"
        rel="sponsored nofollow noopener"
        className="font-medium text-ink underline underline-offset-2 decoration-accent/60 hover:text-accent hover:decoration-accent rounded-sm"
      >
        Start a free Amazon Prime trial
      </a>{" "}
      for fast, free delivery on eligible items. <span className="text-xs text-muted">(#ad)</span>
    </p>
  );
}
