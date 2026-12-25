// Rug size read from the written size of a piece ("5 x 7 ft", "6 ft round"). No other source, so nothing is guessed.
export type RugSize = { kind: "rect" | "round" | "runner"; a: number; b: number };

export function rugSize(text: string): RugSize | undefined {
  const rect = text.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  if (rect) {
    const a = Math.min(+rect[1], +rect[2]), b = Math.max(+rect[1], +rect[2]);
    return { kind: a <= 3 && b >= 5 && b / a >= 2 ? "runner" : "rect", a, b };
  }
  const round = text.match(/(\d+(?:\.\d+)?)\s*(?:ft|')/i);
  return round && /round|across/i.test(text) ? { kind: "round", a: +round[1], b: +round[1] } : undefined;
}

export const RUG_GROUPS = [
  { id: "small", label: "Up to 4 x 6" },
  { id: "medium", label: "5 x 7 to 6 x 9" },
  { id: "large", label: "8 x 10 and up" },
  { id: "round", label: "Round" },
  { id: "runner", label: "Runners" },
];

/** Size group of a rug for the /finds/rugs/ filter; undefined when no size is written */
export function rugGroup(p: { name: string; facts?: string[] }): string | undefined {
  const s = rugSize([...(p.facts ?? []), p.name].join(" "));
  if (!s) return undefined;
  if (s.kind !== "rect") return s.kind;
  return s.b >= 10 || s.a >= 8 ? "large" : s.a >= 5 ? "medium" : "small";
}
