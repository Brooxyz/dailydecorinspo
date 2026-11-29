"use client";

import { useState } from "react";
import { CalcCard, NumberField, Result } from "./CalcBits";

const LENGTHS = [63, 84, 90, 95, 96, 102, 108, 120]; // common US panel lengths (in)
const RODS: [number, number][] = [[28, 48], [36, 72], [48, 84], [66, 120], [72, 144], [120, 170]];
const PANEL_WIDTH = 52; // a typical single panel is 50-54 in wide

export function CurtainCalculator() {
  const [winW, setWinW] = useState(48);
  const [winTop, setWinTop] = useState(84);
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

  const inputs = (
    <div className="mt-5 grid gap-4 sm:grid-cols-3">
      <NumberField label="Window width, frame to frame" unit="in" value={winW} onChange={setWinW} min={12} max={200} />
      <NumberField label="Floor to top of frame" unit="in" value={winTop} onChange={setWinTop} min={30} max={150} />
      <NumberField label="Floor to ceiling" unit="in" value={ceiling} onChange={setCeiling} min={72} max={240} />
    </div>
  );

  if (winTop + 4 > ceiling) {
    return (
      <CalcCard title="Curtain size calculator">
        {inputs}
        <Result rows={[["Check the numbers", "—"]]} note="The top of the window is too close to the ceiling. Use a ceiling-mounted track instead of a rod." />
      </CalcCard>
    );
  }

  const rows: [string, string][] = L
    ? [
        ["Panel length", `${L}"`],
        ["Hang the rod at", `${L + 1}" from the floor`],
        ["Rod width", `${rod}"${rodRange ? ` (a ${rodRange[0]}-${rodRange[1]}" rod)` : ""}`],
        ["Panels", `${panels} panels, about ${PANEL_WIDTH}" wide each`],
      ]
    : [
        ["Panel length", `Custom: ${Math.round(hi - 1)}"`],
        ["Hang the rod at", `${Math.round(hi)}" from the floor`],
        ["Rod width", `${rod}"`],
        ["Panels", `${panels} panels, about ${PANEL_WIDTH}" wide each`],
      ];

  return (
    <CalcCard title="Curtain size calculator">
      {inputs}
      <Result
        rows={rows}
        note={`That puts the rod ${L ? L + 1 - winTop : Math.round(hi - winTop)}" above the window and the hem about 1/2" off the floor ("kissing" it). With ring clips, measure the length from the bottom of the rings, not the rod.`}
      />
    </CalcCard>
  );

}
