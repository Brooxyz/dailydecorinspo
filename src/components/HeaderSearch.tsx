"use client";

import { useRef } from "react";

const Glass = ({ className = "" }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.8-3.8" />
  </svg>
);

/** The room search of the home page, reachable from every page: a plain form to /?q=...#rooms (works without JS).
 *  Phones get an icon that opens the same box under the header (native popover: Esc and a tap outside close it). */
export function HeaderSearch() {
  const input = useRef<HTMLInputElement>(null);
  const field = (phone: boolean) => (
    <form action="/#rooms" method="get" role="search" className="relative w-full">
      <label>
        <span className="sr-only">Find a room by code or name</span>
        <Glass className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          ref={phone ? input : undefined}
          type="search"
          name="q"
          required
          enterKeyHint="search"
          placeholder="Search rooms or pieces"
          className={`w-full rounded-btn border border-line bg-surface pl-10 pr-3 text-ink placeholder:text-muted ${phone ? "h-12 text-base" : "h-10 text-sm"}`}
        />
      </label>
    </form>
  );
  return (
    <>
      <div className="hidden lg:block w-64 xl:w-80">{field(false)}</div>
      <button
        type="button"
        popoverTarget="site-search"
        aria-label="Find a room by code or name"
        className="lg:hidden grid place-items-center w-11 h-11 text-ink cursor-pointer"
      >
        <Glass />
      </button>
      <div
        id="site-search"
        popover="auto"
        onToggle={(e) => { if ((e.nativeEvent as ToggleEvent).newState === "open") input.current?.focus(); }}
        className="lg:hidden fixed inset-auto top-14 sm:top-16 left-0 right-0 w-full max-w-none m-0 border-0 border-b border-line bg-surface p-4 text-ink shadow-[0_12px_24px_-16px_rgb(0_0_0/0.35)]"
      >
        {field(true)}
      </div>
    </>
  );
}
