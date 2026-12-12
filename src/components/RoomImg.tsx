import type { ImgHTMLAttributes } from "react";
import { webpSrcSet } from "@/lib/roomImage";

/** Room photo as <picture>: WebP in 400/800/1000 widths for the browser to pick from `sizes`, JPG fallback.
 *  Every <img> prop (alt, className, loading, fetchPriority, width/height, style) goes to the inner <img>.
 *  The <picture> is display:contents, so layout classes on the <img> behave as before. */
/** 1x1 transparent GIF: a card hidden on phones (home "See all") points its phone <source> here, because Chrome
 *  still downloads loading=lazy images inside display:none. Dropping the prop later makes the browser load the real one. */
export const BLANK_IMG = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
export const PHONE = "(max-width: 639.98px)";

export function RoomImg({ src, sizes, phoneBlank = false, ...img }: ImgHTMLAttributes<HTMLImageElement> & { src: string; sizes: string; phoneBlank?: boolean }) {
  const srcSet = webpSrcSet(src);
  return (
    <picture className="contents">
      {phoneBlank && <source media={PHONE} srcSet={BLANK_IMG} />}
      {srcSet && <source type="image/webp" srcSet={srcSet} sizes={sizes} />}
      {/* phoneBlank: the JPG URL lives only in a <source>, so the phone preload scanner never sees it */}
      {phoneBlank && <source type="image/jpeg" srcSet={src} />}
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={phoneBlank ? BLANK_IMG : src} {...img} />
    </picture>
  );
}

/** Same <picture> wrapper for product packshots (WebP 400/800 from scripts/build_packshot_webp.py, JPG fallback). */
export const ProductImg = RoomImg;
