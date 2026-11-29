"""Measure the real color palette of every room photo -> src/data/palettes.json (0 tokens, numpy + OpenCV).

For each room: k-means in CIELAB on a downscaled photo, clusters merged when they look alike (deltaE < 12),
then the top 5 colors with their share of the image, plus a few numbers the color guide explains:
  - shares of the 1st/2nd/3rd color vs the 60-30-10 rule of thumb
  - lightness range (L*) between the lightest and darkest palette color
  - average chroma (how muted or saturated the room is)
  - hue spread of the colored (non-neutral) clusters: related hues vs contrasting hues
  - warm vs cool balance of the colored pixels
"""
import json
import math
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
ROOMS = ROOT / "src" / "data" / "rooms.json"
OUT = ROOT / "src" / "data" / "palettes.json"
NEUTRAL_C = 12  # chroma below this reads as a neutral (white, cream, grey, black)


def lab_of(img_bgr):
    lab = cv2.cvtColor(img_bgr.astype(np.float32) / 255.0, cv2.COLOR_BGR2LAB)
    return lab.reshape(-1, 3)


def hex_of(lab):
    px = np.array([[lab]], dtype=np.float32)
    bgr = cv2.cvtColor(px, cv2.COLOR_LAB2BGR)[0, 0]
    r, g, b = (np.clip(bgr[::-1], 0, 1) * 255).round().astype(int)
    return f"#{r:02x}{g:02x}{b:02x}"


def name_of(L, C, h):
    if C < NEUTRAL_C:
        if L > 88:
            return "white"
        if L > 72:
            return "cream" if h is not None and 40 < h < 110 and C > 4 else "light grey"
        if L > 45:
            return "greige" if C > 4 else "grey"
        if L > 22:
            return "charcoal" if C <= 4 else "dark brown"
        return "black"
    if h < 40:
        base = "terracotta" if L < 60 else "blush"
    elif h < 75:
        base = "walnut" if L < 50 else ("tan" if L < 72 else "sand")
    elif h < 105:
        base = "olive" if L < 55 else ("honey" if L < 70 else "warm beige")
    elif h < 170:
        base = "sage" if C < 30 else "green"
    elif h < 240:
        base = "teal" if h < 210 else "slate blue"
    elif h < 300:
        base = "navy" if L < 40 else "blue"
    else:
        base = "plum" if L < 50 else "pink"
    return base


def lab_center(c):
    return np.array(c["lab"], dtype=float)


def analyse(path: Path) -> dict:
    img = cv2.imread(str(path))
    img = cv2.resize(img, (200, 300), interpolation=cv2.INTER_AREA)
    lab = lab_of(img)
    k = 8
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 50, 0.2)
    cv2.setRNGSeed(7)
    _, labels, centers = cv2.kmeans(lab, k, None, crit, 4, cv2.KMEANS_PP_CENTERS)
    counts = np.bincount(labels.flatten(), minlength=k).astype(float)
    clusters = [[centers[i].astype(float), counts[i]] for i in range(k)]
    # merge look-alike clusters
    merged = True
    while merged:
        merged = False
        clusters.sort(key=lambda c: -c[1])
        for i in range(len(clusters)):
            for j in range(i + 1, len(clusters)):
                if np.linalg.norm(clusters[i][0] - clusters[j][0]) < 12:
                    a, b = clusters[i], clusters[j]
                    w = a[1] + b[1]
                    clusters[i] = [(a[0] * a[1] + b[0] * b[1]) / w, w]
                    del clusters[j]
                    merged = True
                    break
            if merged:
                break
    total = sum(c[1] for c in clusters)
    colors = []
    for center, n in sorted(clusters, key=lambda c: -c[1])[:5]:
        L, a, b = center
        C = math.hypot(a, b)
        h = (math.degrees(math.atan2(b, a)) + 360) % 360 if C >= 2 else None
        colors.append({"lab": [round(float(v), 1) for v in center], "hex": hex_of(center), "share": round(100 * n / total), "L": round(L), "C": round(C),
                       "h": None if h is None else round(h), "name": name_of(L, C, h)})
    # accent: a colored area whose hue clearly differs from the room's main hue (navy bedding, a green wall,
    # a pink stool). Big k-means clusters miss these because they cover little of the photo.
    accent = None
    Cpx = np.hypot(lab[:, 1], lab[:, 2])
    Hpx = (np.degrees(np.arctan2(lab[:, 2], lab[:, 1])) + 360) % 360
    tinted = Cpx >= 8
    if tinted.any():
        ang = np.radians(Hpx[tinted])
        main_h = (math.degrees(math.atan2(float(np.sin(ang).mean()), float(np.cos(ang).mean()))) + 360) % 360
        diff = np.abs(Hpx - main_h)
        diff = np.minimum(diff, 360 - diff)
        cand = lab[(Cpx >= 8) & (diff >= 45)]
        if len(cand) >= 0.005 * len(lab):
            kk = 2 if len(cand) >= 4 else 1
            _, vl, vc = cv2.kmeans(cand, kk, None, crit, 3, cv2.KMEANS_PP_CENTERS)
            vn = np.bincount(vl.flatten(), minlength=kk)
            i = int(np.argmax(vn))
            cen = vc[i].astype(float)
            Cc = math.hypot(cen[1], cen[2])
            hh = (math.degrees(math.atan2(cen[2], cen[1])) + 360) % 360
            accent = {"hex": hex_of(cen), "share": max(1, round(100 * vn[i] / len(lab))), "L": round(cen[0]), "C": round(Cc),
                      "h": round(hh), "name": name_of(cen[0], max(Cc, NEUTRAL_C), hh)}
    # pixel-level stats
    L, A, B = lab[:, 0], lab[:, 1], lab[:, 2]
    C = np.hypot(A, B)
    H = (np.degrees(np.arctan2(B, A)) + 360) % 360
    colored = C >= NEUTRAL_C
    warm = colored & ((H < 105) | (H > 330))
    cool = colored & (H >= 105) & (H <= 330)
    chroma_hues = [c["h"] for c in colors + ([accent] if accent else []) if c["C"] >= NEUTRAL_C and c["h"] is not None]
    spread = 0
    for i in range(len(chroma_hues)):
        for j in range(i + 1, len(chroma_hues)):
            d = abs(chroma_hues[i] - chroma_hues[j])
            spread = max(spread, min(d, 360 - d))
    Ls = [c["L"] for c in colors]
    return {
        "colors": colors,
        "accent": accent,
        "top3": [c["share"] for c in colors[:3]],
        "lightnessRange": max(Ls) - min(Ls),
        "avgChroma": round(float(C.mean()), 1),
        "neutralShare": round(100 * float((~colored).mean())),
        "warmShare": round(100 * float(warm.mean())),
        "coolShare": round(100 * float(cool.mean())),
        "hueSpread": spread,
    }


def describe(p: dict) -> dict:
    """Plain-English reading of the numbers (rules of thumb, see /guides/color-palette/)."""
    scheme = (
        "neutral" if p["neutralShare"] >= 80 or p["hueSpread"] == 0
        else "related hues" if p["hueSpread"] <= 60
        else "contrasting accent" if p["hueSpread"] >= 120
        else "mixed hues"
    )
    temp = "warm" if p["warmShare"] > 2 * max(p["coolShare"], 1) else "cool" if p["coolShare"] > 2 * max(p["warmShare"], 1) else "balanced"
    mood = "muted" if p["avgChroma"] < 14 else "soft" if p["avgChroma"] < 22 else "rich"
    contrast = "high" if p["lightnessRange"] >= 60 else "medium" if p["lightnessRange"] >= 35 else "low"
    return {"scheme": scheme, "temperature": temp, "saturation": mood, "contrast": contrast}


def moods(slug: str, p: dict) -> list[str]:
    """Browse tags for the home page palette filter."""
    cs = p["colors"]
    tot = sum(c["share"] for c in cs) or 1
    mean_L = sum(c["L"] * c["share"] for c in cs) / tot
    dark = sum(c["share"] for c in cs if c["L"] < 35) / tot
    names = [c["name"] for c in cs] + ([p["accent"]["name"]] if p.get("accent") else [])
    tags = []
    if cs[0]["L"] >= 78 and cs[0]["share"] >= 40:
        tags.append("light-airy")
    if mean_L < 55 or dark >= 0.3:
        tags.append("moody")
    if any(n in ("walnut", "tan", "honey", "terracotta") for n in [c["name"] for c in cs if c["share"] >= 13]) and p["saturation"] != "muted":
        tags.append("warm-wood")
    if "sage" in slug or any(n in ("sage", "green", "olive", "teal") for n in names):
        tags.append("greenery")
    return tags or ["warm-neutral"]


def main():
    rooms = json.loads(ROOMS.read_text(encoding="utf-8"))["rooms"]
    out = {}
    for r in rooms:
        p = analyse(ROOT / "public" / r["roomImage"].lstrip("/"))
        p.update(describe(p))
        p["moods"] = moods(r["slug"], p)
        out[r["slug"]] = p
        print(f"{r['slug'][:34]:34} {p['scheme']:18} {p['temperature']:8} {p['saturation']:6} contrast={p['contrast']:6} "
              f"top3={p['top3']} " + " ".join(f"{c['name']}" for c in p["colors"]) + (f" | accent {p['accent']['name']} {p['accent']['share']}%" if p["accent"] else ""))
    OUT.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    print("wrote", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
