"""Real "last changed" dates for the sitemap, kept in src/lib/page-dates.json.

After a build it reads every page of out/sitemap.xml, takes a fingerprint of what a reader and Google see there (title,
description, texts, links and pictures inside <main>) and compares it with the stored one. Only a page whose fingerprint
changed gets today's date. The new dates go into page-dates.json (src/app/sitemap.ts reads it) and into out/sitemap.xml
of the build that was just made. A page without a stored date has no <lastmod> until this script has seen it.

  python scripts/page_dates.py            after a build (the daily pipeline runs it)
  python scripts/page_dates.py --dry      only list the pages that would get a new date

Not counted as a change: styling, order on the page, the header and footer, structured data, texts that stand on 30 or
more pages (buttons, the #ad line, sign-up box). Such a text stays "shared" for good (the list "shared" in the JSON), so a
page does not look changed when an old shared text falls to 29 pages, or a new one reaches 30, because of other pages.
"hold" in the JSON: a page whose sitemap date must stay as it is until a day (its real date is still recorded).
"""
import collections
import datetime
import hashlib
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
STORE = ROOT / "src" / "lib" / "page-dates.json"
SHARED = 30  # a text on this many pages belongs to the site, not to the page


class Page(HTMLParser):
    """Texts, links and pictures inside <main>, plus <title> and the description."""

    def __init__(self):
        super().__init__()
        self.main = self.skip = self.title = False
        self.tokens = set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "main":
            self.main = True
        elif tag in ("script", "style"):
            self.skip = True
        elif tag == "title":
            self.title = True
        elif tag == "meta" and a.get("name") == "description":
            self.tokens.add("description " + (a.get("content") or ""))
        elif self.main and tag == "a" and a.get("href"):
            self.tokens.add("link " + a["href"])
        elif self.main and tag == "img":
            self.tokens.add("picture " + (a.get("src") or "") + " " + (a.get("alt") or ""))

    def handle_endtag(self, tag):
        if tag == "main":
            self.main = False
        elif tag in ("script", "style"):
            self.skip = False
        elif tag == "title":
            self.title = False

    def handle_data(self, data):
        text = " ".join(data.split())
        if text and not self.skip and (self.main or self.title):
            self.tokens.add(("title " if self.title and not self.main else "") + text)


def short(text):
    return hashlib.sha1(text.encode()).hexdigest()[:8]


def read_pages(paths, out=OUT):
    pages = {}
    for path in paths:
        parser = Page()
        parser.feed((out / path.strip("/") / "index.html").read_text(encoding="utf-8"))
        pages[path] = {short(t): t for t in parser.tokens}
    return pages


def marks(pages, shared):
    return {p: hashlib.sha1("\n".join(sorted(t for h, t in tokens.items() if h not in shared)).encode()).hexdigest()[:12]
            for p, tokens in pages.items()}


def compare(texts, store, today):
    """-> ({path: {date, mark}}, changed paths, shared texts). Changed = differs with the old AND with the new shared list."""
    count = collections.Counter(h for tokens in texts.values() for h in tokens)
    before = set(store.get("shared", []))
    shared = before | {h for h, n in count.items() if n >= SHARED}
    now, as_before = marks(texts, shared), marks(texts, before)
    pages, changed = {}, []
    for path, mark in now.items():
        old = store["pages"].get(path)
        same = old and old["mark"] in (mark, as_before[path])
        pages[path] = {"date": old["date"] if same else today, "mark": mark}
        if not same:
            changed.append(path)
    return pages, changed, sorted(shared)


def main() -> int:
    today = datetime.date.today().isoformat()
    store = json.loads(STORE.read_text(encoding="utf-8")) if STORE.exists() else {"hold": {}, "pages": {}}
    xml_path = OUT / "sitemap.xml"
    xml = xml_path.read_text(encoding="utf-8")
    paths = [re.sub(r"^https?://[^/]+", "", u) for u in re.findall(r"<url>\s*<loc>([^<]+)</loc>", xml)]
    pages, changed, shared = compare(read_pages(paths), store, today)
    print(f"[page_dates] {len(paths)} pages, {len(changed)} changed since the last run")
    for path in changed[:12]:
        print("  ", path)
    if "--dry" in sys.argv:
        return 0

    def dated(m):
        path = re.sub(r"^https?://[^/]+", "", m.group(2))
        hold = store["hold"].get(path)
        date = hold["date"] if hold and today < hold["until"] else pages[path]["date"]
        rest = re.sub(r"<lastmod>[^<]*</lastmod>\s*", "", m.group(3))
        # <lastmod> goes where Next writes it: right before <changefreq>
        return m.group(1) + rest.replace("<changefreq>", f"<lastmod>{date}T00:00:00.000Z</lastmod>\n<changefreq>", 1)

    xml_path.write_text(re.sub(r"(<url>\s*<loc>([^<]+)</loc>)(.*?</url>)", dated, xml, flags=re.S), encoding="utf-8", newline="\n")
    lines = ",\n".join(f"    {json.dumps(p)}: {json.dumps(pages[p])}" for p in sorted(pages))
    holds = ",\n".join(f"    {json.dumps(p)}: {json.dumps(h)}" for p, h in store["hold"].items())
    STORE.write_text(f'{{\n  "hold": {{\n{holds}\n  }},\n  "shared": {json.dumps(shared)},\n  "pages": {{\n{lines}\n  }}\n}}\n', encoding="utf-8", newline="\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
