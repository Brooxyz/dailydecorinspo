"use client";

import { useRef, useState } from "react";
import { NavLink } from "@/components/NavLink";

// Phone / tablet header menu (below lg, where the page links do not fit). Native popover: light dismiss,
// Esc to close, focus returns to the button; a tap on a link closes it too (same-page #rooms links do not navigate away).
const LINKS: { href: string; label: string; match?: string[] }[] = [
  { href: "/#rooms", label: "Rooms", match: ["/room/"] },
  { href: "/finds/", label: "Shop by piece" },
  { href: "/fixes/", label: "Renter & small-space fixes" },
  { href: "/room-planner/", label: "Room planner" },
  { href: "/quiz/", label: "Style quiz" },
  { href: "/gifts/", label: "Gift guides", match: ["/gifts/", "/gift-quiz/"] },
  { href: "/guides/", label: "Size guides" },
  { href: "/budget-finds/", label: "Budget finds", match: ["/budget-finds/", "/picks/"] },
];

export function MobileMenu() {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false); // mirrors the popover state for aria-expanded
  return (
    <>
      <button
        type="button"
        popoverTarget="site-menu"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label="Menu: rooms, shop by piece, style quiz"
        className="lg:hidden flex flex-col items-center justify-center min-h-11 -my-1 text-ink hover:text-accent transition-colors cursor-pointer"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span className="max-[374px]:hidden text-xs leading-none mt-1">Menu</span>
      </button>
      <div
        ref={ref}
        id="site-menu"
        popover="auto"
        onToggle={(e) => setOpen((e.nativeEvent as ToggleEvent).newState === "open")}
        className="lg:hidden fixed inset-auto top-14 sm:top-16 right-2 left-auto m-0 w-60 rounded-2xl border border-line bg-surface p-2 shadow-xl text-ink"
      >
        <nav aria-label="Site menu">
          <ul>
            {LINKS.map((l) => (
              <li key={l.href}>
                <NavLink
                  href={l.href}
                  match={l.match}
                  current="bg-surface-2 font-semibold"
                  onClick={() => ref.current?.hidePopover?.()}
                  className="flex items-center min-h-11 px-3 rounded-xl text-base font-medium hover:bg-surface-2 transition-colors"
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
