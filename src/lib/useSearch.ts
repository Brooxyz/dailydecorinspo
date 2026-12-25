"use client";

import { useEffect, useState } from "react";
import { build, type Engine, type SearchIndex } from "@/lib/search";

let loading: Promise<{ index: SearchIndex; engine: Engine }> | null = null;
const load = () => (loading ??= fetch("/search.json").then((r) => {
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}).then((index: SearchIndex) => ({ index, engine: build(index) })).catch((e) => { loading = null; throw e; }));

/** The search index, fetched once per page and only when `on` turns true. "failed" when offline: rooms still show. */
export function useSearch(on: boolean) {
  const [data, setData] = useState<{ index: SearchIndex; engine: Engine } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!on || data) return;
    let live = true;
    load().then((d) => live && setData(d), () => live && setFailed(true));
    return () => { live = false; };
  }, [on, data]);
  return { data, failed };
}
