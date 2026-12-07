import { GIFT_GUIDES, giftItems } from "@/lib/gifts";
import { GiftTile, GiftQuizCard } from "@/components/GiftFinder";
import { BudgetGifts } from "@/components/GiftsBrowser";
import { priceTier } from "@/lib/price";

export const metadata = {
  title: "Gift Guides: Thoughtful Amazon Gift Ideas for Everyone — Daily Decor Inspo",
  description:
    "Find a gift fast: ideas for cooks and coffee lovers, book lovers, self-care fans, students, kids and new parents, new homeowners, plus stocking stuffers and budget finds.",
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
    .filter((p) => priceTier(p.priceRange) === "Budget find" && !seen.has(p.image) && (seen.add(p.image), true));
  const person = GIFT_GUIDES.filter((g) => g.group === "person");
  const occasion = GIFT_GUIDES.filter((g) => g.group === "type");
  const grid = "mt-5 grid gap-4 grid-cols-2 lg:grid-cols-3";

  return (
    <section className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Gift guides</h1>
      <p className="text-ink-2 mt-3 max-w-2xl leading-relaxed">
        Find a gift in a minute: pick who it&apos;s for, or jump to small gifts and budget finds. Every pick is checked in
        stock on Amazon, in the exact version shown.
      </p>
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <p className="mt-2 text-sm text-ink-2" data-cta="prime_trial">
        Shipping gifts this month?{" "}
        <a
          href="https://www.amazon.com/prime?tag=dailydecorguide-20"
          target="_blank"
          rel="sponsored nofollow noopener"
          className="font-medium text-ink underline underline-offset-2 hover:text-accent"
        >
          Start a free Amazon Prime trial
        </a>{" "}
        for fast, free delivery on eligible items. <span className="text-xs text-muted">(#ad)</span>
      </p>

      <GiftQuizCard className="mt-6 sm:max-w-md" />

      <nav aria-label="Jump to a section" className="mt-5 flex flex-wrap gap-2 text-sm">
        {JUMPS.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="px-4 py-2 rounded-full border border-line bg-surface text-ink-2 font-medium hover:text-ink hover:border-muted transition-colors"
          >
            {label}
          </a>
        ))}
      </nav>

      <h2 id="for-who" className="scroll-mt-20 font-display text-2xl text-ink mt-10">Who are you shopping for?</h2>
      <div className={grid}>{person.map((g) => <GiftTile key={g.slug} g={g} />)}</div>

      <h2 id="occasion" className="scroll-mt-20 font-display text-2xl text-ink mt-12">Small gifts & occasions</h2>
      <div className={grid}>{occasion.map((g) => <GiftTile key={g.slug} g={g} />)}</div>

      <h2 id="budget" className="scroll-mt-20 font-display text-2xl text-ink mt-12">Budget finds</h2>
      <p className="text-sm text-ink-2 mt-1">The lower-priced picks from every guide, in one place.</p>
      <BudgetGifts items={budget} />

      <p className="mt-10 text-xs text-ink-2">
        <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases.
      </p>
    </section>
  );
}
