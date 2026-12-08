"use client";

import { useEffect, useState } from "react";

// Light / dark switch. The initial class is set before paint by the inline script in layout.tsx,
// so this only reads it and flips it; the choice is remembered in localStorage.
// Switch with transitions paused for one frame: the body's 0.25s color fade left <main> half-repainted
// (dark page under a light header) in Chromium until a reload.
function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.classList.toggle("dark", dark);
  void root.offsetHeight; // force the new colors to paint before transitions come back
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
}

export function ThemeToggle({ variant = "circle" }: { variant?: "circle" | "label" }) {
  const [dark, setDark] = useState<boolean | null>(null);

  // Both header mounts (phone + desktop) follow the <html> class, so they never disagree (2026-12-08);
  // a change in another tab arrives as a storage event and is applied here too.
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains("dark"));
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    const onStorage = (e: StorageEvent) => {
      if (e.key !== "theme") return;
      const d = e.newValue ? e.newValue === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyTheme(d);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      mo.disconnect();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    applyTheme(next);
    // Modern Web Guidance (2026-12-06): picking the scheme the system already uses means "undo my override",
    // so the saved choice is cleared and the site follows the system again (e.g. auto dark mode at night).
    try {
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (next === systemDark) localStorage.removeItem("theme");
      else localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
    setDark(next);
  };

  if (variant === "label") {
    // Phone header: icon with a short word under it, like the Gifts / Sizes / Saved links next to it
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        className="flex flex-col items-center text-ink-2 hover:text-ink transition-colors cursor-pointer"
      >
        {dark ? (
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
          </svg>
        ) : (
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
          </svg>
        )}
        <span className="max-[374px]:hidden text-xs leading-none mt-1">{dark ? "Light" : "Dark"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className="w-9 h-9 rounded-full border border-line bg-surface text-ink-2 hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
    >
      {dark ? (
        // sun
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
        </svg>
      ) : (
        // moon
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
        </svg>
      )}
    </button>
  );
}
