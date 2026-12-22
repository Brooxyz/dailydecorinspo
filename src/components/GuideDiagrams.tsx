// Small line diagrams for the size guides: one per section, so the rules are seen, not only read.
// Pure SVG drawn with the theme tokens, so they follow light/dark mode and stay quiet next to the text.
// Numbers match the guide text; change both together.
import type { ReactNode } from "react";
import { DrawIn } from "@/components/GuideAnim";

const INK = "var(--ink-2)";
const FILL = "var(--surface-2)";
const ACC = "var(--accent)";
const MUTED = "var(--muted)";
const LINE = "var(--line)";

function Fig({ label, caption, children, h = 180 }: { label: string; caption?: string; children: ReactNode; h?: number }) {
  return (
    <figure className="rounded-2xl border border-line bg-surface p-3">
      <DrawIn>
        <svg viewBox={`0 0 240 ${h}`} role="img" aria-label={label} className="w-full h-auto" fontFamily="inherit">
          {children}
        </svg>
      </DrawIn>
      {caption && <figcaption className="mt-1 text-xs text-muted text-center leading-snug">{caption}</figcaption>}
    </figure>
  );
}

/** Label text in the diagram */
function T({ x, y, children, anchor = "middle", size = 11.5, fill = MUTED }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end"; size?: number; fill?: string }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={fill} fontWeight={600}>
      {children}
    </text>
  );
}

/** Dimension line with end ticks */
function Dim({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const v = x1 === x2;
  return (
    <g stroke={ACC} strokeWidth={1.4}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray="3 2" />
      {v ? (
        <>
          <line x1={x1 - 4} y1={y1} x2={x1 + 4} y2={y1} />
          <line x1={x2 - 4} y1={y2} x2={x2 + 4} y2={y2} />
        </>
      ) : (
        <>
          <line x1={x1} y1={y1 - 4} x2={x1} y2={y1 + 4} />
          <line x1={x2} y1={y2 - 4} x2={x2} y2={y2 + 4} />
        </>
      )}
    </g>
  );
}

const rug = { fill: ACC, fillOpacity: 0.24, stroke: ACC, strokeWidth: 1.8 };
const piece = { fill: FILL, stroke: INK, strokeWidth: 1.8 };

/* ---------- Rugs ---------- */

export function RugLivingDiagram() {
  return (
    <Fig label="Living room from above: sofa and chairs with their front legs on the rug" caption="Front legs of every seat on the rug">
      <rect x={10} y={8} width={220} height={164} rx={6} fill="none" stroke={LINE} strokeWidth={1.5} />
      <rect x={42} y={40} width={156} height={96} rx={3} {...rug} />
      <rect x={95} y={72} width={50} height={30} rx={4} fill="none" stroke={INK} strokeWidth={1.5} />
      <rect x={52} y={122} width={136} height={34} rx={7} {...piece} />
      <rect x={18} y={66} width={34} height={38} rx={6} {...piece} />
      <rect x={188} y={66} width={34} height={38} rx={6} {...piece} />
      <T x={120} y={28}>12–18 in of floor around the rug</T>
    </Fig>
  );
}

/** Small rug sizes next to a sofa, one scale for all: 0.9 units = 1 inch */
export function RugScaleDiagram() {
  const k = 0.9;
  const rugs: [string, number, number, number, number][] = [
    ["2x4", 48, 24, 103, 26],
    ["2x6", 72, 24, 160, 26],
    ["4x6", 72, 48, 28, 90],
    ["5x8", 96, 60, 126, 84],
  ];
  return (
    <Fig h={160} label="2x4, 2x6, 4x6 and 5x8 rugs drawn to the same scale as an 84 inch sofa" caption="All drawn to the same scale">
      <rect x={12} y={18} width={84 * k} height={36 * k} rx={6} {...piece} />
      <T x={12 + 42 * k} y={67}>84 in sofa</T>
      {rugs.map(([name, w, h, x, y]) => (
        <g key={name}>
          <rect x={x} y={y} width={w * k} height={h * k} rx={2} {...rug} />
          <T x={x + (w * k) / 2} y={y + h * k + 13}>{name}</T>
        </g>
      ))}
    </Fig>
  );
}

export function RugBedroomDiagram() {
  return (
    <Fig label="Bed from above with a rug turned sideways under the lower two-thirds" caption="Rug under the lower two-thirds of the bed">
      <rect x={52} y={14} width={24} height={24} rx={3} {...piece} />
      <rect x={164} y={14} width={24} height={24} rx={3} {...piece} />
      <rect x={34} y={62} width={172} height={100} rx={3} {...rug} />
      <rect x={80} y={12} width={80} height={118} rx={5} {...piece} />
      <rect x={86} y={18} width={31} height={14} rx={4} fill="none" stroke={INK} strokeWidth={1.2} />
      <rect x={123} y={18} width={31} height={14} rx={4} fill="none" stroke={INK} strokeWidth={1.2} />
      <Dim x1={34} y1={146} x2={80} y2={146} />
      <T x={57} y={140}>18–30 in</T>
    </Fig>
  );
}

export function RugDiningDiagram() {
  const chairs = [
    [88, 34], [114, 34], [140, 34], [88, 128], [114, 128], [140, 128],
  ];
  return (
    <Fig label="Dining table from above with a rug extending 24 inches past every side" caption="Chairs stay on the rug when pulled out">
      <rect x={22} y={12} width={196} height={156} rx={3} {...rug} />
      {chairs.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={18} height={16} rx={3} {...piece} />
      ))}
      <rect x={74} y={54} width={98} height={70} rx={5} {...piece} />
      <Dim x1={172} y1={89} x2={218} y2={89} />
      <T x={195} y={82}>+24 in</T>
    </Fig>
  );
}

export function RunnerDiagram() {
  return (
    <Fig label="Hallway from above with a runner narrower than the hall" caption="Floor shows on both sides">
      <line x1={60} y1={10} x2={60} y2={170} stroke={INK} strokeWidth={2} />
      <line x1={180} y1={10} x2={180} y2={170} stroke={INK} strokeWidth={2} />
      <rect x={76} y={26} width={88} height={128} rx={3} {...rug} />
      <Dim x1={60} y1={90} x2={76} y2={90} />
      <Dim x1={164} y1={90} x2={180} y2={90} />
      <T x={120} y={20}>8–12 in narrower than the hall</T>
      <T x={120} y={166}>1–2 ft shorter</T>
    </Fig>
  );
}

/* ---------- Curtains ---------- */

function CurtainBase({ children }: { children?: ReactNode }) {
  return (
    <>
      <line x1={10} y1={14} x2={230} y2={14} stroke={LINE} strokeWidth={1.5} />
      <line x1={10} y1={170} x2={230} y2={170} stroke={LINE} strokeWidth={1.5} />
      <rect x={86} y={58} width={68} height={78} {...piece} />
      <line x1={120} y1={58} x2={120} y2={136} stroke={INK} strokeWidth={1} />
      <line x1={86} y1={97} x2={154} y2={97} stroke={INK} strokeWidth={1} />
      <rect x={58} y={32} width={28} height={137} fill={ACC} fillOpacity={0.22} />
      <rect x={154} y={32} width={28} height={137} fill={ACC} fillOpacity={0.22} />
      <line x1={52} y1={32} x2={188} y2={32} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      {children}
    </>
  );
}

export function CurtainHeightDiagram() {
  return (
    <Fig label="Curtain rod hung well above the window frame" caption="High rod, taller-looking window">
      <CurtainBase>
        <Dim x1={210} y1={32} x2={210} y2={58} />
        <T x={206} y={50} anchor="end">4 in+</T>
      </CurtainBase>
    </Fig>
  );
}

export function CurtainWidthDiagram() {
  return (
    <Fig label="Curtain rod extending past the window frame on both sides" caption="Open panels cover wall, not glass">
      <CurtainBase>
        <Dim x1={58} y1={48} x2={86} y2={48} />
        <Dim x1={154} y1={48} x2={182} y2={48} />
        <T x={42} y={52} anchor="end">8–12 in</T>
      </CurtainBase>
    </Fig>
  );
}

export function CurtainLengthDiagram() {
  return (
    <Fig label="Curtain panels ending just above the floor" caption="Kiss the floor: about 1/2 in above it">
      <CurtainBase>
        <circle cx={72} cy={168} r={12} fill="none" stroke={ACC} strokeWidth={1.4} />
        <T x={100} y={160} anchor="start">just above the floor</T>
      </CurtainBase>
    </Fig>
  );
}

export function CurtainFullnessDiagram() {
  return (
    <Fig label="Gathered curtain panel about twice the rod width" caption="Panels about 2x the rod width" h={120}>
      <line x1={30} y1={24} x2={210} y2={24} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <path
        d="M30 30 q11 8 22 0 q11 8 22 0 q11 8 22 0 q11 8 22 0 q11 8 22 0 q11 8 22 0 q11 8 22 0 q11 8 22 0 V100 H30 Z"
        fill={ACC}
        fillOpacity={0.22}
        stroke={ACC}
        strokeWidth={1.4}
      />
      <T x={120} y={68} fill={INK}>2x</T>
      <T x={120} y={116}>2.5x for sheers</T>
    </Fig>
  );
}

/* ---------- Art and mirrors ---------- */

export function ArtHeightDiagram() {
  return (
    <Fig label="Art above a sofa with its center 57 to 60 inches from the floor" caption="Center at eye level, gap above furniture">
      <line x1={10} y1={170} x2={230} y2={170} stroke={LINE} strokeWidth={1.5} />
      <rect x={40} y={128} width={140} height={42} rx={7} {...piece} />
      <rect x={70} y={58} width={80} height={52} {...piece} />
      <line x1={70} y1={84} x2={150} y2={84} stroke={ACC} strokeWidth={1} strokeDasharray="2 2" />
      <Dim x1={200} y1={84} x2={200} y2={170} />
      <T x={206} y={128} anchor="start">57–</T>
      <T x={206} y={140} anchor="start">60 in</T>
      <Dim x1={110} y1={110} x2={110} y2={128} />
      <T x={118} y={123} anchor="start">6–10 in</T>
    </Fig>
  );
}

export function ArtSizeDiagram() {
  return (
    <Fig label="Art about two-thirds the width of the sofa below it" caption="About two-thirds of the furniture width">
      <line x1={10} y1={170} x2={230} y2={170} stroke={LINE} strokeWidth={1.5} />
      <rect x={30} y={128} width={180} height={42} rx={7} {...piece} />
      <rect x={60} y={52} width={120} height={60} {...piece} />
      <Dim x1={60} y1={40} x2={180} y2={40} />
      <T x={120} y={34}>≈ 2/3</T>
    </Fig>
  );
}

export function GalleryDiagram() {
  const frames: [number, number, number, number][] = [
    [46, 40, 52, 66], [104, 40, 64, 40], [104, 86, 30, 40], [140, 86, 28, 40], [174, 40, 26, 86], [46, 112, 52, 14],
  ];
  return (
    <Fig label="Gallery wall with the same small gap between every frame" caption="Same 2–3 in gap everywhere" h={160}>
      {frames.map(([x, y, w, h]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} {...piece} />
      ))}
      <Dim x1={98} y1={30} x2={104} y2={30} />
      <T x={101} y={22}>2–3 in</T>
      <line x1={30} y1={83} x2={210} y2={83} stroke={ACC} strokeWidth={1} strokeDasharray="2 3" />
      <T x={120} y={150}>whole group centered at 57–60 in</T>
    </Fig>
  );
}

export function MirrorDiagram() {
  return (
    <Fig label="Mirror hung 6 to 10 inches above a console" caption="Same rules as art">
      <line x1={10} y1={170} x2={230} y2={170} stroke={LINE} strokeWidth={1.5} />
      <rect x={50} y={120} width={140} height={10} rx={2} {...piece} />
      <line x1={60} y1={130} x2={60} y2={170} stroke={INK} strokeWidth={1.5} />
      <line x1={180} y1={130} x2={180} y2={170} stroke={INK} strokeWidth={1.5} />
      <path d="M90 102 V52 a30 30 0 0 1 60 0 V102 Z" {...piece} />
      <Dim x1={120} y1={102} x2={120} y2={120} />
      <T x={128} y={115} anchor="start">6–10 in</T>
    </Fig>
  );
}

/* ---------- Lighting ---------- */

export function PendantDiningDiagram() {
  return (
    <Fig label="Pendant over a dining table, 30 to 36 inches above the tabletop" caption="Half to two-thirds of the table width">
      <line x1={10} y1={10} x2={230} y2={10} stroke={LINE} strokeWidth={1.5} />
      <line x1={120} y1={10} x2={120} y2={58} stroke={INK} strokeWidth={1.2} />
      <path d="M80 80 L98 58 H142 L160 80 Z" {...piece} />
      <ellipse cx={120} cy={88} rx={30} ry={5} fill={ACC} fillOpacity={0.25} />
      <rect x={40} y={132} width={160} height={8} rx={2} {...piece} />
      <line x1={56} y1={140} x2={56} y2={172} stroke={INK} strokeWidth={1.5} />
      <line x1={184} y1={140} x2={184} y2={172} stroke={INK} strokeWidth={1.5} />
      <Dim x1={170} y1={80} x2={170} y2={132} />
      <T x={176} y={110} anchor="start">30–36 in</T>
    </Fig>
  );
}

export function IslandDiagram() {
  return (
    <Fig label="Two pendants over a kitchen island, at least 6 inches in from each end" caption="Two pendants; three over a 9 ft+ island">
      <line x1={10} y1={10} x2={230} y2={10} stroke={LINE} strokeWidth={1.5} />
      {[86, 154].map((x) => (
        <g key={x}>
          <line x1={x} y1={10} x2={x} y2={62} stroke={INK} strokeWidth={1.2} />
          <path d={`M${x - 16} 82 Q${x} 54 ${x + 16} 82 Z`} {...piece} />
        </g>
      ))}
      <rect x={40} y={124} width={160} height={46} rx={3} {...piece} />
      <Dim x1={40} y1={100} x2={70} y2={100} />
      <T x={55} y={94}>6 in+</T>
      <Dim x1={210} y1={82} x2={210} y2={124} />
      <T x={206} y={140} anchor="end">30–36 in</T>
    </Fig>
  );
}

export function LayersDiagram() {
  return (
    <Fig label="Three layers of light: ambient ceiling light, task lamp, accent string lights" caption="Ambient, task and accent" h={150}>
      <line x1={10} y1={10} x2={230} y2={10} stroke={LINE} strokeWidth={1.5} />
      <ellipse cx={50} cy={20} rx={22} ry={8} {...piece} />
      <T x={50} y={60}>Ambient</T>
      <line x1={120} y1={120} x2={120} y2={70} stroke={INK} strokeWidth={1.5} />
      <path d="M106 70 L112 52 H128 L134 70 Z" {...piece} />
      <line x1={108} y1={120} x2={132} y2={120} stroke={INK} strokeWidth={2} />
      <T x={120} y={140}>Task</T>
      <path d="M164 30 Q186 50 208 30" fill="none" stroke={INK} strokeWidth={1.2} />
      {[170, 180, 190, 200].map((x, i) => (
        <circle key={x} cx={x} cy={36 + (i === 1 || i === 2 ? 5 : 1)} r={3} fill={ACC} />
      ))}
      <T x={186} y={70}>Accent</T>
    </Fig>
  );
}

export function BulbColorBar() {
  return (
    <figure className="mt-4 rounded-2xl border border-line bg-surface p-4" aria-label="Bulb color from warm 2700K to cool 4000K">
      <div className="h-6 rounded-full" style={{ background: "linear-gradient(90deg,#ffc98a,#ffe2b8 35%,#fff3e3 60%,#eef3ff)" }} />
      <div className="mt-2 flex justify-between text-xs text-muted font-semibold">
        <span>2700K warm</span>
        <span>3000K soft</span>
        <span>4000K cool</span>
      </div>
    </figure>
  );
}

/* ---------- Color ---------- */

export function SixtyThirtyTenBar() {
  return (
    <figure className="mt-5 rounded-2xl border border-line bg-surface p-4" aria-label="60-30-10 color split">
      <div className="flex h-10 overflow-hidden rounded-xl">
        <div style={{ width: "60%", background: "#ece2d2" }} />
        <div style={{ width: "30%", background: "#c39a74" }} />
        <div style={{ width: "10%", background: "#6b7d5f" }} />
      </div>
      <div className="mt-2 grid text-xs text-muted font-semibold" style={{ gridTemplateColumns: "60% 30% 10%" }}>
        <span>60% main: walls, rug</span>
        <span>30% textiles, wood</span>
        <span className="text-right">10%</span>
      </div>
    </figure>
  );
}
