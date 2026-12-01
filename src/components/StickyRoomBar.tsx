"use client";

import { useEffect, useState } from "react";

/** Phones and tablets: a bar at the bottom with the whole-room cart button. It slides in once the
 *  room photo (#room-hero) has scrolled out of view and steps aside while the footer is on screen. */
export function StickyRoomBar({ code, pieces, href, label }: { code: string; pieces: number; href: string; label: string }) {
  const [pastHero, setPastHero] = useState(false);
  const [footerOn, setFooterOn] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("room-hero");
    const footer = document.querySelector("footer");
    const obs: IntersectionObserver[] = [];
    if (hero) {
      const o = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0));
      o.observe(hero);
      obs.push(o);
    }
    if (footer) {
      const o = new IntersectionObserver(([e]) => setFooterOn(e.isIntersecting));
      o.observe(footer);
      obs.push(o);
    }
    return () => obs.forEach((o) => o.disconnect());
  }, []);

  const show = pastHero && !footerOn;
  return (
    <div
      data-cta="sticky_mobile_bar"
      data-room={code || undefined}
      aria-hidden={!show}
      className={`lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-line bg-canvas/95 backdrop-blur px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 motion-reduce:transition-none ${
        show ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
    >
      <div className="flex items-center gap-2">
        <a
          href="#shop-items"
          tabIndex={show ? 0 : -1}
          className="shrink-0 py-3 px-4 rounded-full border border-line text-ink text-sm font-semibold hover:bg-surface-2 transition-colors"
        >
          See pieces
        </a>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          tabIndex={show ? 0 : -1}
          className="flex-1 text-center py-3 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
        >
          {label} ({pieces})
        </a>
      </div>
      <p className="mt-1.5 text-center text-[11px] text-muted">#ad · As an Amazon Associate, I earn from qualifying purchases.</p>
    </div>
  );
}
