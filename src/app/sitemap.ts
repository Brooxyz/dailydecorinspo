import type { MetadataRoute } from "next";
import roomsData from "@/data/rooms.json";
import { liveFindTypes } from "@/lib/finds";
import { GUIDES } from "@/lib/guides";
import { ROUNDUPS } from "@/lib/roundups";

export const dynamic = "force-static";
const BASE = "https://dailydecorinspo.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const rooms = roomsData.rooms.map((r) => ({
    url: `${BASE}/room/${r.slug}/`,
    lastModified: new Date(r.createdAt),
    changeFrequency: "monthly" as const,
    priority: 0.8,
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
  return [{ url: `${BASE}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 }, ...rooms, ...finds, ...guides, ...picks];
}
