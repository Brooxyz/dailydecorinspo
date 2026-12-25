import { PieceShape } from "@/components/PlannerArt";
import { PALETTES } from "@/lib/plannerStyle";
import type { Item } from "@/lib/planner";

// Way in to /room-planner/ from the home and guides pages: a small plan drawn with the planner's own shapes (no image file).
type P = Pick<Item, "kind" | "w" | "d" | "round"> & { x: number; y: number; r?: number };
const PLAN: P[] = [
  { kind: "rug", w: 120, d: 96, x: 92, y: 74 },
  { kind: "sofa", w: 84, d: 36, x: 92, y: 124, r: 180 },
  { kind: "tv", w: 70, d: 16, x: 92, y: 10 },
  { kind: "coffee", w: 28, d: 28, round: true, x: 92, y: 76 },
  { kind: "chair", w: 30, d: 30, x: 160, y: 80, r: 90 },
  { kind: "lamp", w: 15, d: 15, round: true, x: 38, y: 130 },
  { kind: "plant", w: 18, d: 18, round: true, x: 14, y: 14 },
];

export function PlannerCard({ className = "" }: { className?: string }) {
  const p = PALETTES.find((q) => q.id === "sage") ?? PALETTES[0];
  return (
    <a href="/room-planner/" data-cta="planner_card" className={`group grid items-center gap-5 rounded-2xl border border-line bg-surface p-5 hover:border-muted transition-colors sm:grid-cols-[minmax(0,16rem)_1fr] sm:gap-8 ${className}`}>
      <svg viewBox="-6 -6 204 158" className="block w-full rounded-xl" style={{ background: "#dde3e0" }} aria-hidden="true">
        <rect x={-1} y={-1} width={194} height={148} fill={p.floor} stroke="#2b2622" strokeWidth={5} />
        <path d="M56 149.500h72" stroke="#cfe0e8" strokeWidth={3} />
        {PLAN.map((i, k) => <g key={k} transform={`translate(${i.x} ${i.y}) rotate(${i.r ?? 0})`}><PieceShape item={i} p={p} /></g>)}
      </svg>
      <span>
        <span className="block font-display text-2xl leading-snug text-ink">Plan your room</span>
        <span className="mt-2 block max-w-[34rem] leading-relaxed text-ink-2">Living room, bedroom, dining room, home office or studio: set its size, doors and windows. You get a layout with real pieces that fit. Tap Surprise me for another one, or move things yourself.</span>
        <span className="mt-4 inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink group-hover:bg-accent-hover">Open the room planner</span>
      </span>
    </a>
  );
}
