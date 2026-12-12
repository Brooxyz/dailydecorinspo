"""Stamp `checkedAt` on rooms whose Amazon links all came back LIVE in the latest online audit.

Reads reports/audit-latest.json (must be from `audit_storefront.py --online`) and writes
src/data/rooms.json. checkedAt is internal (OG modifiedTime only); the date is not shown to shoppers (user 2026-12-12). Rooms with any item that is
out of stock, unreachable or behind a CAPTCHA keep their old date and are listed so a person can look.
"""
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPORT = ROOT / "reports" / "audit-latest.json"
ROOMS = ROOT / "src" / "data" / "rooms.json"


def main() -> int:
    report = json.loads(REPORT.read_text(encoding="utf-8"))
    if report.get("mode") != "online":
        print("[checked-dates] latest audit is offline; run with --online first. Nothing changed.")
        return 0
    data = json.loads(ROOMS.read_text(encoding="utf-8"))
    by_id = {r["id"]: r for r in data["rooms"]}
    today = date.today().isoformat()
    stamped, problems = 0, []
    for r in report["rooms"]:
        room = by_id.get(r["id"])
        if not room:
            continue
        amazon = [p for p in r["products"] if p.get("onlineStatus") is not None]
        bad = [p for p in amazon if p["onlineStatus"] != "LIVE"]
        if amazon and not bad:
            if room.get("checkedAt") != today:
                room["checkedAt"] = today
                stamped += 1
        for p in bad:
            problems.append(f"Room {str(r['roomNumber']).zfill(2)} #{p['number']} {p['name'][:50]}: {p['onlineStatus']}")
    # same compact style as tools/common.py dump_rooms (inline hotspots and tags)
    txt = json.dumps(data, indent=2, ensure_ascii=False)
    txt = re.sub(r'"hotspot": \{\s*"x": ([\d.]+),\s*"y": ([\d.]+)\s*\}', r'"hotspot": {"x": \1, "y": \2}', txt)
    txt = re.sub(r'"tags": \[\s*([^\]]*?)\s*\]',
                 lambda m: '"tags": [' + ', '.join(s.strip() for s in m.group(1).split(',')) + ']', txt)
    json.loads(txt)
    ROOMS.write_text(txt + "\n", encoding="utf-8")
    print(f"[checked-dates] {stamped} rooms stamped {today}; {len(problems)} items need a look")
    for line in problems:
        print("  " + line)
    return 0


if __name__ == "__main__":
    sys.exit(main())
