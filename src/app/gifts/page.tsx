import { GIFT_GUIDES, type GiftGuide } from "@/lib/gifts";

export const metadata = {
  title: "Christmas Gift Guides — Daily Decor Inspo",
  description:
    "Cozy Christmas gift ideas for everyone on your list: her, the home cook, coffee and book lovers, new parents, kids, college students, plus stocking stuffers and housewarming gifts.",
  alternates: { canonical: "/gifts/" },
};

function GuideCard({ g }: { g: GiftGuide }) {
  return (
    <a href={`/gifts/${g.slug}/`} className="group rounded-2xl border border-line bg-surface p-4 hover:border-muted transition-colors">
      <div className="grid grid-cols-3 gap-2">
        {g.items.slice(0, 3).map((p) => (
          <div key={p.asin ?? p.name} className="aspect-square rounded-xl bg-well overflow-hidden">
            <img src={p.image} alt="" loading="lazy" className="w-full h-full object-contain p-2 mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300" />
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold text-sage">{g.kicker}</p>
      <p className="font-display text-xl text-ink leading-snug mt-1">{g.title}</p>
      <p className="text-sm text-ink-2 mt-2">{g.items.length} picks</p>
    </a>
  );
}

export default function GiftsIndex() {
  const person = GIFT_GUIDES.filter((g) => g.group === "person");
  const type = GIFT_GUIDES.filter((g) => g.group === "type");
  return (
    <section className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Christmas gift guides</h1>
      <p className="text-ink-2 mt-3 max-w-2xl leading-relaxed">
        Gifts people actually keep: Amazon best-sellers and favorite pieces from the rooms we styled, each checked in stock,
        in the exact version shown.
      </p>

      {/* Quick jump, so phones do not scroll past 15 cards to find the right one */}
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Gift guides">
        {GIFT_GUIDES.map((g) => (
          <a key={g.slug} href={`/gifts/${g.slug}/`} className="px-3 py-1.5 rounded-full bg-surface border border-line text-ink-2 text-xs font-semibold hover:border-muted hover:text-ink">
            {g.title.replace(/^(Cozy )?Christmas /, "")}
          </a>
        ))}
      </nav>

      <h2 className="font-display text-2xl text-ink mt-10">Gifts by person</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-4">
        {person.map((g) => (
          <GuideCard key={g.slug} g={g} />
        ))}
      </div>

      <h2 className="font-display text-2xl text-ink mt-12">Stocking stuffers, housewarming and decor</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-4">
        {type.map((g) => (
          <GuideCard key={g.slug} g={g} />
        ))}
      </div>

      <p className="mt-10 text-xs text-ink-2">
        <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases.
      </p>
    </section>
  );
}
