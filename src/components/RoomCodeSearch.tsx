"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

/** "Type the room code from the video": a number goes straight to /r/<code>, words search the room list */
export function RoomCodeSearch() {
  const [value, setValue] = useState("");
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (!v) return;
    const code = v.toLowerCase().match(/^(?:room\s*)?#?0*(\d{1,3})$/)?.[1];
    // separates bio/video visitors who find their room from bounces (CRO_PLAN 2026-12-07)
    track("room_code_search", { room_code: code ?? "", query_type: code ? "code" : "keyword", page: window.location.pathname });
    const to = code ? `/r/${code.padStart(2, "0")}/${window.location.search}` : `/?q=${encodeURIComponent(v)}#rooms`;
    setTimeout(() => { window.location.href = to; }, 150); // give the GA hit a moment before leaving
  };
  return (
    <form onSubmit={go} className="flex gap-2" role="search">
      <label htmlFor="room-code" className="sr-only">Room code or name</label>
      <input
        id="room-code"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        inputMode="text"
        placeholder="Room code (e.g. 24) or keyword"
        className="flex-1 min-w-0 rounded-full border border-line bg-surface px-5 py-3 text-ink placeholder:text-muted focus:outline-none focus:border-muted"
      />
      <button type="submit" className="px-5 py-3 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors">
        Go
      </button>
    </form>
  );
}
