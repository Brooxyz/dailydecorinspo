// Audible / Kindle Unlimited trial links for rooms made for reading or winding down.
// Both are Amazon Associates bounty programs (flat fee per eligible trial), linked with the site tag.
const AUDIBLE = "https://www.amazon.com/dp/B00NB86OYE?tag=dailydecorins-20";
const KINDLE_UNLIMITED = "https://www.amazon.com/kindle-dbs/hz/signup?tag=dailydecorins-20";

export const READING_CATEGORIES = ["reading-nook", "bedroom", "dorm-room", "kids-room"];

const INTRO: Record<string, string> = {
  "reading-nook": "A reading nook is only as good as what you read in it.",
  bedroom: "For the wind-down part of the evening, after the lamp goes on.",
  "dorm-room": "Books and audiobooks without filling a tiny dorm shelf.",
  "kids-room": "Story time for the nook, read aloud or played as an audiobook.",
};

export function ReadingPerks({ category }: { category: string }) {
  const items = [
    {
      name: "Audible free trial",
      text:
        category === "kids-room"
          ? "Audiobooks for kids and grown-ups, to play in the reading corner or at bedtime."
          : "Audiobooks and podcasts to listen to from this corner, eyes closed if you like.",
      href: AUDIBLE,
      cta: "Try Audible free",
    },
    {
      name: "Kindle Unlimited",
      text: "Read from a large library of Kindle books on a Kindle, phone or tablet.",
      href: KINDLE_UNLIMITED,
      cta: "See Kindle Unlimited",
    },
  ];
  return (
    <section className="mt-10 rounded-2xl bg-surface-2 p-5 sm:p-6" aria-labelledby="reading-perks">
      <h2 id="reading-perks" className="font-display text-2xl text-ink">Something to read here</h2>
      <p className="text-sm text-ink-2 mt-1">{INTRO[category] ?? INTRO["reading-nook"]}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((it) => (
          <a
            key={it.name}
            href={it.href}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            className="rounded-xl border border-line bg-surface p-4 hover:border-muted transition-colors"
          >
            <span className="block font-semibold text-ink">{it.name}</span>
            <span className="block text-sm text-ink-2 mt-1 leading-relaxed">{it.text}</span>
            <span className="inline-block mt-3 text-sm font-semibold text-accent underline underline-offset-4">{it.cta}</span>
          </a>
        ))}
      </div>
      <p className="text-xs text-muted mt-3 leading-relaxed">
        Free trials are for eligible new members and renew as a paid plan unless you cancel; Amazon shows the current
        length and price before you sign up. #ad: we may earn a fee if you start a trial.
      </p>
    </section>
  );
}
