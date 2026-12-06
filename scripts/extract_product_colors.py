"""Main color of every product packshot -> src/data/product-colors.json (0 tokens, numpy + OpenCV).

Packshots sit on pure white, so near-white background pixels are masked out; k-means (k=3, CIELAB) on the
rest, and the biggest cluster is the product's color. Used by the palette checker to suggest products that
match a palette. Key: "<room slug>#<product number>".
"""
import json
import math
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
ROOMS = ROOT / "src" / "data" / "rooms.json"
OUT = ROOT / "src" / "data" / "product-colors.json"
GIFTS = ROOT / "src" / "data" / "gifts.json"
GIFT_OUT = ROOT / "src" / "data" / "gift-colors.json"

# Color families for the gift quiz. The product name wins (it names the exact variant); the packshot is the fallback.
FAMILY_WORDS = [
    ("white", r"\b(white|snow)\b"), ("cream", r"\b(cream|ivory|beige|oatmeal|linen|natural|sand|taupe|khaki)\b"),
    ("grey", r"\b(gr[ae]y|silver|charcoal|stone)\b"), ("black", r"\b(black|matte black|cast iron)\b"),
    ("wood", r"\b(wood|wooden|oak|walnut|acacia|bamboo|teak|brown|rattan|wicker|leather|cognac)\b"),
    ("green", r"\b(green|sage|olive|eucalyptus|emerald|plant)\b"), ("blue", r"\b(blue|navy|teal)\b"),
    ("pink", r"\b(pink|blush|rose|red|pastel|burgundy|plaid|coral|mauve)\b"), ("gold", r"\b(gold|brass|bronze|copper|yellow|mustard)\b"),
]


def family_of_lab(L: float, a: float, b: float) -> str:
    C = math.hypot(a, b)
    if C < 9:
        if L > 82:
            return "cream" if b > 5 else "white"
        return "black" if L < 32 else "grey"
    h = math.degrees(math.atan2(b, a)) % 360
    if h >= 300 or h < 40:
        return "pink"
    if h < 100:
        if L < 55:
            return "wood"
        return "gold" if C > 35 else "cream"
    if h < 200:
        return "green"
    return "blue"


def gift_colors(main_color) -> None:
    import re
    guides = json.loads(GIFTS.read_text(encoding="utf-8"))
    out = {}
    for g in guides:
        for it in g["items"]:
            key = it.get("asin") or it["image"]
            if key in out:
                continue
            name = it["name"].lower()
            fams = [f for f, rx in FAMILY_WORDS if re.search(rx, name)]
            if not fams:
                c = main_color(ROOT / "public" / it["image"].lstrip("/"))
                if c is not None:
                    fams = [family_of_lab(*c)]
            out[key] = fams[:2]
    GIFT_OUT.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {GIFT_OUT.relative_to(ROOT)} ({len(out)} gifts)")


def main():
    rooms = json.loads(ROOMS.read_text(encoding="utf-8"))["rooms"]
    out = {}
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.3)
    cv2.setRNGSeed(7)
    def main_lab(path):
        img = cv2.imread(str(path))
        if img is None:
            return None
        img = cv2.resize(img, (160, 160), interpolation=cv2.INTER_AREA)
        lab = cv2.cvtColor(img.astype(np.float32) / 255.0, cv2.COLOR_BGR2LAB).reshape(-1, 3)
        C = np.hypot(lab[:, 1], lab[:, 2])
        fg = lab[(lab[:, 0] < 90) | (C > 8)]
        if len(fg) < 50:
            fg = lab
        k = 3
        _, labels, centers = cv2.kmeans(fg, k, None, crit, 3, cv2.KMEANS_PP_CENTERS)
        n = np.bincount(labels.flatten(), minlength=k)
        # the biggest cluster, unless it is pale shadow/glass/white while a real color covers 25%+
        order = list(np.argsort(-n))
        pick = order[0]
        for i in order[1:]:
            L0, C0 = centers[pick][0], float(np.hypot(*centers[pick][1:]))
            if L0 > 80 and C0 < 8 and n[i] / n.sum() >= 0.25:
                pick = i
                break
        c = centers[int(pick)].astype(float)
        return c, float(n[pick]) / len(fg)

    for r in rooms:
        for p in r["products"]:
            res = main_lab(ROOT / "public" / p["image"].lstrip("/"))
            if res is None:
                continue
            c, share = res
            px = np.array([[c]], dtype=np.float32)
            bgr = cv2.cvtColor(px, cv2.COLOR_LAB2BGR)[0, 0]
            rr, gg, bb = (np.clip(bgr[::-1], 0, 1) * 255).round().astype(int)
            out[f"{r['slug']}#{p['number']}"] = {
                "hex": f"#{rr:02x}{gg:02x}{bb:02x}",
                "lab": [round(c[0], 1), round(c[1], 1), round(c[2], 1)],
                "share": round(share, 2),
            }
    OUT.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)} ({len(out)} products)")
    gift_colors(lambda path: (lambda r: None if r is None else tuple(r[0]))(main_lab(path)))


if __name__ == "__main__":
    main()
