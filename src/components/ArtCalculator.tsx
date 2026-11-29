"use client";

import { useState } from "react";
import { CalcCard, NumberField, Presets, Result, Tabs } from "./CalcBits";
import { useUnits } from "./units";

type Mode = "wall" | "furniture";

export function ArtCalculator() {
  const u = useUnits();
  const [mode, setMode] = useState<Mode>("wall");
  const [artH, setArtH] = useState(24);
  const [drop, setDrop] = useState(3);
  const [center, setCenter] = useState(57);
  const [furnTop, setFurnTop] = useState(34);
  const [furnW, setFurnW] = useState(84);

  let rows: [string, string][];
  let note: string;
  if (mode === "wall") {
    // Center of the art at eye level (57-60 in), so the nail sits half the height above it, minus the drop
    const nail = center + artH / 2 - drop;
    rows = [
      ["Nail or hook height", `${u.len(nail)} from the floor`],
      ["Top of the frame", u.len(center + artH / 2)],
    ];
    note = `The middle of the art ends up at ${u.len(center)} (eye level). For a gallery wall, treat the whole group as one piece: use its total height and hang the center at the same ${u.len(center)}.`;
  } else {
    // 8 in above the furniture, art about 2/3 of the furniture's width
    const bottom = furnTop + 8;
    const nail = bottom + artH - drop;
    rows = [
      ["Nail or hook height", `${u.len(nail)} from the floor`],
      ["Art width to aim for", `${u.len(furnW * 0.6)} to ${u.len(furnW * 0.75)}`],
    ];
    note = `The bottom of the frame sits ${u.len(8)} above the furniture (${u.len(bottom)} from the floor), close enough that the two read as one group. Keep ${u.range(6, 10)} between them.`;
  }

  return (
    <CalcCard title="Where to put the nail" units={u}>
      <Tabs tabs={[["wall", "Open wall"], ["furniture", "Above a sofa, bed or console"]]} value={mode} onChange={setMode} label="Where the art goes" />
      {mode === "wall" ? (
        <Presets
          title="Common frame sizes"
          items={([["Small print", "11 x 14", 14], ["Medium print", "18 x 24", 24], ["Large print", "24 x 36", 36], ["Oversized", "30 x 40", 40]] as const).map(([label, size, h]) => ({
            label, detail: u.metric ? `${size} in, ${u.len(h)} tall` : `${size} in`, active: artH === h, apply: () => setArtH(h),
          }))}
        />
      ) : (
        <Presets
          title="Common US furniture"
          items={([["Sofa", 84, 34], ["Loveseat", 60, 34], ["Queen bed", 60, 48], ["King bed", 76, 48], ["Console or dresser", 48, 32]] as const).map(([label, w, top]) => ({
            label, detail: `${u.len(w)} wide, ${u.len(top)} tall`, active: furnW === w && furnTop === top, apply: () => { setFurnW(w); setFurnTop(top); },
          }))}
        />
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <NumberField label="Art height" kind="in" units={u} value={artH} onChange={setArtH} min={4} max={120} />
        <NumberField label="Top of frame to taut wire or hook" kind="in" units={u} value={drop} onChange={setDrop} min={0} max={30} step={0.25} />
        {mode === "wall" ? (
          <NumberField label={u.metric ? "Eye level (145 or 152)" : "Eye level (57 or 60)"} kind="in" units={u} value={center} onChange={setCenter} min={48} max={66} />
        ) : (
          <>
            <NumberField label="Top of the furniture" kind="in" units={u} value={furnTop} onChange={setFurnTop} min={10} max={60} />
            <NumberField label="Furniture width" kind="in" units={u} value={furnW} onChange={setFurnW} min={12} max={150} />
          </>
        )}
      </div>
      <Result rows={rows} note={note} />
    </CalcCard>
  );
}
