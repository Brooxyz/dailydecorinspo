import roomsData from "@/data/rooms.json";

import { RoomImg } from "@/components/RoomImg";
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
      <h2 id="related-rooms" className="font-display text-3xl font-medium text-ink tracking-tight mb-6">
        More rooms you might love
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {picks.map((r) => (
          <a
            key={r.slug}
            href={`/room/${r.slug}/`}
            className="group flex sm:block gap-4 rounded-2xl border border-line bg-surface overflow-hidden hover:border-muted transition-colors"
          >
            <div className="relative w-28 sm:w-full shrink-0 aspect-[2/3] sm:aspect-[4/5] overflow-hidden">
              <RoomImg src={r.roomImage} sizes="(min-width: 640px) 300px, 112px" width={1000} height={1500} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />
              <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-[#14232b]">
                Room #{roomCode(r.slug)}
              </span>
            </div>
            <div className="py-3 pr-4 sm:p-4">
              <p className="font-display text-lg text-ink leading-snug">{r.title}</p>
              <p className="text-xs text-muted mt-1">
                {categoryLabel(r.category)} · {lookTier(r.products as Product[])}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
