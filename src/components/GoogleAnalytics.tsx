"use client";

import Script from "next/script";
import { useEffect } from "react";
import { GA_MEASUREMENT_ID, SITE_URL } from "@/lib/site";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

// Which channel brought the visitor: ?src= / ?utm_source= / ?ref= aliases, kept for the session
// so every later Amazon click on any page carries it.
const SOURCE_KEY = "visitSource";
const ALIASES: Record<string, string> = { tt: "tiktok", yt: "youtube", ig: "instagram", pin: "pinterest" };

function visitSource(): string {
  try {
    const q = new URLSearchParams(window.location.search);
    const raw = (q.get("src") || q.get("utm_source") || q.get("ref") || "").toLowerCase();
    let src = ALIASES[raw] || raw;
    if (!src && /pinterest\./.test(document.referrer)) src = "pinterest";
    if (src) sessionStorage.setItem(SOURCE_KEY, src.slice(0, 30));
    // Which video/pin/campaign: kept for the session like the source
    for (const k of ["utm_campaign", "utm_content"]) {
      const v = q.get(k);
      if (v) sessionStorage.setItem(k, v.slice(0, 100));
    }
    return sessionStorage.getItem(SOURCE_KEY) || "direct";
  } catch {
    return "direct";
  }
}

function stored(k: string): string {
  try {
    return sessionStorage.getItem(k) || "";
  } catch {
    return "";
  }
}

/** Where on the page the Amazon link sits, for the cta_type event field */
function ctaType(a: HTMLAnchorElement): string {
  const marked = a.closest("[data-cta]")?.getAttribute("data-cta");
  if (marked) return marked;
  if (a.href.includes("/gp/aws/cart/add")) return a.closest("details") ? "selected_cart" : "add_all_cart";
  if (a.closest("[data-hotspot-card]")) return "hotspot";
  if (a.closest('[id^="product-"]')) return "product_card";
  return "other";
}

/** GA4 page views plus one "amazon_outbound_click" event per Amazon link tap.
 *  Renders nothing until GA_MEASUREMENT_ID is set in src/lib/site.ts. */
export function GoogleAnalytics() {
  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    const source = visitSource();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a") as HTMLAnchorElement | null;
      if (!a || !/^https:\/\/(www\.amazon\.com|amzn\.to)\//.test(a.href)) return;
      const asin = a.href.match(/\/dp\/([A-Z0-9]{10})/)?.[1] || a.closest("[data-asin]")?.getAttribute("data-asin") || "";
      // the card on the home photo names its room itself (data-ev-room) and counts as cta_type home_card
      const room = window.location.pathname.match(/^\/room\/([^/]+)/)?.[1] || a.closest("[data-ev-room]")?.getAttribute("data-ev-room") || "";
      window.gtag?.("event", "amazon_outbound_click", {
        room_id: room,
        page_path: window.location.pathname,
        asin,
        source,
        cta_type: ctaType(a),
        price_tier: a.closest("[data-tier]")?.getAttribute("data-tier") || "",
        utm_campaign: stored("utm_campaign"),
        utm_content: stored("utm_content"),
        transport_type: "beacon",
      });
    };
    // Engagement events (2026-12-20, reports-private/iyilestirme-listesi-2026-12-20.md item 2): any element marked
    // data-ev="name" sends that event on tap, so we can see what story visitors do before (or instead of) an
    // Amazon click. Marked today: hotspot_open (photo dots, only when opening), strip_tap (phone strip under the
    // photo), see_pieces (bottom bar), hero_number / hero_shelf (home page: a number on the photo / the shelf beside
    // it; data-ev-room names the room, because the home page has none in its address). Plus scroll_half once per page
    // when half the page has been seen.
    const base = () => ({
      room_id: window.location.pathname.match(/^\/room\/([^/]+)/)?.[1] || "",
      page_path: window.location.pathname,
      source,
      utm_campaign: stored("utm_campaign"),
      utm_content: stored("utm_content"),
    });
    const onEv = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-ev]");
      if (!el || el.getAttribute("aria-expanded") === "true") return;
      if (e.defaultPrevented) return; // HeroCarousel cancels a tap made just as the photo changed: it opens nothing
      const room = el.getAttribute("data-ev-room");
      window.gtag?.("event", el.getAttribute("data-ev") || "tap", { ...base(), ...(room ? { room_id: room } : {}), ev_label: el.getAttribute("data-ev-label") || "" });
    };
    // real_visitor (2026-12-22): once per session, on the first real tap, key press or wheel/touch scroll. GA4 counted
    // about 195 of 313 sessions from Meta and cloud data-center cities (link checkers that run the page but never
    // touch it), so judge channels by this event, not by sessions.
    const TOUCHES = ["pointerdown", "touchmove", "wheel", "keydown"] as const;
    const stopTouch = () => TOUCHES.forEach((t) => window.removeEventListener(t, onTouch, true));
    const onTouch = (e: Event) => {
      if (!e.isTrusted || navigator.webdriver) return;
      stopTouch();
      if (stored("realVisitor")) return;
      try {
        sessionStorage.setItem("realVisitor", "1");
      } catch {}
      window.gtag?.("event", "real_visitor", base());
    };
    TOUCHES.forEach((t) => window.addEventListener(t, onTouch, { capture: true, passive: true }));
    let halfSent = false;
    const onScroll = () => {
      if (halfSent) return;
      const doc = document.documentElement;
      if (window.scrollY + window.innerHeight >= doc.scrollHeight * 0.5 && doc.scrollHeight > window.innerHeight * 1.5) {
        halfSent = true;
        window.gtag?.("event", "scroll_half", base());
        window.removeEventListener("scroll", onScroll);
      }
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("click", onEv, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      stopTouch();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("click", onEv, true);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!GA_MEASUREMENT_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {/* Our own devices: open any page once with ?internal=1 and this browser stops sending GA4 data
            (weekly review 2026-12-07: 24 of 33 users were us). ?internal=0 turns it back on.
            Only the live domain is measured (2026-12-25): local previews had sent 115 planner_shuffle events
            before the planner was live. */}
        {`try{var q=new URLSearchParams(location.search).get('internal');if(q==='1'){localStorage.setItem('ddi_internal','1');alert('This browser is now excluded from Daily Decor Inspo analytics.');}else if(q==='0'){localStorage.removeItem('ddi_internal');alert('Analytics is on again for this browser.');}if(location.hostname!=='${new URL(SITE_URL).hostname}'||localStorage.getItem('ddi_internal')==='1')window['ga-disable-${GA_MEASUREMENT_ID}']=true;}catch(e){}
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`}
      </Script>
    </>
  );
}
