"use client";

import { useEffect } from "react";
import { CHANNEL_TAGS } from "@/lib/affiliate";

// Visitors from a social bio link (?src=tiktok etc.) keep that channel's Amazon tag for 24h.
// Rewrites tag (and the cart link's AssociateTag) on every full amazon.com link, including links
// rendered later. amzn.to short links carry their own tag and are left alone. Renders nothing.
const KEY = "channelTag";
const DAY = 24 * 60 * 60 * 1000;

function currentTag(): string | null {
  // ?src=tiktok (bio links), ?utm_source=tiktok or ?ref=tt all mean the same channel.
  // Pinterest visitors keep the site tag on purpose: dailydecorpin-20 is only for pins that link straight to Amazon.
  const q = new URLSearchParams(window.location.search);
  const raw = (q.get("src") || q.get("utm_source") || q.get("ref") || "").toLowerCase();
  const src = ({ tt: "tiktok", yt: "youtube", ig: "instagram", fb: "facebook" } as Record<string, string>)[raw] || raw;
  const fresh = CHANNEL_TAGS[src];
  try {
    if (fresh) {
      localStorage.setItem(KEY, JSON.stringify({ tag: fresh, exp: Date.now() + DAY }));
      return fresh;
    }
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && saved.exp > Date.now() && Object.values(CHANNEL_TAGS).includes(saved.tag)) return saved.tag;
  } catch {}
  return fresh || null;
}

function retag(root: ParentNode, tag: string) {
  root.querySelectorAll<HTMLAnchorElement>('a[href^="https://www.amazon.com/"]').forEach((a) => {
    try {
      const u = new URL(a.href);
      if (u.searchParams.get("tag") === tag) return;
      u.searchParams.set("tag", tag);
      if (u.searchParams.has("AssociateTag")) u.searchParams.set("AssociateTag", tag);
      a.href = u.toString();
    } catch {}
  });
}

export function ChannelTag() {
  useEffect(() => {
    if (!Object.keys(CHANNEL_TAGS).length) return;
    const tag = currentTag();
    if (!tag) return;
    retag(document, tag);
    const obs = new MutationObserver(() => retag(document, tag));
    // href too: React rewrites a link's href when state changes (the "choose items" cart link)
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
    return () => obs.disconnect();
  }, []);
  return null;
}
