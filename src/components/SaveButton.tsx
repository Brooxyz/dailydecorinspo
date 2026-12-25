"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toggleSaved, noteFirstSave, useSaved, FIRST_SAVE_EVENT, type Saved } from "@/lib/visitor";
import { track } from "@/lib/analytics";

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 20.5s-7.5-4.6-7.5-10.4A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 7.5 2.8c0 5.8-7.5 10.4-7.5 10.4z" />
    </svg>
  );
}

/** Heart that saves a room or a product to this browser's Saved list.
 *  variant "overlay": round icon button for photos; "pill": labelled button for page headers. */
export function SaveButton({
  kind,
  id,
  label,
  variant = "overlay",
  className = "",
  plain = false,
}: {
  kind: keyof Saved;
  id: string;
  label: string;
  variant?: "overlay" | "pill";
  className?: string;
  /** no white circle: for a heart on the page itself (on photos and product tiles it keeps the circle, or dark pieces swallow it) */
  plain?: boolean;
}) {
  const saved = useSaved();
  const on = !!saved?.[kind].includes(id);
  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!on) {
      track("save_item", { kind, id: id.slice(0, 100) });
      noteFirstSave();
    }
    toggleSaved(kind, id);
  };
  const aria = on ? `Remove ${label} from saved` : `Save ${label}`;

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={on}
        aria-label={aria}
        className={`inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-btn border text-sm font-semibold transition-colors ${
          on ? "bg-ink text-canvas border-ink" : "bg-surface text-ink border-line hover:border-muted"
        } ${className}`}
      >
        <Heart filled={on} />
        {on ? "Saved" : "Save"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={aria}
      title={on ? "Saved" : "Save"}
      className={`group/save w-11 h-11 rounded-full flex items-center justify-center ${className}`}
    >
      {/* 44px to tap, 36px to see: a full-size circle covered too much of a small tile */}
      <span className={`grid place-items-center w-9 h-9 rounded-full transition-colors ${
        plain ? "group-hover/save:opacity-70" : on ? "bg-[#1c1c1a] text-white" : "bg-white/90 text-[#1c1c1a] group-hover/save:bg-white"
      }`}>
        <Heart filled={on} />
      </span>
    </button>
  );
}

/** Small non-blocking note after the visitor's very first save (once ever, ~4 s, no animation so reduced-motion
 *  settings are respected). Rendered by SavedLink, which exists once in the header. */
function FirstSaveToast() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = () => {
      if (window.location.pathname.startsWith("/saved")) return;
      setOpen(true);
      clearTimeout(timer);
      timer = setTimeout(() => setOpen(false), 4000);
    };
    window.addEventListener(FIRST_SAVE_EVENT, show);
    return () => {
      window.removeEventListener(FIRST_SAVE_EVENT, show);
      clearTimeout(timer);
    };
  }, []);
  if (!open) return null;
  return createPortal(
    <div role="status" className="fixed z-50 bottom-24 sm:bottom-6 inset-x-4 sm:inset-x-auto sm:left-6 sm:max-w-sm panel text-ink shadow-lg p-4 text-sm leading-relaxed flex items-start gap-3">
      <p className="flex-1">
        Saved. Your list is under <a href="/saved/" className="font-semibold underline underline-offset-2">Saved</a> — copy its link so you don&apos;t lose it.
      </p>
      <button type="button" onClick={() => setOpen(false)} aria-label="Dismiss" className="shrink-0 w-8 h-8 -mt-1 -mr-1 rounded-full text-muted hover:text-ink">
        <span aria-hidden="true">×</span>
      </button>
    </div>,
    document.body
  );
}

/** Header link to the Saved page with a live count. */
export function SavedLink() {
  const saved = useSaved();
  const n = saved ? saved.rooms.length + saved.products.length : 0;
  return (
    <>
    <FirstSaveToast />
    <a href="/saved/" className="relative text-sm font-medium text-ink flex max-lg:flex-col items-center justify-center gap-0.5 lg:gap-1.5 min-w-12 min-h-12 hover:underline underline-offset-4" aria-label={`Saved${n ? `, ${n} ${n === 1 ? "item" : "items"}` : ""}`}>
      <span className="grid place-items-center h-5"><Heart filled={n > 0} /></span>
      <span className="max-lg:text-xs max-lg:leading-none">Saved</span>
      {n > 0 && (
        <span className="absolute top-0.5 right-0 lg:static lg:ml-0.5 min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-ink text-canvas text-xs font-bold flex items-center justify-center tabular-nums">
          {n}
        </span>
      )}
    </a>
    </>
  );
}
