"use client";

import { useState } from "react";
import { CalcCard, NumberField, Result, Tabs } from "./CalcBits";

type Mode = "dining" | "room" | "island";

export function LightCalculator() {
  const [mode, setMode] = useState<Mode>("dining");
  const [tableW, setTableW] = useState(40);
  const [ceiling, setCeiling] = useState(8);
  const [roomL, setRoomL] = useState(12);
  const [roomW, setRoomW] = useState(12);
  const [island, setIsland] = useState(84);

  // 30-36 in above the table or counter on an 8 ft ceiling, plus 3 in for every extra foot
  const extra = Math.max(0, ceiling - 8) * 3;
  let rows: [string, string][];
  let note: string;
  if (mode === "dining") {
    rows = [
      ["Fixture width", `${Math.round(tableW / 2)}-${Math.round((tableW * 2) / 3)}"`],
      ["Bottom of fixture above table", `${30 + extra}-${36 + extra}"`],
    ];
    note = `Half to two-thirds of the table's width, and at least 6" narrower than the table on each side so nobody bumps it when standing up.`;
  } else if (mode === "room") {
    const d = roomL + roomW;
    rows = [
      ["Ceiling fixture width", `about ${d}"`],
      ["Clearance under it", ceiling <= 8 ? "Flush or semi-flush mount" : `At least 7 ft (84") to the floor`],
    ];
    note = `Room length plus width in feet = fixture width in inches (${roomL} + ${roomW} = ${d}"). Add lamps at different heights so the ceiling light is not the only light.`;
  } else {
    const n = island < 60 ? 1 : island <= 108 ? 2 : 3;
    // keep 6 in at each end and 6 in between shades
    const maxD = Math.floor((island - 12 - 6 * (n - 1)) / n);
    rows = [
      ["Pendants", `${n}`],
      ["Shade width, each", `up to ${Math.min(maxD, n === 1 ? 24 : 18)}"`],
      ["Bottom above counter", `${30 + extra}-${36 + extra}"`],
      ["Spacing", n > 1 ? `centers about ${Math.round(island / n)}" apart` : "centered on the island"],
    ];
    note = "Keep at least 6\" between the ends of the island and the nearest shade. Glass or open shades can go a little wider than solid ones.";
  }

  return (
    <CalcCard title="Light fixture size calculator">
      <Tabs tabs={[["dining", "Over a dining table"], ["island", "Kitchen island pendants"], ["room", "Ceiling light for a room"]]} value={mode} onChange={setMode} label="Fixture type" />
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {mode === "dining" && <NumberField label="Table width" unit="in" value={tableW} onChange={setTableW} min={24} max={72} />}
        {mode === "island" && <NumberField label="Island length" unit="in" value={island} onChange={setIsland} min={30} max={200} />}
        {mode === "room" && (
          <>
            <NumberField label="Room length" unit="ft" value={roomL} onChange={setRoomL} min={5} max={40} />
            <NumberField label="Room width" unit="ft" value={roomW} onChange={setRoomW} min={5} max={40} />
          </>
        )}
        <NumberField label="Ceiling height" unit="ft" value={ceiling} onChange={setCeiling} min={7} max={20} />
      </div>
      <Result rows={rows} note={note} />
    </CalcCard>
  );
}
