import roomsData from "@/data/rooms.json";

import { ProductImg, RoomImg } from "@/components/RoomImg";
import palettes from "@/data/palettes.json";
import { categoryLabel } from "@/lib/categories";
import { lookTier } from "@/lib/price";
import { roomCode } from "@/lib/site";
import { groupOf, isSeasonal } from "@/lib/groups";
import type { Product } from "@/components/ProductCard";

type Room = (typeof roomsData.rooms)[number];

const moodsOf = (slug: string) => (palettes as Record<string, { moods?: string[] }>)[slug]?.moods ?? [];

/** Three other rooms with the closest match (room type, group, palette, season), newest first on a tie. Server-rendered, so it adds no JavaScript. */
export function RelatedRooms({ room }: { room: Room }) {
  const moods = moodsOf(room.slug);
  const group = groupOf(room.category);
  const seasonal = isSeasonal(room);
  const picks = roomsData.rooms
    .filter((r) => r.slug !== room.slug)
    .map((r) => ({
      r,
      // same room type +3, same group (e.g. Kitchen & Dining) +2, each shared palette mood +2;
      // a seasonal room drops 2 when the room you are on is not seasonal
      score:
        (r.category === room.category ? 3 : 0) +
        (groupOf(r.category) === group ? 2 : 0) +
        moodsOf(r.slug).filter((m) => moods.includes(m)).length * 2 -
        (isSeasonal(r) && !seasonal ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score || Date.parse(b.r.createdAt) - Date.parse(a.r.createdAt))
    .slice(0, 3)
    .map((x) => x.r);

  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 pb-16" aria-labelledby="related-rooms">
      <h2 id="related-rooms" className="font-display text-3xl sm:text-4xl text-ink mb-6">
        More rooms you might love
      </h2>
      <div className="scroll-row -mx-4 px-4 scroll-px-4 gap-3 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:gap-6">
        {picks.map((r) => (
          <a key={r.slug} href={`/room/${r.slug}/`} className="group block w-[62%] sm:w-auto">
            <div className="overflow-hidden aspect-[3/4] bg-surface-2">
              <RoomImg src={r.roomImage} sizes="(min-width: 640px) 33vw, 62vw" width={1000} height={1500} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.025] transition-transform duration-500" />
            </div>
            <div className="grid grid-cols-3 bg-well">
              {r.products.slice(0, 3).map((p) => (
                <span key={p.number} className="block aspect-square p-3 sm:p-5">
                  <ProductImg src={p.image} sizes="130px" alt="" width={400} height={400} loading="lazy" className="w-full h-full object-contain mix-blend-multiply" />
                </span>
              ))}
            </div>
            <p className="mt-3 font-display text-lg sm:text-xl text-ink leading-snug group-hover:underline underline-offset-4 decoration-1">{r.title}</p>
            <p className="text-sm text-muted mt-1">
              Room #{roomCode(r.slug)}, {categoryLabel(r.category)}, {lookTier(r.products as Product[])}
            </p>
          </a>
        ))}
      </div>
    </section>
  );
}
