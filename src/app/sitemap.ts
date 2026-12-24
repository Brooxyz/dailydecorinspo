import type { MetadataRoute } from "next";
import roomsData from "@/data/rooms.json";
import { liveFindTypes } from "@/lib/finds";
import { GUIDES } from "@/lib/guides";
import { ROUNDUPS } from "@/lib/roundups";
import { GIFT_GUIDES } from "@/lib/gifts";
import { FIX_LISTS, FIX_PAGES } from "@/lib/fixes";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
const BASE = SITE_URL;

export default function sitemap(): MetadataRoute.Sitemap {
  const rooms = roomsData.rooms.map((r) => ({
    url: `${BASE}/room/${r.slug}/`,
    lastModified: new Date(r.createdAt),
    changeFrequency: "monthly" as const,
    priority: 0.8,
    // room photo + product photos, so Google Images can find them (image sitemap)
    images: [r.roomImage, ...r.products.map((p) => p.image)].map((src) => `${BASE}${src}`),
  }));
  const finds = liveFindTypes().map((t) => ({
    url: `${BASE}/finds/${t.slug}/`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));
  const guides = [
    { url: `${BASE}/guides/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    ...GUIDES.map((g) => ({
      url: `${BASE}/guides/${g.slug}/`,
      lastModified: new Date(g.updated),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
  const picks = ROUNDUPS.map((r) => ({
    url: `${BASE}/picks/${r.slug}/`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));
  const gifts = [
    { url: `${BASE}/gifts/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 },
    ...GIFT_GUIDES.map((g) => ({ url: `${BASE}/gifts/${g.slug}/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
  const fixes = [
    { url: `${BASE}/fixes/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 },
    ...FIX_PAGES.map((p) => ({ url: `${BASE}/fixes/${p.slug}/`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...FIX_LISTS.map((l) => ({ url: `${BASE}/fixes/${l.slug}/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
  return [{ url: `${BASE}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/finds/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    { url: `${BASE}/budget-finds/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    { url: `${BASE}/room-planner/`, lastModified: new Date("2026-12-24"), changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${BASE}/quiz/`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${BASE}/gift-quiz/`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${BASE}/links/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.5 },
    { url: `${BASE}/about/`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.3 },
    { url: `${BASE}/disclosure/`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.3 }, ...gifts, ...fixes, ...rooms, ...finds, ...guides, ...picks];
}
