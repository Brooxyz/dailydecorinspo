"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { giftSeasonOf, seasonalGifts, type GiftSeason } from "@/lib/season";

// Gift tiles in seasonal order (lib/season.ts): the static page uses the build date, then the visitor's own date decides.
// The tiles are drawn on the server and only change places here; all have the same size and sit below the first screen.
export function SeasonalTiles({ tiles, season: built }: { tiles: { slug: string; tile: ReactNode }[]; season: GiftSeason }) {
  const [season, setSeason] = useState(built);
  useEffect(() => setSeason(giftSeasonOf(Date.now())), []);
  return seasonalGifts(tiles, season).map((t) => <Fragment key={t.slug}>{t.tile}</Fragment>);
}
