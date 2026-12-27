"""Single zero-token orchestrator for Daily Decor Inspo storefront maintenance."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

STOREFRONT_ROOT = Path(__file__).resolve().parent.parent
ENV_LOCAL_PATH = STOREFRONT_ROOT / ".env.local"


def load_env_local() -> dict[str, str]:
    """Read key=value pairs from .env.local without printing any secrets."""
    env_vars: dict[str, str] = {}
    if not ENV_LOCAL_PATH.exists():
        return env_vars
    for raw_line in ENV_LOCAL_PATH.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            env_vars[k.strip()] = v.strip()
    return env_vars


def run_step(label: str, cmd: list[str] | str, shell: bool = False) -> int:
    """Run a pipeline command inside storefront/ and stream concise output."""
    print(f"\n--- [{label}] ---")
    proc = subprocess.run(cmd, cwd=STOREFRONT_ROOT, shell=shell)
    return proc.returncode


def check_pinterest_account() -> int:
    """Run a single GET /v5/user_account check against Pinterest production API."""
    env_vars = load_env_local()
    token = os.environ.get("PINTEREST_ACCESS_TOKEN") or env_vars.get("PINTEREST_ACCESS_TOKEN")
    if not token:
        print("[pinterest] PINTEREST_ACCESS_TOKEN not found in .env.local or environment.")
        return 1

    req = urllib.request.Request(
        "https://api.pinterest.com/v5/user_account",
        headers={"Authorization": f"Bearer {token}"},
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            body = resp.read().decode("utf-8", errors="ignore")
            print(f"[pinterest] HTTP {resp.status} OK -> {body[:200]}")
            return 0
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="ignore")
        print(f"[pinterest] HTTP {exc.code}: {err_body[:200]}")
        return 1
    except Exception as exc:  # noqa: BLE001
        print(f"[pinterest] Connection failed: {exc}")
        return 1


def main() -> int:
    """Execute image optimization, pin generation, RSS/CSV feeds, audit, and optional build."""
    parser = argparse.ArgumentParser(description="Daily Decor Inspo zero-token pipeline.")
    parser.add_argument("--online", action="store_true", help="Run online link checks inside auditor.")
    parser.add_argument("--build", action="store_true", help="Run Next.js static export build.")
    parser.add_argument("--check-pinterest", action="store_true", help="Check Pinterest API account status.")
    args = parser.parse_args()

    py = sys.executable

    if run_step("1/4 Optimize Images", [py, "scripts/optimize_images.py"]) != 0:
        return 1

    # WebP copies of room photos (400/800/1000 px) for <picture>/srcset on the site; JPG stays as fallback
    if run_step("1b/4 Room WebP Copies", [py, "scripts/build_room_webp.py"]) != 0:
        return 1
    # WebP copies of product packshots (400/800 px); the JPGs stay for pins, feeds and JSON-LD
    if run_step("1c/4 Packshot WebP Copies", [py, "scripts/build_packshot_webp.py"]) != 0:
        return 1

    if run_step("2/4 Generate Pins (Sharp)", ["node", "scripts/generate-pins.mjs"]) != 0:
        return 1

    # Extra fresh pins (collage / zoom / product) + manifest for tools/schedule.py extras
    if run_step("2b/4 Generate Extra Pins", ["node", "scripts/generate-extra-pins.mjs"]) != 0:
        return 1

    # Video pins for rooms that do not have one yet (re-render a changed room with --force by hand)
    if run_step("2c/4 Generate Video Pins", ["node", "scripts/generate-video-pins.mjs"]) != 0:
        return 1

    # Product tour videos for Pinterest (2:3); the 9:16 TikTok/Reels copies are made by hand with --format social
    if run_step("2d/4 Generate Tour Videos", ["node", "scripts/generate-tour-videos.mjs", "--format", "pin"]) != 0:
        return 1

    # Measured color palette of every room photo (room pages + /guides/color-palette/)
    if run_step("2e/4 Extract Room Palettes", [py, "scripts/extract_palettes.py"]) != 0:
        return 1
    # Main color of each product packshot (palette checker suggestions)
    if run_step("2f/4 Extract Product Colors", [py, "scripts/extract_product_colors.py"]) != 0:
        return 1

    # Short room links /r/<code> in vercel.json for new rooms
    if run_step("2g/4 Sync Short Room Links", [py, "scripts/sync_room_redirects.py"]) != 0:
        return 1

    if run_step("3/4 Generate Pinterest RSS & CSV", [py, "scripts/generate_pinterest_feeds.py"]) != 0:
        return 1

    audit_cmd = [py, "scripts/audit_storefront.py"]
    if args.online:
        audit_cmd.append("--online")
    if run_step("4/4 Storefront Audit", audit_cmd) != 0:
        return 1

    # Online audit: rooms whose Amazon links are all live get today's "Products checked on" date
    if args.online and run_step("4b/4 Update Checked Dates", [py, "scripts/update_checked_dates.py"]) != 0:
        return 1

    if args.build:
        build_rc = run_step("5/5 Next.js Static Build", 'cmd /c "npm run build"', shell=True)
        if build_rc != 0:
            return build_rc
        # Sitemap: today's date only for the pages whose content changed (src/lib/page-dates.json, commit it with the change)
        if run_step("5b/5 Page Dates", [py, "scripts/page_dates.py"]) != 0:
            return 1

    if args.check_pinterest:
        run_step("Optional: Pinterest API Check", [py, "-c", "pass"])
        check_pinterest_account()

    print("\n[daily_pipeline] All requested steps completed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
