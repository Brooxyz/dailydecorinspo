"""indexnow.py - tell Bing (and the other IndexNow engines: Yandex, Seznam, Naver) which pages changed. $0, no account.

Run after a deploy (the key file must be live first):
  python scripts/indexnow.py                 every URL in the live sitemap
  python scripts/indexnow.py /fixes/ /room/x/  only these paths
The key is public by design (IndexNow proves site ownership with public/<key>.txt). Docs: https://www.indexnow.org/documentation
"""
import json
import re
import sys
import urllib.request

SITE = "https://thedailydecorinspo.com"
KEY = "062b81cae68b0c0a11ab508191fec3d0"


def sitemap_urls():
    with urllib.request.urlopen(urllib.request.Request(f"{SITE}/sitemap.xml", headers={"User-Agent": "ddi-indexnow/1.0"}), timeout=30) as r:
        return re.findall(r"<loc>([^<]+)</loc>", r.read().decode("utf-8"))


def main():
    paths = sys.argv[1:]
    urls = [SITE + p for p in paths] if paths else sitemap_urls()
    body = json.dumps({"host": SITE.split("//")[1], "key": KEY, "keyLocation": f"{SITE}/{KEY}.txt", "urlList": urls[:10000]}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print(f"IndexNow: HTTP {r.status} for {len(urls)} URLs (200/202 = accepted)")
    except urllib.error.HTTPError as e:
        print(f"IndexNow: HTTP {e.code} {e.reason} (403 = key file not live yet, 422 = URL outside the host)")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
