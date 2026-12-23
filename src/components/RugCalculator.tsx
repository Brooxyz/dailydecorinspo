"use client";

import { useState } from "react";
import { CalcCard, NumberField, Presets, Tabs, calcField } from "./CalcBits";
import { useUnits, type Units } from "./units";
import { MatchList } from "./MatchList";
import type { Match } from "@/lib/matches";

type Space = "living" | "bedroom" | "dining" | "hallway";

const RECT: [number, number][] = [
  [3, 5], [4, 6], [5, 7], [5, 8], [6, 9], [8, 10], [9, 12], [10, 14],
];
const ROUND = [4, 5, 6, 8, 10];

const BED: Record<string, { width: number; rug: [number, number]; alt: (u: Units) => string }> = {
  Twin: { width: 38, rug: [5, 8], alt: (u) => `or one ${u.size(2.5, 6)} runner on the open side` },
  Full: { width: 54, rug: [6, 9], alt: (u) => `or a ${u.size(5, 8)} if the bed is against a wall` },
  Queen: { width: 60, rug: [8, 10], alt: (u) => `or two ${u.size(2.5, 8)} runners, one on each side` },
  King: { width: 76, rug: [9, 12], alt: (u) => `${u.size(8, 10)} works too, with less rug showing` },
};

function living(u: Units, lenFt: number, widFt: number) {
  const L = Math.max(lenFt, widFt);
  const W = Math.min(lenFt, widFt);
  // Leave 12-18 in of bare floor on every side: the rug can be at most room minus 2 ft
  const fits = RECT.filter(([a, b]) => b <= L - 2 && a <= W - 2);
  const best = fits[fits.length - 1];
  if (!best) return { main: `A ${u.size(3, 5)} or smaller accent rug`, note: `This room is very small: keep the rug at least ${u.len(8)} off the walls.` };
  return {
    main: u.size(best[0], best[1]),
    note: `That leaves about ${u.len(((W - best[0]) / 2) * 12)} and ${u.len(((L - best[1]) / 2) * 12)} of bare floor around it. Put at least the front legs of the sofa and chairs on the rug.`,
  };
}

function dining(u: Units, shape: "rect" | "round", lenIn: number, widIn: number) {
  // Chairs need room to slide back: rug goes at least 24 in past the table on every side
  if (shape === "round") {
    const need = lenIn + 48;
    const d = ROUND.find((s) => s * 12 >= need);
    return d
      ? { main: u.metric ? `${Math.round(d * 30.48)} cm round (${d}')` : `${d}' round`, note: `Your table needs a rug at least ${u.len(need)} across so chairs stay on it when pulled out.` }
      : { main: `Larger than ${u.ft(10)} round`, note: "Look for a large square rug instead." };
  }
  const nL = Math.max(lenIn, widIn) + 48;
  const nW = Math.min(lenIn, widIn) + 48;
  const r = RECT.find(([a, b]) => a * 12 >= nW && b * 12 >= nL);
  return r
    ? { main: u.size(r[0], r[1]), note: `Minimum for your table: ${u.len(nW)} x ${u.len(nL)} (the table plus ${u.len(24)} on every side).` }
    : { main: `Larger than ${u.size(10, 14)}`, note: "Look for an oversized or custom rug." };
}

function hallway(u: Units, lenFt: number, widIn: number) {
  // Runner about 8-12 in narrower than the hall, and 1-2 ft shorter
  const widths = [2, 2.5, 3].filter((w) => w * 12 <= widIn - 8);
  const w = widths[widths.length - 1];
  const lengths = [6, 8, 10, 12, 14].filter((l) => l <= lenFt - 1);
  const l = lengths[lengths.length - 1];
  if (!w || !l) return { main: "A small mat instead of a runner", note: "The hall is too narrow or short for a standard runner." };
  return { main: `${u.size(w, l)} runner`, note: "Leaves floor showing on both sides and at both ends, so the runner looks placed, not squeezed in." };
}

type Want = { kind: "rect" | "round" | "runner"; a: number; b: number } | null;

/** The size the calculator recommends, in feet, to match against the rugs in our rooms */
function wantSize(space: Space, roomL: number, roomW: number, bed: string, shape: "rect" | "round", tableL: number, tableW: number, hallL: number, hallW: number): Want {
  if (space === "living") {
    const L = Math.max(roomL, roomW), W = Math.min(roomL, roomW);
    const fits = RECT.filter(([a, b]) => b <= L - 2 && a <= W - 2);
    const best = fits[fits.length - 1];
    return best ? { kind: "rect", a: best[0], b: best[1] } : null;
  }
  if (space === "bedroom") return { kind: "rect", a: BED[bed].rug[0], b: BED[bed].rug[1] };
  if (space === "dining") {
    if (shape === "round") {
      const d = ROUND.find((s) => s * 12 >= tableL + 48);
      return d ? { kind: "round", a: d, b: d } : null;
    }
    const nL = Math.max(tableL, tableW) + 48, nW = Math.min(tableL, tableW) + 48;
    const r = RECT.find(([a, b]) => a * 12 >= nW && b * 12 >= nL);
    return r ? { kind: "rect", a: r[0], b: r[1] } : null;
  }
  const w = [2, 2.5, 3].filter((x) => x * 12 <= hallW - 8).pop();
  const l = [6, 8, 10, 12, 14].filter((x) => x <= hallL - 1).pop();
  return w && l ? { kind: "runner", a: w, b: l } : null;
}

export function RugCalculator({ rugs = [] }: { rugs?: Match[] }) {
  const u = useUnits();
  const [space, setSpace] = useState<Space>("living");
  const [roomL, setRoomL] = useState(13);
  const [roomW, setRoomW] = useState(11);
  const [bed, setBed] = useState("Queen");
  const [shape, setShape] = useState<"rect" | "round">("rect");
  const [tableL, setTableL] = useState(72);
  const [tableW, setTableW] = useState(40);
  const [hallL, setHallL] = useState(10);
  const [hallW, setHallW] = useState(36);

  let result: { main: string; note: string };
  if (space === "living") result = living(u, roomL, roomW);
  else if (space === "bedroom") {
    const b = BED[bed];
    const side = (b.rug[1] * 12 - b.width) / 2;
    result = { main: u.size(b.rug[0], b.rug[1]), note: `Turned sideways under the lower two-thirds of the bed, about ${u.len(side)} of rug shows on each side; ${b.alt(u)}.` };
  } else if (space === "dining") result = dining(u, shape, tableL, tableW);
  else result = hallway(u, hallL, hallW);

  // Rugs from our rooms: exact size first, then the same shape, then the rest
  const want = wantSize(space, roomL, roomW, bed, shape, tableL, tableW, hallL, hallW);
  const sameKind = (m: Match) => want && m.size && m.size.kind === want.kind;
  const exact = (m: Match) => sameKind(m) && m.size!.a === want!.a && m.size!.b === want!.b;
  const ranked = [...rugs].sort((x, y) => Number(exact(y)) - Number(exact(x)) || Number(sameKind(y)) - Number(sameKind(x)));
  const badges: Record<string, string> = {};
  for (const m of rugs) if (exact(m)) badges[m.key] = "Your size";
  const anyExact = Object.keys(badges).length > 0;

  return (
    <CalcCard title="Rug size calculator" units={u}>
      <Tabs tabs={[["living", "Living room"], ["bedroom", "Bedroom"], ["dining", "Dining"], ["hallway", "Hall / entry"]]} value={space} onChange={setSpace} label="Choose a space" />

      {space === "living" && (
        <Presets
          title="Common US living rooms"
          items={([["Small apartment", 9, 11], ["Average", 11, 13], ["Large", 12, 18], ["Open plan", 16, 20]] as const).map(([label, w, l]) => ({
            label, detail: u.dims(w, l), active: roomW === w && roomL === l, apply: () => { setRoomW(w); setRoomL(l); },
          }))}
        />
      )}
      {space === "dining" && (
        <Presets
          title="Common dining tables"
          items={([["4 seats, round", "round", 48, 48], ["4 seats", "rect", 48, 36], ["6 seats", "rect", 72, 40], ["8 seats", "rect", 96, 42]] as const).map(([label, sh, l, w]) => ({
            label, detail: sh === "round" ? `${u.len(l)} round` : `${u.len(l)} x ${u.len(w)}`,
            active: shape === sh && tableL === l && (sh === "round" || tableW === w),
            apply: () => { setShape(sh); setTableL(l); setTableW(w); },
          }))}
        />
      )}
      {space === "hallway" && (
        <Presets
          title="Common US halls and entries"
          items={([["Standard hall", 10, 36], ["Long hall", 16, 42], ["Wide entry", 8, 60]] as const).map(([label, l, w]) => ({
            label, detail: `${u.len(w)} wide, ${u.ft(l)} long`, active: hallL === l && hallW === w, apply: () => { setHallL(l); setHallW(w); },
          }))}
        />
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {space === "living" && (
          <>
            <NumberField label="Room length" kind="ft" units={u} value={roomL} onChange={setRoomL} min={5} max={40} />
            <NumberField label="Room width" kind="ft" units={u} value={roomW} onChange={setRoomW} min={5} max={40} />
          </>
        )}
        {space === "bedroom" && (
          <div className="sm:col-span-2">
            <p className="text-sm text-muted">Bed size</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(BED).map(([b, v]) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={bed === b}
                  onClick={() => setBed(b)}
                  className={`text-left rounded-xl border px-3 py-2 text-sm transition-colors ${
                    bed === b ? "border-accent bg-surface-2 text-ink" : "border-line text-ink-2 hover:border-muted hover:text-ink"
                  }`}
                >
                  <span className="block font-semibold">{b}</span>
                  <span className="block text-xs text-muted">{u.len(v.width)} wide</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {space === "dining" && (
          <>
            <label className="block text-sm text-ink-2 sm:col-span-2">
              Table shape
              <select value={shape} onChange={(e) => setShape(e.target.value as "rect" | "round")} className={`${calcField} mt-1`}>
                <option value="rect">Rectangle or square</option>
                <option value="round">Round</option>
              </select>
            </label>
            <NumberField label={shape === "round" ? "Table diameter" : "Table length"} kind="in" units={u} value={tableL} onChange={setTableL} min={24} max={140} />
            {shape === "rect" && <NumberField label="Table width" kind="in" units={u} value={tableW} onChange={setTableW} min={24} max={70} />}
          </>
        )}
        {space === "hallway" && (
          <>
            <NumberField label="Hall length" kind="ft" units={u} value={hallL} onChange={setHallL} min={3} max={40} />
            <NumberField label="Hall width" kind="in" units={u} value={hallW} onChange={setHallW} min={24} max={96} />
          </>
        )}
      </div>

      <div className="mt-5 rounded-xl bg-surface-2 p-4" aria-live="polite">
        <p className="text-sm text-muted">Best fit</p>
        <p className="font-display text-3xl text-ink mt-1">{result.main}</p>
        <p className="text-sm text-ink-2 mt-2 leading-relaxed">{result.note}</p>
        {u.metric && <p className="text-xs text-muted mt-2">Rugs on Amazon US are sold in feet; the size in brackets is the one to search for.</p>}
      </div>
      <MatchList
        title={anyExact ? "Rugs from our rooms in your size" : "Rugs from our rooms"}
        note={
          want
            ? `${anyExact ? "Marked ones are linked in your size. " : ""}Many rug listings offer several sizes: look for ${want.kind === "round" ? `${want.a}' round` : `${want.a}' x ${want.b}'`} on the Amazon page.`
            : "Many rug listings offer several sizes: look for yours on the Amazon page."
        }
        items={ranked}
        badges={badges}
      />
    </CalcCard>
  );
}
