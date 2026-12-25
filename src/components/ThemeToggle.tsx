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
  setTimeout(() => root.classList.remove("theme-switching"), 60);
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
      applyTheme(e.newValue === "dark");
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
    // White is the default for everyone (2026-12-25), so only "dark" needs remembering, whatever the device is set to
    try {
      if (next) localStorage.setItem("theme", "dark");
      else localStorage.removeItem("theme");
    } catch {}
    setDark(next);
  };

  if (variant === "label") {
    // Quiet switch with a word next to it: foot of the phone menu and the page footer
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        className="inline-flex items-center gap-2 min-h-11 text-sm text-ink-2 hover:text-ink transition-colors cursor-pointer"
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
        <span>{dark ? "Light" : "Dark"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className="w-11 h-11 -mr-2 text-ink-2 hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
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
