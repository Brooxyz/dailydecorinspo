"use client";

import { useState } from "react";
import { CalcCard, NumberField, Result, Tabs } from "./CalcBits";

type Mode = "wall" | "furniture";
const r = (n: number) => Math.round(n * 4) / 4; // quarter inches

export function ArtCalculator() {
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
      ["Nail or hook height", `${r(nail)}" from the floor`],
      ["Top of the frame", `${r(center + artH / 2)}"`],
    ];
    note = `The middle of the art ends up at ${center}" (eye level). For a gallery wall, treat the whole group as one piece: use its total height and hang the center at the same ${center}".`;
  } else {
    // 8 in above the furniture, art about 2/3 of the furniture's width
    const bottom = furnTop + 8;
    const nail = bottom + artH - drop;
    rows = [
      ["Nail or hook height", `${r(nail)}" from the floor`],
      ["Art width to aim for", `${Math.round(furnW * 0.6)}-${Math.round(furnW * 0.75)}"`],
    ];
    note = `The bottom of the frame sits 8" above the furniture (${bottom}" from the floor), close enough that the two read as one group. Keep 6-10" between them.`;
  }

  return (
    <CalcCard title="Where to put the nail">
      <Tabs tabs={[["wall", "Open wall"], ["furniture", "Above a sofa, bed or console"]]} value={mode} onChange={setMode} label="Where the art goes" />
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <NumberField label="Art height" unit="in" value={artH} onChange={setArtH} min={4} max={120} />
        <NumberField label="Top of frame to taut wire or hook" unit="in" value={drop} onChange={setDrop} min={0} max={30} step={0.25} />
        {mode === "wall" ? (
          <NumberField label="Eye level (57 or 60)" unit="in" value={center} onChange={setCenter} min={48} max={66} />
        ) : (
          <>
            <NumberField label="Top of the furniture" unit="in" value={furnTop} onChange={setFurnTop} min={10} max={60} />
            <NumberField label="Furniture width" unit="in" value={furnW} onChange={setFurnW} min={12} max={150} />
          </>
        )}
      </div>
      <Result rows={rows} note={note} />
    </CalcCard>
  );
}
