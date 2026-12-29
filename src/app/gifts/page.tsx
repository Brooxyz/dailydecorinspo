import { GIFT_GUIDES, giftItems, giftPeople } from "@/lib/gifts";
import { GiftTile, GiftQuizCard } from "@/components/GiftFinder";
import { BudgetGifts } from "@/components/GiftsBrowser";
import { PrimeTrial } from "@/components/PrimeTrial";
import { ChristmasShipCue } from "@/components/ChristmasShipCue";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SeasonalTiles } from "@/components/SeasonalTiles";
import { giftSeasonOf } from "@/lib/season";

const BUILD_MS = Date.now();

export const metadata = {
  title: "Gift Guides: Thoughtful Amazon Gift Ideas for Everyone",
  description:
    "Find a gift fast: ideas for cooks, coffee and book lovers, students, kids, new parents and new homeowners, plus stocking stuffers and budget finds.",
  alternates: { canonical: "/gifts/" },
};

const JUMPS = [
  ["#for-who", "By person"],
  ["#occasion", "Small gifts & occasions"],
  ["#budget", "Budget finds"],
];

export default function GiftsIndex() {
  // every "Budget find" pick across the guides, each product once
  const seen = new Set<string>();
  const budget = GIFT_GUIDES.flatMap((g) => giftItems(g).map((p) => ({ ...p, guide: g.slug })))
    .filter((p) => p.tier === "budget" && !seen.has(p.image) && (seen.add(p.image), true));
  const person = giftPeople();
  const occasion = GIFT_GUIDES.filter((g) => g.group === "type");
  const grid = "mt-5 grid gap-x-3 gap-y-8 sm:gap-x-6 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-10">
      <Breadcrumbs trail={[["Gift guides", "/gifts/"]]} />
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Gift guides</h1>
      <p className="text-ink-2 mt-3 max-w-2xl md:max-w-[34rem] leading-relaxed">
        Find a gift in a minute: pick who it&apos;s for, or jump to small gifts and budget finds. Every pick links to
        the exact version shown on Amazon.
      </p>
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <PrimeTrial where="gifts" className="mt-2" />
      <ChristmasShipCue buildMs={BUILD_MS} className="mt-1" />

      <GiftQuizCard className="mt-6 sm:max-w-md" />

      <nav aria-label="Jump to a section" className="chip-row mt-5 flex flex-wrap gap-2 text-sm">
        {JUMPS.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="px-4 py-2 rounded-btn border border-line bg-surface text-ink-2 font-medium hover:text-ink hover:border-muted transition-colors"
          >
            {label}
          </a>
        ))}
      </nav>

      <h2 id="for-who" className="scroll-mt-20 font-display text-2xl text-ink mt-10">Who are you shopping for?</h2>
      <div className={grid}>{person.map((g) => <GiftTile key={g.slug} g={g} />)}</div>

      <h2 id="occasion" className="scroll-mt-20 font-display text-2xl text-ink mt-12">Small gifts & occasions</h2>
      <div className={grid}>
        <SeasonalTiles season={giftSeasonOf(BUILD_MS)} tiles={occasion.map((g) => ({ slug: g.slug, tile: <GiftTile g={g} /> }))} />
      </div>

      <h2 id="budget" className="scroll-mt-20 font-display text-2xl text-ink mt-12">Budget finds</h2>
      <p className="text-sm text-ink-2 mt-1">The lower-priced picks from every guide, in one place.</p>
      <BudgetGifts items={budget} />

      <p className="mt-10 text-xs text-ink-2">
        <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases.
      </p>
    </section>
  );
}
