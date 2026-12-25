"use client";

import { useEffect, useState } from "react";

/** Phones and tablets: a bar at the bottom with "See pieces" and the whole-room cart button. It slides in
 *  with the first small scroll, so the first screen belongs to the photo, its shelf and the title (on short phones the
 *  bar covered the shelf), and steps aside while the footer is on screen. Research: reports-private/mobil-arastirma-2026-12-20.md. */
export function StickyRoomBar({ code, pieces, href, label }: { code: string; pieces: number; href: string; label: string }) {
  const [footerOn, setFooterOn] = useState(false);
  const [moved, setMoved] = useState(false);
  // Instagram / Facebook in-app browser: Amazon opens there signed out with its own cookie jar, so a cart filled
  // there stays in the app's browser. One line tells how to open the page in the phone's browser (2026-12-20,
  // reports-private/iyilestirme-listesi-2026-12-20.md item 3). Set after mount: the server never knows the app.
  const [inApp, setInApp] = useState("");

  useEffect(() => {
    const ua = navigator.userAgent;
    setInApp(/Instagram/i.test(ua) ? "Instagram" : /FBAN|FBAV|FB_IAB/i.test(ua) ? "Facebook" : "");
  }, []);

  useEffect(() => {
    const onScroll = () => setMoved(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const footer = document.querySelector("footer");
    const obs: IntersectionObserver[] = [];
    if (footer) {
      const o = new IntersectionObserver(([e]) => setFooterOn(e.isIntersecting));
      o.observe(footer);
      obs.push(o);
    }
    return () => obs.forEach((o) => o.disconnect());
  }, []);

  const show = moved && !footerOn;
  return (
    <div
      data-cta="sticky_mobile_bar"
      data-room={code || undefined}
      aria-hidden={!show}
      className={`lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-line bg-canvas px-4 pt-2 pb-[max(0.375rem,env(safe-area-inset-bottom))] transition-transform duration-300 motion-reduce:transition-none ${
        show ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
    >
      {inApp && (
        <p className="mb-1 text-center text-xs text-ink-2 truncate" data-ev-hint="in_app">
          In {inApp}? <span aria-hidden="true">⋯</span><span className="sr-only">Menu</span> → Open in browser keeps your Amazon cart.
        </p>
      )}
      <div className="flex items-center gap-2">
        <a
          href="#shop-items"
          data-ev="see_pieces"
          tabIndex={show ? 0 : -1}
          className="shrink-0 grid place-items-center min-h-12 px-4 rounded-btn border border-line text-ink text-sm font-semibold hover:bg-surface-2 transition-colors"
        >
          See pieces
        </a>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          tabIndex={show ? 0 : -1}
          className="flex-1 grid place-items-center min-h-12 text-center rounded-btn bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
        >
          {label} ({pieces})
        </a>
      </div>
      <p className="mt-1 text-center text-[11px] leading-tight text-muted">#ad · As an Amazon Associate, I earn from qualifying purchases.</p>
    </div>
  );
}
