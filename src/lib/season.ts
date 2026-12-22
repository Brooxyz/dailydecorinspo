// Seasonal home order and the Christmas delivery cue (2026-12-08, site scorecard).
// Checked on the visitor's clock in the browser, so the switch needs no redeploy; the build date only sets the
// first paint (the static HTML), and the browser re-sorts on load if the phase changed since the build.
//   christmas: until Dec 25 (from Nov 15)  -> CHRISTMAS_ROOMS first
//   january:   Dec 26 to Jan 15            -> JANUARY_ROOMS first
//   none:      the rest of the year        -> newest first, as before
export const CHRISTMAS_ROOMS = [35, 36, 24, 18, 19, 38, 30];
export const JANUARY_ROOMS = [45, 39, 31, 28, 43, 40, 27, 29, 20]; // 12-18: + 45 New Year walking pad, 43 winter mudroom

export type Season = "christmas" | "january" | "none";

export function seasonOf(ms: number): Season {
  const d = new Date(ms);
  const m = d.getMonth() + 1; // local time
  const day = d.getDate();
  if ((m === 11 && day >= 15) || (m === 12 && day <= 25)) return "christmas"; // through Christmas Day
  if ((m === 12 && day >= 26) || (m === 1 && day <= 15)) return "january";
  return "none";
}

export const roomNumber = (slug: string) => Number(slug.match(/-(\d+)$/)?.[1] ?? 0);

/** Pinned rooms first (in the listed order), then the rest in their given order (newest first). */
export function seasonalOrder<T extends { slug: string }>(rooms: T[], season: Season): T[] {
  const pin = season === "christmas" ? CHRISTMAS_ROOMS : season === "january" ? JANUARY_ROOMS : [];
  if (!pin.length) return rooms;
  const first = pin.map((n) => rooms.find((r) => roomNumber(r.slug) === n)).filter((r): r is T => !!r);
  return [...first, ...rooms.filter((r) => !first.includes(r))];
}

/** Christmas delivery cue: shown through Dec 24 (visitor's local date), hidden afterwards. */
export const shipCueLive = (ms: number) => {
  const d = new Date(ms);
  return d.getMonth() === 11 && d.getDate() <= 24;
};

/** From Dec 20 "order early" is too late: the cue switches to last-minute wording. */
export const shipCueLate = (ms: number) => {
  const d = new Date(ms);
  return d.getMonth() === 11 && d.getDate() >= 20;
};
