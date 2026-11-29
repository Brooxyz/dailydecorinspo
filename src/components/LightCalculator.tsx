"use client";

import { useState } from "react";
import { CalcCard, NumberField, Presets, Result, Tabs } from "./CalcBits";
import { useUnits } from "./units";

type Mode = "dining" | "room" | "island";

export function LightCalculator() {
  const u = useUnits();
  const [mode, setMode] = useState<Mode>("dining");
  const [tableW, setTableW] = useState(40);
  const [ceiling, setCeiling] = useState(8);
  const [roomL, setRoomL] = useState(12);
  const [roomW, setRoomW] = useState(12);
  const [island, setIsland] = useState(72);

  // 30-36 in above the table or counter on an 8 ft ceiling, plus 3 in for every extra foot
  const extra = Math.max(0, ceiling - 8) * 3;
  let rows: [string, string][];
  let note: string;
  if (mode === "dining") {
    rows = [
      ["Fixture width", u.range(Math.round(tableW / 2), Math.round((tableW * 2) / 3))],
      ["Bottom of fixture above table", u.range(30 + extra, 36 + extra)],
    ];
    note = `Half to two-thirds of the table's width, and at least ${u.len(6)} narrower than the table on each side so nobody bumps it when standing up.`;
  } else if (mode === "room") {
    // Rule of thumb: room length + width in feet = fixture width in inches
    const d = Math.round(roomL + roomW);
    rows = [
      ["Ceiling fixture width", `about ${u.len(d)}`],
      ["Clearance under it", ceiling <= 8 ? "Flush or semi-flush mount" : `At least ${u.ft(7)} to the floor`],
    ];
    note = u.metric
      ? `Rule of thumb: room length + width in feet = fixture width in inches (here ${d}", about ${u.len(d)}). Add lamps at different heights so the ceiling light is not the only light.`
      : `Room length plus width in feet = fixture width in inches (${roomL} + ${roomW} = ${d}"). Add lamps at different heights so the ceiling light is not the only light.`;
  } else {
    const n = island < 60 ? 1 : island <= 108 ? 2 : 3;
    // keep 6 in at each end and 6 in between shades
    const maxD = Math.floor((island - 12 - 6 * (n - 1)) / n);
    rows = [
      ["Pendants", `${n}`],
      ["Shade width, each", `up to ${u.len(Math.min(maxD, n === 1 ? 24 : 18))}`],
      ["Bottom above counter", u.range(30 + extra, 36 + extra)],
      ["Spacing", n > 1 ? `centers about ${u.len(Math.round(island / n))} apart` : "centered on the island"],
    ];
    note = `Keep at least ${u.len(6)} between the ends of the island and the nearest shade. Glass or open shades can go a little wider than solid ones.`;
  }

  return (
    <CalcCard title="Light fixture size calculator" units={u}>
      <Tabs tabs={[["dining", "Over a dining table"], ["island", "Kitchen island pendants"], ["room", "Ceiling light for a room"]]} value={mode} onChange={setMode} label="Fixture type" />
      {mode === "dining" && (
        <Presets
          title="Common dining tables"
          items={([["4 seats", 36], ["6 seats", 40], ["8 seats", 42]] as const).map(([label, w]) => ({
            label, detail: `${u.len(w)} wide`, active: tableW === w, apply: () => setTableW(w),
          }))}
        />
      )}
      {mode === "island" && (
        <Presets
          title="Common kitchen islands"
          items={([["Small island", 48], ["Standard island", 72], ["Large island", 96], ["Extra long", 120]] as const).map(([label, l]) => ({
            label, detail: `${u.len(l)} long`, active: island === l, apply: () => setIsland(l),
          }))}
        />
      )}
      {mode === "room" && (
        <Presets
          title="Common US rooms"
          items={([["Bedroom", 12, 12], ["Primary bedroom", 14, 16], ["Kitchen", 10, 12], ["Living room", 12, 18]] as const).map(([label, w, l]) => ({
            label, detail: u.dims(w, l), active: roomW === w && roomL === l, apply: () => { setRoomW(w); setRoomL(l); },
          }))}
        />
      )}
      <Presets
        title="Ceiling height"
        items={([8, 9, 10] as const).map((c) => ({
          label: u.metric ? `${(c * 0.3048).toFixed(1)} m` : `${c} ft`,
          detail: c === 8 ? "Most US homes" : c === 9 ? "Newer homes" : "Tall ceilings",
          active: ceiling === c,
          apply: () => setCeiling(c),
        }))}
      />
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {mode === "dining" && <NumberField label="Table width" kind="in" units={u} value={tableW} onChange={setTableW} min={24} max={72} />}
        {mode === "island" && <NumberField label="Island length" kind="in" units={u} value={island} onChange={setIsland} min={30} max={200} />}
        {mode === "room" && (
          <>
            <NumberField label="Room length" kind="ft" units={u} value={roomL} onChange={setRoomL} min={5} max={40} />
            <NumberField label="Room width" kind="ft" units={u} value={roomW} onChange={setRoomW} min={5} max={40} />
          </>
        )}
        <NumberField label="Ceiling height" kind="ft" units={u} value={ceiling} onChange={setCeiling} min={7} max={20} />
      </div>
      <Result rows={rows} note={note} />
    </CalcCard>
  );
}
