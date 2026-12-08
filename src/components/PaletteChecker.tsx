"use client";

import { useState } from "react";
import { hexToLab, measure } from "@/lib/color";
import { MatchList } from "./MatchList";
import type { Match } from "@/lib/matches";
import { RoomImg } from "@/components/RoomImg";

export type PaletteExample = {
  slug: string;
  label: string;
  image: string;
  summary: string;
  /** main, secondary, accent picked from the room's measured palette */
  colors: [string, string, string];
  /** the room's full measured palette, for the swatch strip */
  swatches: { hex: string; share: number; name: string }[];
};

function Strip({ swatches, tall = false }: { swatches: PaletteExample["swatches"]; tall?: boolean }) {
  const total = swatches.reduce((s, c) => s + c.share, 0);
  return (
    <span className={`flex overflow-hidden rounded-lg border border-line ${tall ? "h-10" : "h-4"}`} aria-hidden="true">
      {swatches.map((c, i) => (
        <span key={i} style={{ background: c.hex, width: `${(100 * c.share) / total}%`, minWidth: 6 }} />
      ))}
    </span>
  );
}

/** Check a 3-color room palette (main, secondary, accent), starting from one of our rooms */
export function PaletteChecker({ examples, products = [] }: { examples: PaletteExample[]; products?: Match[] }) {
  const [picked, setPicked] = useState<string | null>(examples[0]?.slug ?? null);
  const [colors, setColors] = useState<[string, string, string]>(examples[0]?.colors ?? ["#ece4d8", "#b89878", "#5f7357"]);
  const room = examples.find((e) => e.slug === picked) ?? null;
  const m = measure(colors);
  const roles = ["Main (about 60%): walls, rug, big furniture", "Secondary (about 30%): textiles, wood, cabinets", "Accent (about 10%): pillows, art, plants, metal"];

  // Products whose packshot color is closest to each palette color (CIE76 distance), two per role
  const ROLE = ["Main", "Secondary", "Accent"];
  const picks: Match[] = [];
  const badges: Record<string, string> = {};
  colors.forEach((hex, i) => {
    const t = hexToLab(hex);
    const near = products
      .filter((p) => p.lab && !badges[p.key])
      .map((p) => ({ p, d: Math.hypot(p.lab![0] - t.L, p.lab![1] - t.a, p.lab![2] - t.b) }))
      .filter((x) => x.d < 22)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    for (const { p } of near) {
      picks.push(p);
      badges[p.key] = ROLE[i];
    }
  });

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
      <p className="text-sm text-muted mt-1">Start from one of our rooms, then change any color to try your own.</p>

      {/* Room picker: photo + measured palette, scrolls sideways on phones */}
      <div className="mt-4 -mx-1 flex gap-3 overflow-x-auto px-1 pb-2 snap-x" role="list" aria-label="Rooms to start from">
        {examples.map((e) => (
          <button
            key={e.slug}
            type="button"
            role="listitem"
            aria-pressed={picked === e.slug}
            onClick={() => {
              setPicked(e.slug);
              setColors(e.colors);
            }}
            className={`snap-start shrink-0 w-28 text-left rounded-xl border p-1.5 transition-colors ${
              picked === e.slug ? "border-accent bg-surface-2" : "border-line hover:border-muted"
            }`}
          >
            <RoomImg src={e.image} sizes="112px" alt="" loading="lazy" className="w-full aspect-[2/3] object-cover rounded-lg" />
            <span className="block mt-1.5">
              <Strip swatches={e.swatches} />
            </span>
            <span className="block mt-1.5 text-xs font-semibold text-ink leading-snug line-clamp-2">{e.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-5 sm:grid-cols-[9rem_1fr]">
        {room ? (
          <a href={`/room/${room.slug}/`} className="hidden sm:block group">
            <RoomImg src={room.image} sizes="160px" alt={room.label} className="w-full aspect-[2/3] object-cover rounded-xl border border-line group-hover:opacity-90 transition-opacity" />
            <span className="block mt-1.5 text-xs text-ink-2 underline underline-offset-2">Shop this room</span>
          </a>
        ) : (
          <span className="hidden sm:block rounded-xl border border-dashed border-line" aria-hidden="true" />
        )}
        <div>
          {room && (
            <div className="mb-4">
              <p className="text-sm text-muted">{room.label}: measured palette</p>
              <div className="mt-1.5">
                <Strip swatches={room.swatches} tall />
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-2">
                {room.swatches.map((c, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <span className="inline-block h-3 w-3 rounded-full border border-line" style={{ background: c.hex }} aria-hidden="true" />
                    {c.name} {c.share}%
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted mt-1.5">{room.summary}</p>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            {colors.map((c, i) => (
              <label key={i} className="flex items-center gap-3 rounded-xl border border-line p-3 text-sm text-ink-2">
                <input
                  type="color"
                  value={c}
                  onChange={(e) => {
                    const next = [...colors] as [string, string, string];
                    next[i] = e.target.value;
                    setColors(next);
                    setPicked(null);
                  }}
                  className="h-12 w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-transparent"
                  aria-label={roles[i]}
                />
                <span>{roles[i]}</span>
              </label>
            ))}
          </div>
          <div className="mt-4 flex h-14 overflow-hidden rounded-xl border border-line" aria-hidden="true">
            <span style={{ background: colors[0], width: "60%" }} />
            <span style={{ background: colors[1], width: "30%" }} />
            <span style={{ background: colors[2], width: "10%" }} />
          </div>
          <p className="text-xs text-muted mt-1.5">{room ? "The room's palette as a 60-30-10 split" : "Your palette as a 60-30-10 split"}</p>
        </div>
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
      <MatchList
        title="Pieces from our rooms in these colors"
        note="Matched by the main color of each product photo. Tap a color above to change the matches."
        items={picks}
        badges={badges}
        cta="palette_checker"
      />
    </div>
  );
}
