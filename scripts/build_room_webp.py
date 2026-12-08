"""Pre-build WebP copies of every room photo at 400 / 800 / 1000 px wide (zero tokens, $0, Pillow only).

public/images/rooms/room-NN.jpg  ->  public/images/rooms/webp/room-NN-{400,800,1000}.webp
The JPG stays as the <picture> fallback and for pins/OG images. Only room photos: product packshots are untouched.
Skips a size whose WebP is newer than the JPG, so the daily pipeline run is quick. Use --force to rebuild all.
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ROOMS = ROOT / "public" / "images" / "rooms"
OUT = ROOMS / "webp"
WIDTHS = (400, 800, 1000)  # keep in sync with ROOM_WIDTHS in src/lib/roomImage.ts
QUALITY = 74


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    OUT.mkdir(exist_ok=True)
    made = 0
    jpg_bytes = webp_bytes = 0
    for jpg in sorted(ROOMS.glob("room-*.jpg")):
        jpg_bytes += jpg.stat().st_size
        with Image.open(jpg) as im:
            im = im.convert("RGB")
            for w in WIDTHS:
                dst = OUT / f"{jpg.stem}-{w}.webp"
                if args.force or not dst.exists() or dst.stat().st_mtime < jpg.stat().st_mtime:
                    h = round(im.height * w / im.width)
                    img = im if w >= im.width else im.resize((w, h), Image.LANCZOS)
                    img.save(dst, "WEBP", quality=QUALITY, method=6)
                    made += 1
        webp_bytes += (OUT / f"{jpg.stem}-800.webp").stat().st_size
    print(f"[build_room_webp] {made} files written; rooms JPG total {jpg_bytes/1e6:.2f} MB, 800w WebP total {webp_bytes/1e6:.2f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
