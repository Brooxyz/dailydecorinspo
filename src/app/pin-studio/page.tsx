import type { Metadata } from "next";
import roomsData from "@/data/rooms.json";
import palettes from "@/data/palettes.json";
import notes from "@/data/room-notes.json";
import type { Product } from "@/components/ProductCard";
import { lookTier } from "@/lib/price";
import { categoryLabel } from "@/lib/categories";
import { SITE_URL, roomCode } from "@/lib/site";
import { PinStudio, type StudioRoom } from "@/components/PinStudio";

// Internal tool, kept out of search and the sitemap
export const metadata: Metadata = {
  title: "Pin Studio — Daily Decor Inspo",
  robots: { index: false, follow: false },
};

type Pal = { colors?: { hex: string; share: number }[] };

export default function PinStudioPage() {
  const rooms: StudioRoom[] = roomsData.rooms.map((r) => ({
    slug: r.slug,
    title: r.title,
    image: r.roomImage,
    code: roomCode(r.slug),
    pieces: r.products.length,
    names: (r.products as Product[]).map((p) => p.name),
    colors: [...((palettes as Record<string, Pal>)[r.slug]?.colors ?? [])].sort((a, b) => b.share - a.share).map((c) => c.hex),
    category: categoryLabel(r.category),
    tier: lookTier(r.products as Product[]),
    why: (notes as unknown as Record<string, { why: string } | undefined>)[r.slug]?.why ?? r.subtitle,
  }));
  return (
    <section className="max-w-[1500px] mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-medium text-ink">Pin studio</h1>
      <p className="text-ink-2 mt-2 text-sm">
        Four fresh 1000x1500 pin designs per room, drawn in your browser. Download the PNG, then copy the title,
        description (with #ad) and the tracked short link for Pinterest.
      </p>
      <div className="mt-6">
        <PinStudio rooms={rooms} siteUrl={SITE_URL} />
      </div>
    </section>
  );
}
