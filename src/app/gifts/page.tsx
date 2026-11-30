import { GIFT_GUIDES } from "@/lib/gifts";

export const metadata = {
  title: "Christmas Gift Guides (Amazon Best-Sellers) — Daily Decor Inspo",
  description: "Cozy Christmas gift ideas: gifts for her, the home cook, coffee lovers, book lovers, the holiday host, housewarming gifts and stocking stuffers.",
  alternates: { canonical: "/gifts/" },
};

export default function GiftsIndex() {
  return (
    <section className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Christmas gift guides</h1>
      <p className="text-ink-2 mt-3 max-w-2xl leading-relaxed">
        Gifts people actually keep: Amazon best-sellers and favorite pieces from the rooms we styled, each checked in stock,
        in the exact version shown.
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-8">
        {GIFT_GUIDES.map((g) => (
          <a key={g.slug} href={`/gifts/${g.slug}/`} className="group rounded-2xl border border-line bg-surface p-4 hover:border-muted transition-colors">
            <div className="grid grid-cols-3 gap-2">
              {g.items.slice(0, 3).map((p) => (
                <div key={p.asin} className="aspect-square rounded-xl bg-well overflow-hidden">
                  <img src={p.image} alt="" loading="lazy" className="w-full h-full object-contain p-2 mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300" />
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs font-semibold text-sage">{g.kicker}</p>
            <p className="font-display text-xl text-ink leading-snug mt-1">{g.title}</p>
            <p className="text-sm text-ink-2 mt-2 leading-relaxed">{g.items.length} picks</p>
          </a>
        ))}
      </div>
      <p className="mt-10 text-xs text-ink-2">
        <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases.
      </p>
    </section>
  );
}
