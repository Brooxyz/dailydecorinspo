"use client";

import { useEffect, useRef, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** "Keep it handy": installs the site to the home screen where the browser allows it (Chrome, Edge,
 *  Android), otherwise shows the right one-line instruction (iPhone share sheet, or Ctrl/Cmd+D). */
export function KeepHandy({ className = "", variant = "button" }: { className?: string; variant?: "button" | "header" | "label" }) {
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    const onInstalled = () => setDone(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (window.matchMedia("(display-mode: standalone)").matches) setDone(true);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (done) return null;

  const onClick = async () => {
    if (install) {
      await install.prompt();
      const { outcome } = await install.userChoice;
      if (outcome === "accepted") setDone(true);
      setInstall(null);
      return;
    }
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Mac") && navigator.maxTouchPoints > 1);
    const mac = /Mac/.test(ua);
    const mobile = /Android|Mobi/.test(ua);
    setHint(
      ios ? "Tap the Share button, then Add to Home Screen."
      : mobile ? "Open the browser menu, then Add to Home screen."
      : `Press ${mac ? "⌘" : "Ctrl"}+D to bookmark this site.`
    );
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setHint(null), 7000);
  };

  const icon = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h12v18l-6-4-6 4z" />
    </svg>
  );
  const label = install ? "Add to home screen" : "Keep it handy";

  if (variant === "label") {
    // Phone header: icon with a short word under it, like Gifts / Sizes / Saved / Dark next to it.
    // Under 375px wide (small Androids) the words hide and the icons stay, so the row still fits.
    return (
      <div className={`relative ${className}`}>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className="flex flex-col items-center justify-center min-h-11 -my-1 text-ink-2 hover:text-ink transition-colors cursor-pointer"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 3h12v18l-6-4-6 4z" />
          </svg>
          <span className="max-[374px]:hidden text-xs leading-none mt-1">Keep</span>
        </button>
        {hint && (
          <span role="status" className="hero-tag absolute right-0 top-full mt-3 w-60 text-xs text-ink-2 bg-surface border border-line rounded-lg px-3 py-2 shadow-lg z-50">
            {hint}
          </span>
        )}
      </div>
    );
  }

  if (variant === "header") {
    // Compact pill for the site header (icon only on small phones), hint drops below it
    return (
      <div className={`relative ${className}`}>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className="inline-flex items-center gap-1.5 h-9 px-2.5 md:px-3.5 rounded-full whitespace-nowrap border border-line bg-surface text-ink text-sm font-semibold hover:border-muted transition-colors"
        >
          {icon}
          <span className="hidden md:inline lg:hidden xl:inline">Add to home screen</span>
        </button>
        {hint && (
          <span role="status" className="hero-tag absolute right-0 top-full mt-2 w-64 text-xs text-ink-2 bg-surface border border-line rounded-lg px-3 py-2 shadow-lg z-50">
            {hint}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative inline-flex flex-col items-start gap-2 ${className}`}>
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-line bg-surface text-ink text-sm font-semibold hover:border-muted transition-colors"
      >
        {icon}
        {label}
      </button>
      {hint && (
        <span role="status" className="hero-tag text-xs text-ink-2 bg-surface-2 border border-line rounded-lg px-3 py-2">
          {hint}
        </span>
      )}
    </div>
  );
}
