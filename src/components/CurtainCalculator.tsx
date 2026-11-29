"use client";

import { useState } from "react";
import { CalcCard, NumberField, Presets, Result } from "./CalcBits";
import { useUnits } from "./units";
import { MatchList } from "./MatchList";
import type { Match } from "@/lib/matches";

const LENGTHS = [63, 84, 90, 95, 96, 102, 108, 120]; // common US panel lengths (in)
const RODS: [number, number][] = [[28, 48], [36, 72], [48, 84], [66, 120], [72, 144], [120, 170]];
const PANEL_WIDTH = 52; // a typical single panel is 50-54 in wide

export function CurtainCalculator({ curtains = [] }: { curtains?: Match[] }) {
  const u = useUnits();
  const [winW, setWinW] = useState(48);
  const [winTop, setWinTop] = useState(80);
  const [ceiling, setCeiling] = useState(96);

  // Wide: rod 10 in past the frame on each side, so open panels sit on the wall, not the glass
  const rod = winW + 20;
  const rodRange = RODS.find(([a, b]) => a <= rod && b >= rod);
  // Full look: total fabric width about 2x the rod
  let panels = Math.ceil((rod * 2) / PANEL_WIDTH);
  if (panels % 2) panels += 1;
  // High: rod at least 4 in above the frame and at most 2 in under the ceiling.
  // Pick the longest standard length whose rod height (length + 1 in) fits that window.
  const lo = winTop + 4;
  const hi = ceiling - 2;
  const fit = LENGTHS.filter((L) => L + 1 >= lo && L + 1 <= hi);
  const L = fit[fit.length - 1];
  // Amazon US sells panels in inches: in metric mode show the inch size too
  const panelLen = (i: number) => (u.metric ? `${u.len(i)} (${i}")` : u.len(i));

  // Typical US windows: top of the frame at 80" (standard door/window head height), 8 or 9 ft ceilings
  const presets = (
    <Presets
      title="Common US windows"
      items={([
        ["Single window", 36, 80, 96, "8 ft ceiling"],
        ["Wide window", 48, 80, 96, "8 ft ceiling"],
        ["Sliding glass door", 72, 80, 96, "8 ft ceiling"],
        ["Picture window", 72, 84, 108, "9 ft ceiling"],
      ] as const).map(([label, w, top, c, ceil]) => ({
        label,
        detail: `${u.len(w)} wide, ${u.metric ? `${(c * 0.0254).toFixed(1)} m ceiling` : ceil}`,
        active: winW === w && winTop === top && ceiling === c,
        apply: () => { setWinW(w); setWinTop(top); setCeiling(c); },
      }))}
    />
  );

  const inputs = (
    <div className="mt-5 grid gap-4 sm:grid-cols-3">
      <NumberField label="Window width, frame to frame" kind="in" units={u} value={winW} onChange={setWinW} min={12} max={200} />
      <NumberField label="Floor to top of frame" kind="in" units={u} value={winTop} onChange={setWinTop} min={30} max={150} />
      <NumberField label="Floor to ceiling" kind="in" units={u} value={ceiling} onChange={setCeiling} min={72} max={240} />
    </div>
  );

  if (winTop + 4 > ceiling) {
    return (
      <CalcCard title="Curtain size calculator" units={u}>
        {presets}
        {inputs}
        <Result rows={[["Check the numbers", "—"]]} note="The top of the window is too close to the ceiling. Use a ceiling-mounted track instead of a rod." />
      </CalcCard>
    );
  }

  const rows: [string, string][] = L
    ? [
        ["Panel length", panelLen(L)],
        ["Hang the rod at", `${u.len(L + 1)} from the floor`],
        ["Rod width", `${u.len(rod)}${rodRange ? ` (a ${u.range(rodRange[0], rodRange[1])} rod)` : ""}`],
        ["Panels", `${panels} panels, about ${u.len(PANEL_WIDTH)} wide each`],
      ]
    : [
        ["Panel length", `Custom: ${u.len(Math.round(hi - 1))}`],
        ["Hang the rod at", `${u.len(Math.round(hi))} from the floor`],
        ["Rod width", u.len(rod)],
        ["Panels", `${panels} panels, about ${u.len(PANEL_WIDTH)} wide each`],
      ];

  return (
    <CalcCard title="Curtain size calculator" units={u}>
      {presets}
      {inputs}
      <Result
        rows={rows}
        note={`That puts the rod ${u.len(L ? L + 1 - winTop : Math.round(hi - winTop))} above the window and the hem about ${u.metric ? "1 cm" : '1/2"'} off the floor ("kissing" it). With ring clips, measure the length from the bottom of the rings, not the rod.`}
      />
      <MatchList
        title={L && curtains.some((m) => m.size?.a === L) ? "Curtains from our rooms in your length" : "Curtains from our rooms"}
        note={`Curtain listings usually come in several lengths${L ? `: pick ${L}" on the Amazon page` : ""}. Buy ${panels} panels (many listings are a pair).`}
        items={[...curtains].sort((x, y) => Number(y.size?.a === L) - Number(x.size?.a === L))}
        badges={Object.fromEntries(curtains.filter((m) => L && m.size?.a === L).map((m) => [m.key, "Your length"]))}
      />
    </CalcCard>
  );
}
