"use client";

import { usePathname } from "next/navigation";

/** Header / menu link that marks the section the visitor is in (aria-current + the `current` classes).
 *  `match`: path prefixes that belong to this link; defaults to the link's own path. */
export function NavLink({ href, match, className = "", current, onClick, children }: {
  href: string;
  match?: string[];
  className?: string;
  current: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const path = usePathname() || "/";
  const here = (match || [href]).some((m) => path.startsWith(m));
  return (
    <a href={href} onClick={onClick} aria-current={here ? "true" : undefined} className={`${className} ${here ? current : ""}`}>
      {children}
    </a>
  );
}
