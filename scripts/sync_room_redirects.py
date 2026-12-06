"""Keep the short room links in vercel.json in sync with rooms.json.

/r/04 and /r/4 (with or without a trailing slash) redirect to the room page, so a video can say
"room 04" and the link-in-bio search or a DM can send people to dailydecorinspo.vercel.app/r/04.
Vercel keeps the query string (?src=instagram etc.) on redirects. Temporary (307) redirects, so a
code can be reused later. Other redirects in vercel.json are left as they are.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    rooms = json.loads((ROOT / "src/data/rooms.json").read_text(encoding="utf-8"))["rooms"]
    path = ROOT / "vercel.json"
    cfg = json.loads(path.read_text(encoding="utf-8"))
    ours = lambda r: r["source"].startswith("/r/") or re.match(r"^/(\d+|:code\(.*?\))/?$", r["source"])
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
    short += spoken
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
