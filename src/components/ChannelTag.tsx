"use client";

import { useEffect } from "react";
import { CHANNEL_TAGS } from "@/lib/affiliate";

// Visitors from a social bio link (?src=tiktok etc.) keep that channel's Amazon tag for 24h.
// Rewrites tag (and the cart link's AssociateTag) on every full amazon.com link, including links
// rendered later. amzn.to short links carry their own tag and are left alone. Renders nothing.
const KEY = "channelTag";
const DAY = 24 * 60 * 60 * 1000;

function currentTag(): string | null {
  const src = new URLSearchParams(window.location.search).get("src")?.toLowerCase() || "";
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
    obs.observe(document.body, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, []);
  return null;
}
