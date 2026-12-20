"""Keep the short room links in vercel.json in sync with rooms.json.

/r/04 and /r/4 (with or without a trailing slash) redirect to the room page, so a video can say
"room 04" and the link-in-bio search or a DM can send people to thedailydecorinspo.com/r/04.
Vercel keeps the query string (?src=instagram etc.) on redirects. Temporary (307) redirects, so a
code can be reused later. Other redirects in vercel.json are left as they are.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Short social links (2026-12-14, user: "the links on our social media look long and silly").
# /yt = YouTube bio, /yt/41 = room 41, /yt/41/cart = room 41 with utm_content=cart, /yt/gifts/cozy-gifts = any page.
# Each adds src (Amazon channel tag, src/lib/affiliate.ts) + utm_source/medium/campaign (GA4) and keeps any query.
# Room links hop once more through /41 (the spoken short link below), so these rules never need a room slug.
# Pinterest pin CSVs keep the direct room URL (Pinterest dislikes redirecting pin links; the URL is not shown).
SURFACES = {"yt": "youtube", "ig": "instagram", "tt": "tiktok", "fb": "facebook", "pin": "pinterest"}


# Story links (675876e, 2026-12-20): Vercel fills only one param per query value, so the generic room-:n-:c rule
# would give utm_campaign=room-N. These explicit rules put the story kind into utm_campaign (GA4 Session campaign)
# and must come before the generic /:n/:c rule.
STORY_SURFACES = ("ig", "fb")
STORY_KINDS = ("story-reel", "story-video", "story-photo")


def social_rules() -> list[dict]:
    out = []
    for code, src in SURFACES.items():
        q = f"src={src}&utm_source={src}&utm_medium=social"
        if code in STORY_SURFACES:
            for kind in STORY_KINDS:
                out.append({"source": f"/{code}/:n(\\d{{1,3}})/{kind}{{/}}?",
                            "destination": f"/:n/?{q}&utm_campaign=room-:n-{kind}&utm_content={kind}",
                            "permanent": False})
        for tail in ("", "/"):
            out.append({"source": f"/{code}{tail}", "destination": f"/links/?{q}&utm_campaign=bio", "permanent": False})
            out.append({"source": f"/{code}/:n(\\d{{1,3}}){tail}",
                        "destination": f"/:n/?{q}&utm_campaign=room-:n", "permanent": False})
            out.append({"source": f"/{code}/:n(\\d{{1,3}})/:c([a-z0-9-]{{1,30}}){tail}",
                        "destination": f"/:n/?{q}&utm_campaign=room-:n&utm_content=:c", "permanent": False})
        for tail in ("/", ""):  # with the slash first, or /fb/budget-finds/ is not matched
            out.append({"source": f"/{code}/:path+{tail}", "destination": f"/:path+/?{q}&utm_campaign=page",
                        "permanent": False})
    return out


def main() -> int:
    rooms = json.loads((ROOT / "src/data/rooms.json").read_text(encoding="utf-8"))["rooms"]
    path = ROOT / "vercel.json"
    cfg = json.loads(path.read_text(encoding="utf-8"))
    social = tuple(f"/{c}" for c in SURFACES)
    ours = lambda r: (r["source"].startswith("/r/") or re.match(r"^/(\d+|:code\(.*?\))/?$", r["source"])
                      or r["source"].split("/", 2)[1:2] and "/" + r["source"].split("/", 2)[1] in social)
    kept = [r for r in cfg.get("redirects", []) if not ours(r)]
    short, spoken = [], []
    for room in rooms:
        m = re.search(r"-(\d+)$", room["slug"])
        if not m:
            continue
        dest = f"/room/{room['slug']}/"
        for code in sorted({m.group(1), str(int(m.group(1)))}):
            for tail in ("", "/"):
                short.append({"source": f"/r/{code}{tail}", "destination": dest, "permanent": False})
                # Spoken short URL (voiced videos say "dailydecorinspo dot vercel dot app slash 41"; CRO_PLAN 2026-12-06).
                # Typed visits get ?src=shorturl so GA4 can count them; a link that already has ?src= keeps its own.
                spoken.append({"source": f"/{code}{tail}", "missing": [{"type": "query", "key": "src"}],
                               "destination": f"{dest}?src=shorturl", "permanent": False})
                spoken.append({"source": f"/{code}{tail}", "destination": dest, "permanent": False})
    # Unknown codes (a typo, or a room that is gone) land on the room list instead of a 404.
    # Vercel checks redirects in order, so these catch-alls must stay last.
    short += [
        {"source": "/r/:code", "destination": "/?notfound=:code#rooms", "permanent": False},
        {"source": "/r/:code/", "destination": "/?notfound=:code#rooms", "permanent": False},
    ]
    spoken += [
        {"source": "/:code(\\d{1,3})", "destination": "/?notfound=:code#rooms", "permanent": False},
        {"source": "/:code(\\d{1,3})/", "destination": "/?notfound=:code#rooms", "permanent": False},
    ]
    # Social short links first: /yt/41 must not fall into the catch-alls below
    short = social_rules() + short + spoken
    cfg["redirects"] = kept + short
    new = json.dumps(cfg, indent=2) + "\n"
    if path.read_text(encoding="utf-8") != new:
        path.write_text(new, encoding="utf-8")
        print(f"[sync_room_redirects] vercel.json updated: {len(short)} short links")
    else:
        print(f"[sync_room_redirects] up to date ({len(short)} short links)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
