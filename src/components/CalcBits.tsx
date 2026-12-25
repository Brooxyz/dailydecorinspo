"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { UnitToggle, type Units } from "./units";

// 16px on phones: iOS Safari zooms the page into any smaller field when it gets focus
export const calcField =
  "w-full text-base sm:text-sm rounded-lg border border-line bg-surface px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-accent";

/**
 * Number input. `value` is always in the base unit (inches for kind "in", feet for kind "ft");
 * with `units.metric` on, it is shown and typed in cm or m and converted back.
 */
export function NumberField({
  label, unit, value, onChange, min = 1, max = 200, step = 1, kind, units,
}: {
  label: string; unit?: string; value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number;
  kind?: "in" | "ft"; units?: Units;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const errorId = useId();
  const metric = Boolean(kind && units?.metric);
  const f = !metric ? 1 : kind === "in" ? 2.54 : 0.3048;
  // a half-typed value belongs to the old unit: drop it when the unit changes
  useEffect(() => { setDraft(null); setBad(false); }, [metric]);
  const shown = metric ? (kind === "in" ? Math.round(value * f) : Math.round(value * f * 10) / 10) : Math.round(value * 100) / 100;
  const label2 = metric ? (kind === "in" ? "cm" : "m") : unit ?? (kind === "ft" ? "ft" : "in");
  const low = metric ? Math.ceil(min * f * 10) / 10 : min, high = metric ? Math.floor(max * f * 10) / 10 : max;
  return (
    <label className="block text-sm text-ink-2">
      {label} <span className="text-muted">({label2})</span>
      <input
        type="number"
        inputMode="decimal"
        min={low}
        max={high}
        step={metric ? (kind === "in" ? 1 : 0.1) : step}
        value={draft ?? shown}
        aria-invalid={bad || undefined}
        aria-describedby={bad ? errorId : undefined}
        onChange={(e) => {
          // keep what is typed; only push values that are complete and in range. Leaving the field with
          // anything else says which numbers work; the result keeps the last good value (it used to change the number silently)
          setDraft(e.target.value);
          const base = (metric ? Number(e.target.value) / f : Number(e.target.value));
          if (e.target.value !== "" && base >= min && base <= max) { onChange(base); setBad(false); }
        }}
        onBlur={() => {
          if (draft === null) return;
          const base = metric ? Number(draft) / f : Number(draft);
          const ok = draft !== "" && base >= min - 0.001 && base <= max + 0.001;
          setBad(!ok);
          if (ok) setDraft(null);
        }}
        className={`${calcField} mt-1 ${bad ? "border-ink ring-1 ring-ink" : ""}`}
      />
      {bad && (
        <span id={errorId} role="alert" className="mt-1.5 block font-semibold text-ink">
          Enter {low} to {high} {label2}. The result still uses {shown} {label2}.
        </span>
      )}
    </label>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: [T, string][]; value: T; onChange: (t: T) => void; label: string }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={label}>
      {tabs.map(([k, text]) => (
        <button
          key={k}
          type="button"
          aria-pressed={value === k}
          onClick={() => onChange(k)}
          className={`min-h-11 px-3 py-1.5 rounded-btn text-sm font-medium border transition-colors ${
            value === k ? "bg-ink text-canvas border-ink" : "border-line text-ink-2 hover:text-ink"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export type Preset = { label: string; detail: string; active: boolean; apply: () => void };

/** One-tap common sizes (typical US homes), so people do not have to measure or type first */
export function Presets({ items, title = "Common sizes" }: { items: Preset[]; title?: string }) {
  return (
    <div className="mt-5">
      <p className="text-sm text-muted">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((p) => (
          <button
            key={p.label}
            type="button"
            aria-pressed={p.active}
            onClick={p.apply}
            className={`text-left rounded-xl border px-3 py-2 text-sm transition-colors ${
              p.active ? "border-ink bg-surface-2 text-ink" : "border-line text-ink-2 hover:border-muted hover:text-ink"
            }`}
          >
            <span className="block font-semibold">{p.label}</span>
            <span className="block text-xs text-muted">{p.detail}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function CalcCard({ title, children, units }: { title: string; children: ReactNode; units?: Units }) {
  return (
    <div className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-2xl text-ink">{title}</p>
        {units && <UnitToggle units={units} />}
      </div>
      {children}
    </div>
  );
}

export function Result({ rows, note }: { rows: [string, string][]; note?: string }) {
  return (
    <div className="mt-5 rounded-xl bg-surface-2 p-4" aria-live="polite">
      <dl className="grid gap-3 sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="font-display text-2xl text-ink mt-0.5">{v}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="text-sm text-ink-2 mt-3 leading-relaxed">{note}</p>}
    </div>
  );
}
