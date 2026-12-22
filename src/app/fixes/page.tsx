import type { Metadata } from "next";
import { FIX_LISTS, FIX_PAGES, fixItems, fixShareImage, FIXES_PUBLISHED } from "@/lib/fixes";
import { SITE_URL } from "@/lib/site";
import { articleJsonLd, SITE_NAME } from "@/lib/article";
import { ProductImg } from "@/components/RoomImg";
import { EmailSignup } from "@/components/EmailSignup";
import { FixesFilter, type FixCardSlot } from "@/components/FixesFilter";
import { ROOM_GROUPS } from "@/lib/groups";
import { ShareRoom } from "@/components/ShareRoom";

const TITLE = "Renter & Small-Space Fixes";
const DESCRIPTION =
  "Small home problems, simple fixes: no-drill upgrades for renters, small bathroom, closet, kitchen and entryway storage, dorm room fixes, cozy winter lighting and draft stoppers. Every item is a real Amazon find we checked.";

export const metadata: Metadata = {
  title: `${TITLE}: No-Drill, Small Bathroom, Closet, Dorm & Kitchen Fixes — ${SITE_NAME}`,
  description: DESCRIPTION,
  alternates: { canonical: "/fixes/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: "/fixes/",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: fixShareImage(), width: 1200, height: 630, alt: "Renter and small-space fixes from Amazon" }],
  },
  twitter: { card: "summary_large_image", images: [fixShareImage()] },
};

export default function FixesHub() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/fixes/`,
    hasPart: FIX_LISTS.map((l) => ({ "@type": "ItemList", name: l.title, url: `${SITE_URL}/fixes/${l.slug}/`, numberOfItems: l.items.length })),
  };
  const article = articleJsonLd({ path: "/fixes/", title: TITLE, description: DESCRIPTION, image: fixShareImage(), published: FIXES_PUBLISHED });
  const cards: FixCardSlot[] = FIX_LISTS.map((l) => {
          const items = fixItems(l);
          return {
            key: l.slug,
            groups: l.groups ?? [],
            node: (
            <a
              href={`/fixes/${l.slug}/`}
              className="group flex flex-col rounded-2xl border border-line bg-surface p-4 hover:border-muted transition-colors"
            >
              <div className="grid grid-cols-3 gap-2">
                {items.slice(0, 3).map((p) => (
                  <div key={p.image} className="aspect-square rounded-xl bg-well flex items-center justify-center overflow-hidden">
                    <ProductImg src={p.image} sizes="120px" alt="" loading="lazy" className="w-[84%] h-[84%] object-contain mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300" />
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs font-semibold text-sage">{l.kicker}</p>
              <h2 className="font-display text-xl text-ink leading-snug mt-1">{l.title}</h2>
              <ul className="mt-3 space-y-1.5 text-sm text-ink-2">
                {items.map((p) => (
                  <li key={p.image} className="flex gap-2">
                    <span aria-hidden="true" className="text-accent">•</span>
                    <span>{p.problem}</span>
                  </li>
                ))}
              </ul>
              <span className="mt-auto pt-4 text-sm font-semibold text-accent group-hover:text-accent-hover">See the {items.length} fixes →</span>
            </a>
            ),
          };
        });
  const pills = ROOM_GROUPS.filter((g) => cards.some((c) => c.groups.includes(g.id))).map((g) => ({ id: g.id, label: g.label }));
  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
      <p className="text-sm font-semibold text-sage">Small problems, simple fixes</p>
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink mt-1">{TITLE}</h1>
      <p className="text-ink-2 mt-3 max-w-2xl md:max-w-[34rem] leading-relaxed">
        No drill, no remodel, no deposit at risk. Pick the problem you have; each list has five fixes, what each one
        solves and what to measure first. Every item is a real Amazon find we checked, in stock and in the exact
        version shown.
      </p>
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.{" "}
        <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {FIX_PAGES.map((p) => (
          <li key={p.slug}>
            <a href={`/fixes/${p.slug}/`} className="block h-full rounded-2xl border border-line bg-surface p-5 hover:border-muted transition-colors">
              <span className="block font-display text-xl text-ink leading-snug">{p.title}</span>
              <span className="block text-sm text-ink-2 mt-1.5 leading-relaxed">{p.summary}</span>
            </a>
          </li>
        ))}
      </ul>

      <FixesFilter pills={pills} cards={cards} />

      <div className="mt-10 grid gap-6 lg:grid-cols-2 items-start">
        <div className="rounded-2xl bg-surface-2 p-5">
          <h2 className="font-display text-xl text-ink">Measure first</h2>
          <p className="text-sm text-ink-2 mt-2 leading-relaxed">
            Most returns on fixes like these come from size, not quality. Each card has a fit check; our size guides cover{" "}
            <a href="/guides/curtain-size/" className="underline underline-offset-2 hover:text-ink">curtain width and height</a>,{" "}
            <a href="/guides/rug-size/" className="underline underline-offset-2 hover:text-ink">rug size</a> and{" "}
            <a href="/guides/hang-art/" className="underline underline-offset-2 hover:text-ink">how high to hang art</a>.
          </p>
          <ShareRoom pageUrl={`${SITE_URL}/fixes/`} imageUrl={`${SITE_URL}${fixShareImage()}`} title={`${TITLE} (#ad)`} shortUrl={`${SITE_URL}/fixes/`} copyLabel="Copy link" />
        </div>
        <EmailSignup compact />
      </div>

      <p className="mt-10 text-xs text-ink-2">
        <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases. Tap any item for today&apos;s price and delivery date.
      </p>
    </section>
  );
}
