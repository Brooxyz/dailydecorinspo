"use client";

import { useState } from "react";
import { measure } from "@/lib/color";
import { Presets } from "./CalcBits";

type Pal = { label: string; detail: string; colors: [string, string, string] };

/** Check a 3-color room palette (main, secondary, accent) against the research-backed rules of thumb */
export function PaletteChecker({ examples }: { examples: Pal[] }) {
  const [colors, setColors] = useState<[string, string, string]>(examples[0]?.colors ?? ["#ece4d8", "#b89878", "#5f7357"]);
  const m = measure(colors);
  const roles = ["Main (about 60%): walls, rug, big furniture", "Secondary (about 30%): textiles, wood, cabinets", "Accent (about 10%): pillows, art, plants, metal"];

  const notes: { ok: boolean; text: string }[] = [];
  if (m.tintedCount <= 1) notes.push({ ok: true, text: "Mostly neutrals with at most one real color: the safest, calmest kind of palette. Add texture (linen, wood, boucle) so it does not feel flat." });
  else if (m.hueSpread <= 60) notes.push({ ok: true, text: `Related hues (${m.hueSpread}° apart on the color wheel). In color-pair studies, colors with similar hues are rated the most harmonious.` });
  else if (m.hueSpread >= 120) notes.push({ ok: false, text: `Contrasting hues (${m.hueSpread}° apart). Strong hue contrast tends to read as less harmonious; keep the contrasting color small, as the 10% accent, and muted.` });
  else notes.push({ ok: true, text: `Hues ${m.hueSpread}° apart: a mild contrast. Fine when one color clearly leads and the others support it.` });

  if (m.lightnessRange >= 40) notes.push({ ok: true, text: `Good light-to-dark range (${m.lightnessRange} points of lightness). Contrast in lightness is what makes a palette look crisp rather than washed out.` });
  else notes.push({ ok: false, text: `Low light-to-dark range (${m.lightnessRange} points). Add one clearly lighter or darker piece (cream textiles, dark wood, black metal) so the colors do not blur together.` });

  if (m.avgChroma < 22) notes.push({ ok: true, text: "Muted colors. Low saturation is the best-supported way to make a room feel calm." });
  else notes.push({ ok: false, text: "Saturated colors read as energetic. Good for a playroom or a bar corner; for a bedroom or reading nook, try a greyer version of the same hue." });

  if (m.warm && m.cool) notes.push({ ok: true, text: "Warm and cool together: keep one temperature in charge (the 60%) so the mix looks intentional." });

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <p className="font-display text-2xl text-ink">Check your palette</p>
      <Presets
        title="Start from one of our rooms"
        items={examples.map((e) => ({
          label: e.label,
          detail: e.detail,
          active: e.colors.join() === colors.join(),
          apply: () => setColors(e.colors),
        }))}
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {colors.map((c, i) => (
          <label key={i} className="flex items-center gap-3 rounded-xl border border-line p-3 text-sm text-ink-2">
            <input
              type="color"
              value={c}
              onChange={(e) => {
                const next = [...colors] as [string, string, string];
                next[i] = e.target.value;
                setColors(next);
              }}
              className="h-12 w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-transparent"
              aria-label={roles[i]}
            />
            <span>{roles[i]}</span>
          </label>
        ))}
      </div>
      <div className="mt-5 flex h-14 overflow-hidden rounded-xl border border-line" aria-hidden="true">
        <span style={{ background: colors[0], width: "60%" }} />
        <span style={{ background: colors[1], width: "30%" }} />
        <span style={{ background: colors[2], width: "10%" }} />
      </div>
      <ul className="mt-5 space-y-2" aria-live="polite">
        {notes.map((n) => (
          <li key={n.text} className="flex gap-2 text-sm text-ink-2 leading-relaxed">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.ok ? "bg-sage" : "bg-accent"}`} aria-hidden="true" />
            <span>
              <span className="sr-only">{n.ok ? "Looks good: " : "Consider: "}</span>
              {n.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
