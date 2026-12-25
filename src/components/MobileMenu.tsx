"use client";

import { useRef, useState } from "react";
import { NavLink } from "@/components/NavLink";
import { ThemeToggle } from "@/components/ThemeToggle";
import { KeepHandy } from "@/components/KeepHandy";
import { SOCIALS } from "@/components/SocialIcons";

// Phone / tablet header menu (below lg). Native popover: light dismiss, Esc to close, focus returns to the button;
// a tap on a link closes it too (same-page #rooms links do not navigate away). The piece types sit on the first level
// of the menu (Baymard 2026: product categories belong there), and the small theme switch lives at its foot.
const LINKS: { href: string; label: string; match?: string[] }[] = [
  { href: "/#rooms", label: "Rooms", match: ["/room/"] },
  { href: "/gifts/", label: "Gift guides", match: ["/gifts/", "/gift-quiz/"] },
  { href: "/room-planner/", label: "Room planner" },
  { href: "/guides/", label: "Size guides" },
  { href: "/fixes/", label: "Renter & small-space fixes" },
  { href: "/budget-finds/", label: "Budget finds", match: ["/budget-finds/", "/picks/"] },
  { href: "/quiz/", label: "Style quiz" },
];

const ROW = "flex items-center min-h-12 text-lg hover:underline underline-offset-4";
const CURRENT = "font-semibold underline underline-offset-4 decoration-2";

export function MobileMenu({ pieces }: { pieces: { slug: string; label: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false); // mirrors the popover state for aria-expanded
  const close = () => ref.current?.hidePopover?.();
  return (
    <>
      <button
        type="button"
        popoverTarget="site-menu"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label="Menu: rooms, shop by piece, style quiz"
        className="lg:hidden grid justify-items-center content-center gap-0.5 w-12 h-12 -ml-2.5 text-ink cursor-pointer"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M3.5 7h17M3.5 12h17M3.5 17h17" />
        </svg>
        <span className="text-xs leading-none font-medium">Menu</span>
      </button>
      <div
        ref={ref}
        id="site-menu"
        popover="auto"
        onToggle={(e) => setOpen((e.nativeEvent as ToggleEvent).newState === "open")}
        className="lg:hidden fixed inset-auto top-14 sm:top-16 left-0 m-0 w-full sm:w-96 max-w-none max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-0 border-b sm:border-r border-line bg-surface px-4 pt-2 pb-6 text-ink shadow-[0_12px_24px_-16px_rgb(0_0_0/0.35)]"
      >
        <nav aria-label="Site menu">
          <ul>
            {LINKS.map((l) => (
              <li key={l.href}>
                <NavLink
                  href={l.href}
                  match={l.match}
                  current={CURRENT}
                  onClick={close}
                  className={ROW}
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
            {/* About and our profiles share one row above the long piece list, so both are seen without scrolling */}
            <li className="flex flex-wrap items-center justify-between gap-x-2">
              <NavLink href="/about/" current={CURRENT} onClick={close} className={ROW}>About us</NavLink>
              <span role="group" aria-label="Follow Daily Decor Inspo" className="flex -mx-2.5">
                {SOCIALS.map((s) => (
                  <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name} className="grid place-items-center w-10 h-11 text-ink hover:text-ink-2 [&_svg]:w-5 [&_svg]:h-5">
                    <s.Icon />
                  </a>
                ))}
              </span>
            </li>
            <li>
              <NavLink href="/finds/" current={CURRENT} onClick={close} className={ROW}>Shop by piece</NavLink>
            </li>
          </ul>
          <ul className="grid grid-cols-2 gap-x-4 pl-4 border-l-2 border-line">
            {pieces.map((p) => (
              <li key={p.slug}>
                <a href={`/finds/${p.slug}/`} onClick={close} className="flex items-center min-h-10 text-sm text-ink-2 hover:text-ink hover:underline underline-offset-4">
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-4">
          <a href="/#newsletter" onClick={close} className="inline-flex items-center min-h-11 text-sm text-ink-2 hover:text-ink underline underline-offset-4">
            Get new rooms by email
          </a>
          <ThemeToggle variant="label" />
          <KeepHandy variant="label" />
        </div>
      </div>
    </>
  );
}
