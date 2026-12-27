import type { MetadataRoute } from "next";
import { roomsData } from "@/lib/catalog";
import { liveFindTypes } from "@/lib/finds";
import { FIX_LISTS, FIX_PAGES } from "@/lib/fixes";
import { GIFT_GUIDES } from "@/lib/gifts";
import { GUIDE_CHARTS } from "@/lib/guideCharts";
import { GUIDES } from "@/lib/guides";
import pageDates from "@/lib/page-dates.json";
import { ROUNDUPS } from "@/lib/roundups";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// <lastmod> is the day the page's own content last changed (scripts/page_dates.py finds it after each build), never the
// build time: Google only uses the date when it is right. A page the script has not seen yet has none.
const DATES = pageDates.pages as Record<string, { date: string }>;
const HOLD = pageDates.hold as Record<string, { date: string; until: string }>;
const TODAY = new Date().toISOString().slice(0, 10);

type Freq = "weekly" | "monthly" | "yearly";
function entry(path: string, changeFrequency: Freq, priority: number, images: string[] = []): MetadataRoute.Sitemap[number] {
  const date = HOLD[path] && TODAY < HOLD[path].until ? HOLD[path].date : DATES[path]?.date;
  return {
    url: `${SITE_URL}${path}`,
    ...(date ? { lastModified: new Date(date) } : {}),
    changeFrequency,
    priority,
    // pictures of the page, so Google Images can find them (image sitemap)
    ...(images.length ? { images: [...new Set(images)].map((src) => `${SITE_URL}${src}`) } : {}),
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    entry("/", "weekly", 1),
    entry("/finds/", "weekly", 0.7),
    entry("/budget-finds/", "weekly", 0.7),
    entry("/room-planner/", "monthly", 0.8),
    entry("/quiz/", "monthly", 0.5),
    entry("/gift-quiz/", "monthly", 0.5),
    entry("/links/", "weekly", 0.5),
    entry("/about/", "yearly", 0.3),
    entry("/disclosure/", "yearly", 0.3),
    entry("/gifts/", "weekly", 0.8),
    ...GIFT_GUIDES.map((g) => entry(`/gifts/${g.slug}/`, "weekly", 0.8, g.items.map((p) => p.image))),
    entry("/fixes/", "weekly", 0.8),
    ...FIX_PAGES.map((p) => entry(`/fixes/${p.slug}/`, "monthly", 0.8)),
    ...FIX_LISTS.map((l) => entry(`/fixes/${l.slug}/`, "weekly", 0.8, l.items.map((p) => p.image))),
    ...roomsData.rooms.map((r) => entry(`/room/${r.slug}/`, "monthly", 0.8, [r.roomImage, ...r.products.map((p) => p.image)])),
    ...liveFindTypes().map((t) => entry(`/finds/${t.slug}/`, "weekly", 0.7)),
    entry("/guides/", "weekly", 0.7),
    ...GUIDES.map((g) => entry(`/guides/${g.slug}/`, "monthly", 0.8, Object.entries(GUIDE_CHARTS).filter(([k, c]) => (c.guide ?? k) === g.slug).map(([, c]) => c.src))),
    ...ROUNDUPS.map((r) => entry(`/picks/${r.slug}/`, "weekly", 0.7)),
  ];
}
