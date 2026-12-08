// Room photo WebP copies made by scripts/build_room_webp.py (400 / 800 / 1000 px wide); the JPG stays as fallback.
export const ROOM_WIDTHS = [400, 800, 1000] as const;

/** "/images/rooms/room-35.jpg" -> "…/webp/room-35-400.webp 400w, …" (empty for anything that is not a room JPG) */
export function roomWebpSrcSet(jpg: string): string {
  const m = jpg.match(/^\/images\/rooms\/(room-\d+)\.jpg$/);
  if (!m) return "";
  return ROOM_WIDTHS.map((w) => `/images/rooms/webp/${m[1]}-${w}.webp ${w}w`).join(", ");
}
