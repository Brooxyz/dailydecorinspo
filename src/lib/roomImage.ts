// Room photo WebP copies made by scripts/build_room_webp.py (400 / 800 / 1000 px wide); the JPG stays as fallback.
export const ROOM_WIDTHS = [400, 800, 1000] as const;

/** "/images/rooms/room-35.jpg" -> "…/webp/room-35-400.webp 400w, …" (empty for anything that is not a room JPG) */
export function roomWebpSrcSet(jpg: string): string {
  const m = jpg.match(/^\/images\/rooms\/(room-\d+)\.jpg$/);
  if (!m) return "";
  return ROOM_WIDTHS.map((w) => `/images/rooms/webp/${m[1]}-${w}.webp ${w}w`).join(", ");
}

// Product packshot WebP copies made by scripts/build_packshot_webp.py (400 / 800 px wide); the JPG stays as fallback.
export const PRODUCT_WIDTHS = [400, 800] as const;

/** "/images/products/room-35/lamp.jpg" -> "…/webp/room-35/lamp-400.webp 400w, …" (empty for anything else) */
export function productWebpSrcSet(jpg: string): string {
  const m = jpg.match(/^\/images\/products\/(room-\d+|fixes)\/([\w-]+)\.jpg$/);
  if (!m) return "";
  return PRODUCT_WIDTHS.map((w) => `/images/products/webp/${m[1]}/${m[2]}-${w}.webp ${w}w`).join(", ");
}

/** WebP srcset for a room photo or a product packshot ("" when there is no WebP copy) */
export function webpSrcSet(jpg: string): string {
  return roomWebpSrcSet(jpg) || productWebpSrcSet(jpg);
}
