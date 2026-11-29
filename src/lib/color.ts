// sRGB hex -> CIELAB (D65) and a few palette measures, matching scripts/extract_palettes.py

export type Lab = { L: number; a: number; b: number; C: number; h: number };

export function hexToLab(hex: string): Lab {
  const n = parseInt(hex.replace("#", ""), 16);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const r = lin((n >> 16) & 255), g = lin((n >> 8) & 255), b = lin(n & 255);
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const L = 116 * f(Y) - 16;
  const A = 500 * (f(X) - f(Y));
  const B = 200 * (f(Y) - f(Z));
  return { L, a: A, b: B, C: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

export const NEUTRAL_C = 12;

export function hueGap(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
}

/** Numbers the color guide talks about, for a list of hex colors */
export function measure(hexes: string[]) {
  const labs = hexes.map(hexToLab);
  const tinted = labs.filter((c) => c.C >= NEUTRAL_C);
  let spread = 0;
  for (let i = 0; i < tinted.length; i++)
    for (let j = i + 1; j < tinted.length; j++) spread = Math.max(spread, hueGap(tinted[i].h, tinted[j].h));
  const Ls = labs.map((c) => c.L);
  return {
    labs,
    hueSpread: Math.round(spread),
    tintedCount: tinted.length,
    lightnessRange: Math.round(Math.max(...Ls) - Math.min(...Ls)),
    avgChroma: Math.round(labs.reduce((s, c) => s + c.C, 0) / labs.length),
    warm: labs.filter((c) => c.C >= 6 && (c.h < 105 || c.h > 330)).length,
    cool: labs.filter((c) => c.C >= 6 && c.h >= 105 && c.h <= 330).length,
  };
}
