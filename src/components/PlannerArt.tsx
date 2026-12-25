import type { ReactNode } from "react";
import type { Item, ItemKind, Fixed, Room } from "@/lib/planner";
import { armsOf, cuts, fixedRect, wallAt } from "@/lib/planner";
import type { Palette } from "@/lib/plannerStyle";

// Top-down drawings for the room planner, 1 unit = 1 inch. Each piece is drawn with its back at the top.
const EDGE = "#2b2622";
const line = { stroke: EDGE, strokeWidth: 1, strokeOpacity: 0.55 } as const;

/** one piece in its own frame: origin in the middle, back at the top, w across, d down */
export function PieceShape({ item: i, p }: { item: Pick<Item, "kind" | "w" | "d" | "round" | "flip" | "as">; p: Palette }): ReactNode {
  const w = i.w, d = i.d, x = -w / 2, y = -d / 2;
  switch (i.kind) {
    case "rug":
      if (i.round) return <g><circle r={w / 2} fill={p.rug} /><circle r={w / 2 - 6} fill="none" stroke={p.rug2} strokeWidth={3} /></g>;
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={1.5} fill={p.rug} />
          <rect x={x + 5} y={y + 5} width={w - 10} height={d - 10} fill="none" stroke={p.rug2} strokeWidth={3} />
        </g>
      );
    case "sofa": {
      const n = w > 100 ? 4 : w > 78 ? 3 : 2, cw = (w - 14) / n;
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={5} fill={p.soft} {...line} />
          {Array.from({ length: n }, (_, k) => <rect key={k} x={x + 7 + k * cw + 0.7} y={y + 9} width={cw - 1.4} height={d - 10.5} rx={3} fill="#fff" fillOpacity={0.35} {...line} />)}
          <rect x={x + 9} y={y + 7} width={15} height={7} rx={3} fill={p.accent} />
          <rect x={w / 2 - 24} y={y + 7} width={15} height={7} rx={3} fill={p.rug2} />
        </g>
      );
    }
    case "sectional": {
      const s = Math.min(36, d), c = 30, cx = i.flip ? x : w / 2 - c, bx = i.flip ? x + c : x;
      return (
        <g>
          <path d={i.flip ? `M${x} ${y}h${w}v${s}h${-(w - c)}v${d - s}h${-c}z` : `M${x} ${y}h${w}v${d}h${-c}v${-(d - s)}h${-(w - c)}z`} fill={p.soft} strokeLinejoin="round" {...line} />
          <rect x={cx + 4} y={y + 9} width={c - 8} height={d - 13} rx={3} fill="#fff" fillOpacity={0.35} {...line} />
          {[0, 1].map((k) => <rect key={k} x={bx + 3 + k * ((w - c - 4) / 2)} y={y + 9} width={(w - c - 8) / 2} height={s - 11} rx={3} fill="#fff" fillOpacity={0.35} {...line} />)}
          <rect x={bx + 10} y={y + 7} width={15} height={7} rx={3} fill={p.accent} />
        </g>
      );
    }
    case "chair":
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={9} fill="#fff" />
          <rect x={x} y={y} width={w} height={d} rx={9} fill={p.accent} fillOpacity={0.75} {...line} />
          <rect x={x + 6} y={y + 8} width={w - 12} height={d - 10} rx={5} fill="#fff" fillOpacity={0.35} {...line} />
        </g>
      );
    case "recliner":
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={8} fill={p.soft} {...line} />
          <rect x={x + 7} y={y + 10} width={w - 14} height={d * 0.5} rx={4} fill="#fff" fillOpacity={0.35} {...line} />
          <rect x={x + 7} y={y + 11 + d * 0.5} width={w - 14} height={d * 0.5 - 13} rx={3} fill={p.rug2} fillOpacity={0.55} {...line} />
        </g>
      );
    case "chaise": {
      const arm = w > 40 ? 8 : 3; // the deep ones have arms
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={7} fill={p.soft} {...line} />
          <rect x={x + arm} y={y + 14} width={w - 2 * arm} height={d - 17} rx={5} fill="#fff" fillOpacity={0.35} {...line} />
          <rect x={x + arm + 2} y={y + 5} width={w - 2 * arm - 4} height={8} rx={3} fill={p.accent} />
        </g>
      );
    }
    case "cart":
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={3} fill="#fff" fillOpacity={0.7} stroke={p.metal} strokeWidth={1.8} />
          <circle cx={-w * 0.25} r={2.8} fill={p.accent} /><circle cx={-w * 0.05} cy={-1.5} r={2.2} fill={p.rug2} /><circle cx={w * 0.22} r={3.4} fill="none" stroke={p.metal} strokeWidth={1.2} />
        </g>
      );
    case "mirror":
      return <g><rect x={x} y={y} width={w} height={d} fill={EDGE} fillOpacity={0.12} /><rect x={x} y={d / 2 - 3} width={w} height={3} rx={1} fill="#cfe3ea" stroke={p.metal} strokeWidth={1.2} /></g>;
    case "piano":
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={2} fill="#33291f" {...line} />
          <rect x={x + 3} y={d / 2 - 8} width={w - 6} height={6.5} fill="#fff" />
          {Array.from({ length: Math.floor((w - 8) / 4) }, (_, k) => <path key={k} d={`M${x + 6 + k * 4} ${d / 2 - 8}v4`} stroke="#1b1b1b" strokeWidth={1.6} />)}
        </g>
      );
    case "petbed":
      return <g><rect x={x} y={y} width={w} height={d} rx={Math.min(w, d) / 2.4} fill={p.rug2} {...line} /><rect x={x + 5} y={y + 5} width={w - 10} height={d - 10} rx={Math.min(w, d) / 3} fill="#fff" fillOpacity={0.5} {...line} /></g>;
    case "other": {
      const plain = !i.as || ["oval", "half", "corner", "l"].includes(i.as);
      if (!plain && i.as !== "other") return <PieceShape item={{ ...i, kind: i.as as ItemKind, as: undefined }} p={p} />;
      const look = { fill: "#fff", fillOpacity: 0.75, stroke: EDGE, strokeWidth: 1.2, strokeDasharray: "4 3" }, [s, c] = armsOf(w, d);
      return (
        <g>
          {i.round ? <circle r={w / 2} {...look} />
            : i.as === "oval" ? <ellipse rx={w / 2} ry={d / 2} {...look} />
            : i.as === "half" ? <path d={`M${x} ${y}h${w}A${w / 2} ${d} 0 0 1 ${x} ${y}z`} {...look} />
            : i.as === "corner" ? <path d={`M${x} ${y}h${w}L${x} ${-y}z`} {...look} />
            : i.as === "l" ? <path d={i.flip ? `M${x} ${y}h${w}v${s}h${-(w - c)}v${d - s}h${-c}z` : `M${x} ${y}h${w}v${d}h${-c}v${-(d - s)}h${-(w - c)}z`} {...look} />
            : <rect x={x} y={y} width={w} height={d} rx={2} {...look} />}
        </g>
      );
    }
    case "bed":
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={3} fill={p.wood} {...line} />
          <rect x={x + 2} y={y + 4} width={w - 4} height={d - 6} rx={3} fill="#fbf8f3" {...line} />
          {(w > 50 ? [-1, 1] : [0]).map((k) => <rect key={k} x={(k * w) / 4 - (w > 50 ? w / 5 : w / 3)} y={y + 8} width={w > 50 ? w / 2.5 : w / 1.5} height={14} rx={4} fill="#fff" {...line} />)}
          <rect x={x + 2} y={y + 30} width={w - 4} height={d - 32} rx={3} fill={p.soft} {...line} />
          <rect x={x + 2} y={d / 2 - 24} width={w - 4} height={15} fill={p.accent} fillOpacity={0.8} />
        </g>
      );
    case "tv":
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={2} fill={p.wood} {...line} />
          <rect x={-w * 0.36} y={-1.5} width={w * 0.72} height={3} rx={1} fill="#1b1b1b" />
        </g>
      );
    case "dining":
      return i.round ? <circle r={w / 2} fill={p.wood} {...line} /> : <rect x={x} y={y} width={w} height={d} rx={3} fill={p.wood} {...line} />;
    case "desk":
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} rx={2} fill={p.wood} {...line} />
          <rect x={-11} y={y + 4} width={22} height={2.6} fill="#1b1b1b" />
        </g>
      );
    case "seat":
      return (
        <g>
          <rect x={x + 1} y={y + 1} width={w - 2} height={d - 2} rx={3} fill={p.soft} {...line} />
          <path d={`M${x + 2} ${y + 1}H${w / 2 - 2}`} stroke={EDGE} strokeOpacity={0.7} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      );
    case "deskchair":
      return (
        <g>
          <circle r={w / 2 - 1} fill="none" stroke={EDGE} strokeOpacity={0.25} strokeWidth={1.4} strokeDasharray="5 4" />
          <rect x={x + w * 0.14} y={y + d * 0.2} width={w * 0.72} height={d * 0.66} rx={6} fill={p.soft} {...line} />
          <rect x={x + w * 0.18} y={y + d * 0.1} width={w * 0.64} height={d * 0.17} rx={3} fill={p.soft} {...line} />
        </g>
      );
    case "ottoman":
      return i.round
        ? <g><circle r={w / 2} fill={p.accent} fillOpacity={0.75} {...line} /><circle r={2} fill={EDGE} fillOpacity={0.4} /></g>
        : <rect x={x} y={y} width={w} height={d} rx={5} fill={p.accent} fillOpacity={0.75} {...line} />;
    case "bench":
      return <g><rect x={x} y={y} width={w} height={d} rx={3} fill={p.wood} {...line} /><rect x={x + 3} y={y + 2.5} width={w - 6} height={d - 5} rx={3} fill={p.soft} {...line} /></g>;
    case "plant":
      return (
        <g>
          {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={0} cy={-6.5} rx={4} ry={6.5} fill="#6f8a5b" stroke="#4e6540" strokeWidth={0.7} transform={`rotate(${a})`} />)}
          <circle r={3} fill="#4e6540" />
        </g>
      );
    case "lamp":
      return <g><circle r={w / 2} fill="#fff3cf" stroke={p.metal} strokeWidth={1.6} /><circle r={2} fill={p.metal} /></g>;
    case "stools":
      return <g>{[-w / 4, w / 4].map((k) => <circle key={k} cx={k} cy={0} r={7.5} fill={p.soft} stroke={p.wood} strokeWidth={1.6} />)}</g>;
    case "bookcase":
      return (
        <g>
          <rect x={x} y={y} width={w} height={d} fill={p.wood} {...line} />
          {[0.12, 0.2, 0.3, 0.5, 0.58, 0.72, 0.82].map((k, n) => <rect key={k} x={x + w * k} y={y + 3} width={2.4} height={d - 5} fill={[p.accent, p.soft, p.rug2][n % 3]} />)}
        </g>
      );
    default: // coffee, side, nightstand, dresser, sideboard, console
      return i.round
        ? <g><circle r={w / 2} fill={p.wood} {...line} /><circle r={w / 2 - 2.5} fill="none" stroke={p.metal} strokeWidth={1.2} /></g>
        : (
          <g>
            <rect x={x} y={y} width={w} height={d} rx={2} fill={p.wood} {...line} />
            {(i.kind === "dresser" || i.kind === "cabinet") && [-1, 1].map((k) => <path key={k} d={`M${(k * w) / 4 - 4} ${d / 2 - 2.5}h8`} stroke={p.metal} strokeWidth={1.6} />)}
            {i.kind === "nightstand" && <circle r={4.5} fill="#fff3cf" stroke={p.metal} strokeWidth={1} />}
          </g>
        );
  }
}

/** doors, windows, kitchen and other things that stay where they are */
export function FixedShape({ room, f, on }: { room: Room; f: Fixed; on: boolean }) {
  const r = fixedRect(room, f), T = 5;
  const vert = f.side === "e" || f.side === "w";
  const hue = on ? "var(--accent)" : EDGE;
  const wall = wallAt(room, f);
  if (["door", "opening", "window", "closet"].includes(f.kind)) {
    const at = f.side === "n" || f.side === "w" ? wall - T : wall;
    const gap = vert ? { x: at, y: f.pos, width: T, height: f.len } : { x: f.pos, y: at, width: f.len, height: T };
    if (f.kind === "window") return (
      <g>
        <rect {...gap} fill="#cfe3ea" stroke={hue} strokeWidth={on ? 2.4 : 1} />
        <path d={vert ? `M${at + T / 2} ${f.pos}v${f.len}` : `M${f.pos} ${at + T / 2}h${f.len}`} stroke={hue} strokeWidth={0.9} />
      </g>
    );
    if (f.kind === "closet") return (
      <g>
        <rect {...gap} fill="var(--well)" stroke={hue} strokeWidth={on ? 2.4 : 1} />
        <path d={vert ? `M${at + 1.6} ${f.pos}v${f.len * 0.55}M${at + 3.4} ${f.pos + f.len * 0.45}v${f.len * 0.55}` : `M${f.pos} ${at + 1.6}h${f.len * 0.55}M${f.pos + f.len * 0.45} ${at + 3.4}h${f.len * 0.55}`} stroke={hue} strokeWidth={1.4} />
      </g>
    );
    const o1 = f.out ? -1 : 1, inX = (f.side === "w" ? 1 : -1) * o1, inY = (f.side === "n" ? 1 : -1) * o1, L = f.len;
    // hinge at the start of the gap, or at its end when flipped
    const h = f.flip ? f.pos + L : f.pos, o = f.flip ? f.pos : f.pos + L;
    const bx = wall, by = wall;
    return (
      <g>
        <rect {...gap} fill="var(--well)" stroke={on ? hue : "none"} strokeWidth={2} />
        {f.kind === "door" && (vert
          ? <path d={`M${bx} ${h}h${inX * L}A${L} ${L} 0 0 ${(inX > 0) === !!f.flip ? 0 : 1} ${bx} ${o}`} fill="none" stroke={hue} strokeWidth={1.4} />
          : <path d={`M${h} ${by}v${inY * L}A${L} ${L} 0 0 ${(inY > 0) === !!f.flip ? 1 : 0} ${o} ${by}`} fill="none" stroke={hue} strokeWidth={1.4} />)}
      </g>
    );
  }
  const s = { stroke: hue, strokeWidth: on ? 2.4 : 1 };
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, long = r.w >= r.h;
  return (
    <g>
      <rect {...{ x: r.x, y: r.y, width: r.w, height: r.h }} fill={f.kind === "column" ? "#4a4540" : f.kind === "radiator" ? "#e7e5e1" : f.kind === "fireplace" ? "#8c7f74" : "#dedad3"} {...s} />
      {f.kind === "stairs" && Array.from({ length: Math.max(1, Math.round((long ? r.w : r.h) / 10) - 1) }, (_, k) => <path key={k} d={long ? `M${r.x + (k + 1) * 10} ${r.y}v${r.h}` : `M${r.x} ${r.y + (k + 1) * 10}h${r.w}`} stroke={EDGE} strokeOpacity={0.55} />)}
      {f.kind === "stairs" && <path d={long ? `M${r.x + 6} ${cy}h${r.w - 14}m-5 -5l5 5l-5 5` : `M${cx} ${r.y + 6}v${r.h - 14}m-5 -5l5 5l5 -5`} fill="none" stroke={EDGE} strokeWidth={1.4} />}
      {f.kind === "counter" && f.len >= 70 && (
        <g fill="none" stroke={EDGE} strokeOpacity={0.6}>
          {long ? <rect x={cx - f.len * 0.3} y={cy - 7} width={20} height={14} rx={2} /> : <rect x={cx - 7} y={cy - f.len * 0.3} width={14} height={20} rx={2} />}
          {[[-5, -5], [5, -5], [-5, 5], [5, 5]].map(([a, b]) => <circle key={`${a}${b}`} cx={cx + a + (long ? f.len * 0.25 : 0)} cy={cy + b + (long ? 0 : f.len * 0.25)} r={3.4} />)}
        </g>
      )}
      {f.kind === "fireplace" && <rect x={long ? r.x + r.w * 0.22 : r.x + 2} y={long ? r.y + 2 : r.y + r.h * 0.22} width={long ? r.w * 0.56 : r.w - 4} height={long ? r.h - 4 : r.h * 0.56} fill="#3b302a" />}
      {f.kind === "radiator" && Array.from({ length: Math.floor(f.len / 6) }, (_, k) => <path key={k} d={long ? `M${r.x + 4 + k * 6} ${r.y + 1.5}v${r.h - 3}` : `M${r.x + 1.5} ${r.y + 4 + k * 6}h${r.w - 3}`} stroke={EDGE} strokeOpacity={0.4} />)}
    </g>
  );
}

/** the outline of the room, with the missing corners taken off */
export function outline(room: Room): [number, number][] {
  const { w, h, notch: n } = room, a = n?.w ?? 0, b = n?.h ?? 0, gone = cuts(room).map((c) => c.corner);
  const bent = (p: [number, number][]) => (n?.slant ? [p[0], p[2]] : p);
  return [
    ...(gone.includes("nw") ? bent([[0, b], [a, b], [a, 0]]) : [[0, 0] as [number, number]]),
    ...(gone.includes("ne") ? bent([[w - a, 0], [w - a, b], [w, b]]) : [[w, 0] as [number, number]]),
    ...(gone.includes("se") ? bent([[w, h - b], [w - a, h - b], [w - a, h]]) : [[w, h] as [number, number]]),
    ...(gone.includes("sw") ? bent([[a, h], [a, h - b], [0, h - b]]) : [[0, h] as [number, number]]),
  ];
}
/** floor and walls */
export function Shell({ room, floor }: { room: Room; floor: string }) {
  return <path d={`M${outline(room).map((q) => q.join(" ")).join("L")}Z`} fill={floor} stroke={EDGE} strokeWidth={10} strokeLinejoin="miter" paintOrder="stroke" />;
}
