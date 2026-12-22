"use client";

import { useEffect, useState } from "react";
import { shipCueLate, shipCueLive } from "@/lib/season";

// "Order early" line (last-minute wording from Dec 20) for gift guides, the home gift strip and Christmas rooms. No delivery dates are promised:
// it only sends people to check the date on Amazon. Hidden after Dec 24 on the visitor's clock (no redeploy needed).
export function ChristmasShipCue({ buildMs, className = "" }: { buildMs: number; className?: string }) {
  const [live, setLive] = useState(() => shipCueLive(buildMs));
  const [late, setLate] = useState(() => shipCueLate(buildMs));
  useEffect(() => {
    setLive(shipCueLive(Date.now()));
    setLate(shipCueLate(Date.now()));
  }, []);
  if (!live) return null;
  return (
    <p className={`text-sm text-ink-2 leading-relaxed ${className}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="inline-block -mt-0.5 mr-1.5 text-accent">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </svg>
      <span className="font-medium text-ink">{late ? "Last-minute gift?" : "Shipping for Christmas?"}</span>{" "}
      {late ? "Check the arrival date on Amazon before you order." : "Check the delivery date on Amazon and order early."}
    </p>
  );
}
