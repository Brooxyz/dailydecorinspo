"use client";

import type { ReactNode } from "react";

export const calcField =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-accent";

export function NumberField({
  label, unit, value, onChange, min = 1, max = 200, step = 1,
}: { label: string; unit: string; value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number }) {
  return (
    <label className="block text-sm text-ink-2">
      {label} <span className="text-muted">({unit})</span>
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
        className={`${calcField} mt-1`}
      />
    </label>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: [T, string][]; value: T; onChange: (t: T) => void; label: string }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label={label}>
      {tabs.map(([k, text]) => (
        <button
          key={k}
          type="button"
          role="tab"
          aria-selected={value === k}
          onClick={() => onChange(k)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
            value === k ? "bg-accent text-accent-ink border-accent" : "border-line text-ink-2 hover:text-ink"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function CalcCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <p className="font-display text-2xl text-ink">{title}</p>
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
