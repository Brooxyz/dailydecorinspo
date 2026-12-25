"use client";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      data-cta="print_checklist"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center min-h-11 rounded-btn bg-ink px-5 text-sm font-semibold text-canvas hover:bg-ink-2 transition-colors cursor-pointer"
    >
      {label}
    </button>
  );
}
