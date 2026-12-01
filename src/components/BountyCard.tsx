// Amazon Associates bounty programs (flat fee per eligible sign-up), shown only where they fit the room.
// Links checked: baby-reg/homepage (200), joinstudent (redirects to Prime Student, tag kept), tryprimefree.
const BOUNTIES: Record<string, { title: string; text: string; href: string; cta: string; cta_type: string }> = {
  nursery: {
    title: "Getting ready for a baby?",
    text: "Add the pieces from this nursery to a free Amazon Baby Registry, so family and friends can gift exactly what fits the room.",
    href: "https://www.amazon.com/baby-reg/homepage?tag=dailydecorins-20",
    cta: "Start a free Baby Registry",
    cta_type: "bounty_baby_registry",
  },
  "dorm-room": {
    title: "Students: free fast shipping for move-in",
    text: "Prime Student starts with a free trial for college students, with fast shipping on dorm essentials like these.",
    href: "https://www.amazon.com/joinstudent?tag=dailydecorins-20",
    cta: "See the Prime Student trial",
    cta_type: "bounty_prime_student",
  },
};

export const BOUNTY_CATEGORIES = Object.keys(BOUNTIES);

export function BountyCard({ category }: { category: string }) {
  const b = BOUNTIES[category];
  if (!b) return null;
  return (
    <aside className="mt-10 rounded-2xl border border-line bg-surface p-5 sm:p-6" data-cta={b.cta_type}>
      <p className="text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases and sign-ups.
      </p>
      <h2 className="mt-2 font-display text-2xl text-ink">{b.title}</h2>
      <p className="mt-1 text-sm text-ink-2 leading-relaxed">{b.text}</p>
      <a
        href={b.href}
        target="_blank"
        rel="noopener noreferrer nofollow sponsored"
        className="mt-4 inline-block py-2.5 px-5 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
      >
        {b.cta}
      </a>
    </aside>
  );
}

/** December gift pages: Prime free trial for fast holiday delivery (guide tag, separate from room clicks). */
export function PrimeTrialCallout() {
  return (
    <aside className="mt-8 rounded-2xl bg-surface-2 p-5" data-cta="bounty_prime_trial">
      <p className="text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases and sign-ups.
      </p>
      <p className="mt-2 font-display text-xl text-ink">Need fast holiday shipping?</p>
      <p className="mt-1 text-sm text-ink-2">Try Amazon Prime free for 30 days and check delivery dates on each gift before you order.</p>
      <a
        href="https://www.amazon.com/tryprimefree?tag=dailydecorguide-20"
        target="_blank"
        rel="noopener noreferrer nofollow sponsored"
        className="mt-3 inline-block py-2.5 px-5 rounded-full border border-accent text-ink font-semibold text-sm hover:bg-surface hover:border-accent-hover transition-colors"
      >
        Try Prime free for 30 days
      </a>
    </aside>
  );
}
