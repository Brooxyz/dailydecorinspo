"""Pre-build WebP copies of every product packshot at 400 / 800 px wide (zero tokens, $0, Pillow only).

public/images/products/room-NN/<name>.jpg  ->  public/images/products/webp/room-NN/<name>-{400,800}.webp
The JPG stays as the <picture> fallback and for pins, feeds and JSON-LD. Keep WIDTHS in sync with PRODUCT_WIDTHS in
src/lib/roomImage.ts. Skips a size whose WebP is newer than the JPG; --force rebuilds all.
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PRODUCTS = ROOT / "public" / "images" / "products"
OUT = PRODUCTS / "webp"
WIDTHS = (400, 800)
QUALITY = 78


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    made = n = 0
    jpg_bytes = webp_bytes = 0
    for jpg in sorted([*PRODUCTS.glob("room-*/*.jpg"), *PRODUCTS.glob("fixes/*.jpg")]):  # fixes/ = /fixes/ lists (2026-12-15)
        n += 1
        jpg_bytes += jpg.stat().st_size
        dst_dir = OUT / jpg.parent.name
        dst_dir.mkdir(parents=True, exist_ok=True)
        with Image.open(jpg) as im:
            im = im.convert("RGB")
            for w in WIDTHS:
                dst = dst_dir / f"{jpg.stem}-{w}.webp"
                if args.force or not dst.exists() or dst.stat().st_mtime < jpg.stat().st_mtime:
                    img = im if w >= im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
                    img.save(dst, "WEBP", quality=QUALITY, method=6)
                    made += 1
        webp_bytes += (dst_dir / f"{jpg.stem}-400.webp").stat().st_size
    print(f"[build_packshot_webp] {made} files written for {n} packshots; JPG total {jpg_bytes/1e6:.2f} MB, "
          f"400w WebP total {webp_bytes/1e6:.2f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
