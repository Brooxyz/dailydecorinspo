"use client";

import { useState } from "react";

type Space = "living" | "bedroom" | "dining" | "hallway";

const RECT: [number, number][] = [
  [3, 5], [4, 6], [5, 7], [5, 8], [6, 9], [8, 10], [9, 12], [10, 14],
];
const ROUND = [4, 5, 6, 8, 10];
const fmt = ([a, b]: [number, number]) => `${a}' x ${b}'`;

const BED: Record<string, { width: number; rug: [number, number]; alt: string }> = {
  Twin: { width: 38, rug: [5, 8], alt: "or one 2.5' x 6' runner on the open side" },
  Full: { width: 54, rug: [6, 9], alt: "or a 5' x 8' if the bed is against a wall" },
  Queen: { width: 60, rug: [8, 10], alt: "or two 2.5' x 8' runners, one on each side" },
  King: { width: 76, rug: [9, 12], alt: "8' x 10' works too, with less rug showing" },
};

function living(lenFt: number, widFt: number) {
  const L = Math.max(lenFt, widFt);
  const W = Math.min(lenFt, widFt);
  // Leave 12-18 in of bare floor on every side: the rug can be at most room minus 2 ft
  const fits = RECT.filter(([a, b]) => b <= L - 2 && a <= W - 2);
  const best = fits[fits.length - 1];
  if (!best) return { main: "A 3' x 5' or smaller accent rug", note: "This room is very small: keep the rug off the walls by at least 8 in." };
  const showL = ((L - best[1]) / 2) * 12;
  const showW = ((W - best[0]) / 2) * 12;
  return {
    main: fmt(best),
    note: `That leaves about ${Math.round(showW)} in and ${Math.round(showL)} in of bare floor around it. Put at least the front legs of the sofa and chairs on the rug.`,
  };
}

function dining(shape: "rect" | "round", lenIn: number, widIn: number) {
  // Chairs need room to slide back: rug goes at least 24 in past the table on every side
  if (shape === "round") {
    const need = lenIn + 48;
    const d = ROUND.find((s) => s * 12 >= need);
    return d
      ? { main: `${d}' round`, note: `Your table needs at least ${Math.ceil(need / 12 * 10) / 10} ft across so chairs stay on the rug when pulled out.` }
      : { main: "Larger than 10' round", note: "Look for a large square rug instead." };
  }
  const nL = Math.max(lenIn, widIn) + 48;
  const nW = Math.min(lenIn, widIn) + 48;
  const r = RECT.find(([a, b]) => a * 12 >= nW && b * 12 >= nL);
  return r
    ? { main: fmt(r), note: `Minimum for your table: ${Math.ceil(nW / 12 * 10) / 10}' x ${Math.ceil(nL / 12 * 10) / 10}' (table plus 24 in on every side).` }
    : { main: "Larger than 10' x 14'", note: "Look for an oversized or custom rug." };
}

function hallway(lenFt: number, widIn: number) {
  // Runner about 8-12 in narrower than the hall, and 1-2 ft shorter
  const widths = [2, 2.5, 3].filter((w) => w * 12 <= widIn - 8);
  const w = widths[widths.length - 1];
  const lengths = [6, 8, 10, 12, 14].filter((l) => l <= lenFt - 1);
  const l = lengths[lengths.length - 1];
  if (!w || !l) return { main: "A small mat instead of a runner", note: "The hall is too narrow or short for a standard runner." };
  return { main: `${w}' x ${l}' runner`, note: "Leaves floor showing on both sides and at both ends, so the runner looks placed, not squeezed in." };
}

export function RugCalculator() {
  const [space, setSpace] = useState<Space>("living");
  const [roomL, setRoomL] = useState(14);
  const [roomW, setRoomW] = useState(12);
  const [bed, setBed] = useState("Queen");
  const [shape, setShape] = useState<"rect" | "round">("rect");
  const [tableL, setTableL] = useState(72);
  const [tableW, setTableW] = useState(40);
  const [hallL, setHallL] = useState(10);
  const [hallW, setHallW] = useState(42);

  let result: { main: string; note: string };
  if (space === "living") result = living(roomL, roomW);
  else if (space === "bedroom") {
    const b = BED[bed];
    const side = Math.round((b.rug[1] * 12 - b.width) / 2);
    result = { main: fmt(b.rug), note: `Turned sideways under the lower two-thirds of the bed, about ${side} in of rug shows on each side; ${b.alt}.` };
  } else if (space === "dining") result = dining(shape, tableL, tableW);
  else result = hallway(hallL, hallW);

  const field = "w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-accent";
  const num = (v: number, set: (n: number) => void, label: string, unit: string, min = 1, max = 60) => (
    <label className="block text-sm text-ink-2">
      {label} <span className="text-muted">({unit})</span>
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        value={v}
        onChange={(e) => set(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
        className={`${field} mt-1`}
      />
    </label>
  );

  const tabs: [Space, string][] = [["living", "Living room"], ["bedroom", "Bedroom"], ["dining", "Dining"], ["hallway", "Hall / entry"]];

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <p className="font-display text-2xl text-ink">Rug size calculator</p>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Choose a space">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={space === k}
            onClick={() => setSpace(k)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              space === k ? "bg-accent text-accent-ink border-accent" : "border-line text-ink-2 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {space === "living" && (
          <>
            {num(roomL, setRoomL, "Room length", "ft", 5, 40)}
            {num(roomW, setRoomW, "Room width", "ft", 5, 40)}
          </>
        )}
        {space === "bedroom" && (
          <label className="block text-sm text-ink-2 sm:col-span-2">
            Bed size
            <select value={bed} onChange={(e) => setBed(e.target.value)} className={`${field} mt-1`}>
              {Object.keys(BED).map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
        )}
        {space === "dining" && (
          <>
            <label className="block text-sm text-ink-2 sm:col-span-2">
              Table shape
              <select value={shape} onChange={(e) => setShape(e.target.value as "rect" | "round")} className={`${field} mt-1`}>
                <option value="rect">Rectangle or square</option>
                <option value="round">Round</option>
              </select>
            </label>
            {num(tableL, setTableL, shape === "round" ? "Table diameter" : "Table length", "in", 24, 140)}
            {shape === "rect" && num(tableW, setTableW, "Table width", "in", 24, 70)}
          </>
        )}
        {space === "hallway" && (
          <>
            {num(hallL, setHallL, "Hall length", "ft", 3, 40)}
            {num(hallW, setHallW, "Hall width", "in", 24, 96)}
          </>
        )}
      </div>

      <div className="mt-5 rounded-xl bg-surface-2 p-4" aria-live="polite">
        <p className="text-sm text-muted">Best fit</p>
        <p className="font-display text-3xl text-ink mt-1">{result.main}</p>
        <p className="text-sm text-ink-2 mt-2 leading-relaxed">{result.note}</p>
      </div>
    </div>
  );
}
