"use client";

import { useEffect, useState } from "react";

// One unit setting for every calculator on the site. Math stays in inches/feet; only display converts.
// Default: imperial for US English browsers, metric elsewhere; the choice is remembered in this browser.
const KEY = "ddi-units";
const EVT = "ddi-units-change";

function initial(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "metric";
  } catch {}
  if (typeof navigator === "undefined") return false;
  const lang = navigator.language || "en-US";
  return !/^en-(US|LR)$/i.test(lang) && !/^my/i.test(lang);
}

export type Units = {
  metric: boolean;
  setMetric: (m: boolean) => void;
  /** a length given in inches: 30" or 76 cm */
  len: (inches: number) => string;
  /** a range in inches: 30-36" or 76-91 cm */
  range: (a: number, b: number) => string;
  /** a length in feet: 8' or 2.4 m */
  ft: (feet: number) => string;
  /** a rug or panel size in feet; metric shows cm with the US size after it, since Amazon US lists feet */
  size: (a: number, b: number) => string;
  /** a room footprint in feet: 12' x 18' or 3.7 x 5.5 m */
  dims: (a: number, b: number) => string;
  /** unit labels for inputs */
  inLabel: string;
  ftLabel: string;
};

export function useUnits(): Units {
  const [metric, set] = useState(false);
  useEffect(() => {
    set(initial());
    const on = (e: Event) => set((e as CustomEvent<boolean>).detail);
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  const setMetric = (m: boolean) => {
    try {
      localStorage.setItem(KEY, m ? "metric" : "imperial");
    } catch {}
    window.dispatchEvent(new CustomEvent(EVT, { detail: m }));
  };
  const cm = (i: number) => Math.round(i * 2.54);
  const fmtFt = (f: number) => { const n = Math.round(f * 12), r = n % 12; return r ? `${(n - r) / 12}' ${r}"` : `${n / 12}'`; };
  return {
    metric,
    setMetric,
    len: (i) => (metric ? `${cm(i)} cm` : `${Math.round(i * 4) / 4}"`),
    range: (a, b) => (metric ? `${cm(a)}-${cm(b)} cm` : `${a}-${b}"`),
    ft: (f) => (metric ? `${(f * 0.3048).toFixed(1)} m` : fmtFt(f)),
    size: (a, b) =>
      metric ? `${Math.round(a * 30.48)} x ${Math.round(b * 30.48)} cm (${fmtFt(a)} x ${fmtFt(b)})` : `${fmtFt(a)} x ${fmtFt(b)}`,
    dims: (a, b) => (metric ? `${(a * 0.3048).toFixed(1)} x ${(b * 0.3048).toFixed(1)} m` : `${fmtFt(a)} x ${fmtFt(b)}`),
    inLabel: metric ? "cm" : "in",
    ftLabel: metric ? "m" : "ft",
  };
}

export function UnitToggle({ units }: { units: Units }) {
  return (
    <div className="inline-flex rounded-full border border-line p-0.5 text-xs font-semibold" role="group" aria-label="Units">
      {[
        [false, "in / ft"],
        [true, "cm / m"],
      ].map(([m, label]) => (
        <button
          key={String(m)}
          type="button"
          aria-pressed={units.metric === m}
          onClick={() => units.setMetric(m as boolean)}
          className={`px-3 py-1 rounded-full transition-colors ${
            units.metric === m ? "bg-accent text-accent-ink" : "text-ink-2 hover:text-ink"
          }`}
        >
          {label as string}
        </button>
      ))}
    </div>
  );
}
