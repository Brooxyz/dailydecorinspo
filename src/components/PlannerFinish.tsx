import finish from "@/data/planner-finish.json";
import { ProductImg, RoomImg } from "@/components/RoomImg";
import { productUrl } from "@/lib/plannerStyle";

type Finish = { room: { slug: string; title: string; image: string }; items: { asin: string; where: string; name: string; image: string }[] };

/** after the furniture: small pieces from our rooms in the chosen colors, then one room in those colors */
export function PlannerFinish({ palette, name }: { palette: string; name: string }) {
  const f = (finish as Record<string, Finish>)[palette];
  if (!f) return null;
  return (
    <>
      <section className="print:hidden mt-14">
        <h2 className="font-display text-2xl sm:text-3xl text-ink">Now make it feel finished</h2>
        <p className="mt-2 max-w-[40rem] text-ink-2">Small pieces from our rooms that go with {name.toLowerCase()}.</p>
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {f.items.map((p) => (
            <li key={p.asin}>
              <a href={productUrl(p.asin)} target="_blank" rel="noopener noreferrer nofollow sponsored" data-cta="planner_finish" className="group block">
                <span className="grid aspect-square place-items-center overflow-hidden rounded-xl border border-line bg-white p-3"><ProductImg src={p.image} sizes="(min-width: 1024px) 170px, 45vw" alt="" className="h-full w-full object-contain" /></span>
                <span className="mt-2 block text-xs text-ink-2">{p.where}</span>
                <span className="block text-sm font-medium leading-snug text-ink">{p.name}</span>
                <span className="mt-1 block text-sm font-semibold text-ink underline underline-offset-2 group-hover:text-accent">See it on Amazon</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="print:hidden mt-14">
        <a href={`/room/${f.room.slug}/`} data-cta="planner_room" className="group grid overflow-hidden rounded-2xl border border-line bg-surface hover:border-muted sm:grid-cols-[16rem_minmax(0,1fr)] sm:items-center">
          <span className="block aspect-[4/3] overflow-hidden sm:aspect-[4/5]"><RoomImg src={f.room.image} sizes="(min-width: 640px) 256px, 100vw" alt={f.room.title} width={1000} height={1500} loading="lazy" className="h-full w-full object-cover" /></span>
          <span className="block p-5 sm:p-8">
            <span className="block font-display text-2xl text-ink">See these colors in a finished room</span>
            <span className="mt-2 block max-w-[34rem] text-ink-2">{f.room.title}. The picture is made with AI, the pieces in it are real and linked.</span>
            <span className="mt-4 inline-flex min-h-11 items-center rounded-full border border-accent px-5 text-sm font-semibold text-ink group-hover:bg-accent group-hover:text-accent-ink">Look around this room</span>
          </span>
        </a>
      </section>
    </>
  );
}
