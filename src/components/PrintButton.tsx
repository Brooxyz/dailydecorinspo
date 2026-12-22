"use client";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      data-cta="print_checklist"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center min-h-11 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink hover:bg-accent-hover transition-colors cursor-pointer"
    >
      {label}
    </button>
  );
}
