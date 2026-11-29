import palettes from "@/data/palettes.json";

type Swatch = { hex: string; share: number; name: string };
export type PaletteData = {
  colors: Swatch[];
  accent: Swatch | null;
  scheme: string;
  temperature: string;
  saturation: string;
  contrast: string;
};

export function paletteOf(slug: string): PaletteData | null {
  return ((palettes as Record<string, PaletteData>)[slug] as PaletteData) ?? null;
}

export function paletteSummary(p: PaletteData): string {
  const scheme =
    p.scheme === "neutral" ? "mostly neutrals" : p.scheme === "related hues" ? "related hues" : p.scheme === "mixed hues" ? "a mix of hues" : "a contrasting accent";
  return `${p.temperature === "balanced" ? "Warm and cool" : p.temperature === "warm" ? "Warm" : "Cool"}, ${p.saturation}, ${scheme}, ${p.contrast} light-to-dark contrast`;
}

/** Swatch strip of a room's measured palette (from scripts/extract_palettes.py) */
export function PaletteStrip({ p, compact = false }: { p: PaletteData; compact?: boolean }) {
  const all = [...p.colors, ...(p.accent ? [{ ...p.accent }] : [])];
  const total = all.reduce((s, c) => s + c.share, 0);
  return (
    <div>
      <div className={`flex overflow-hidden rounded-xl border border-line ${compact ? "h-8" : "h-12"}`} role="img" aria-label={`Color palette: ${all.map((c) => `${c.name} ${c.share}%`).join(", ")}`}>
        {all.map((c, i) => (
          <span key={i} style={{ background: c.hex, width: `${(100 * c.share) / total}%`, minWidth: 10 }} title={`${c.name} ${c.hex} · ${c.share}%`} />
        ))}
      </div>
      {!compact && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
          {all.map((c, i) => (
            <li key={i} className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-full border border-line" style={{ background: c.hex }} aria-hidden="true" />
              {c.name} {c.share}%{p.accent && i === all.length - 1 ? " (accent)" : ""}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
