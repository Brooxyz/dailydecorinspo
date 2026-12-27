import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { TOOL_TAG } from "@/lib/affiliate";
import { ROUNDUPS, roundupItems } from "@/lib/roundups";
import { SITE_URL, metaDescription, seoTitle } from "@/lib/site";
import { Related } from "@/components/Related";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export function generateStaticParams() {
  return ROUNDUPS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = ROUNDUPS.find((x) => x.slug === slug);
  if (!r) return {};
  const items = roundupItems(r);
  return {
    title: seoTitle(`${items.length} ${r.title} (Amazon)`),
    description: metaDescription(`${items.length} Amazon picks: ${r.intro}`),
    alternates: { canonical: `/picks/${r.slug}/` },
    openGraph: { images: [{ url: `/images/pins/picks/${r.slug}.jpg` }] },
  };
}

export default async function PicksPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = ROUNDUPS.find((x) => x.slug === slug);
  if (!r) notFound();
  const items = roundupItems(r);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: r.title,
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: `${SITE_URL}/room/${p.roomSlug}/`,
      image: `${SITE_URL}${p.image}`,
    })),
  };
  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs trail={[["Budget finds", "/budget-finds/"], [r.title, `/picks/${r.slug}/`]]} />
      <a href="/" className="text-sm text-muted hover:text-ink">All rooms</a>
      <h1 className="font-display text-3xl max-sm:text-[1.75rem] max-sm:leading-tight sm:text-4xl font-medium text-ink mt-4">
        {items.length} {r.title}
      </h1>
      <p className="text-ink-2 mt-3 max-w-2xl md:max-w-[34rem] leading-relaxed">
        {r.intro} Each card shows the room it was styled in.
      </p>
      {/* Disclosure above the first affiliate link (site audit 2026-12-08) */}
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <h2 className="sr-only">All {items.length} picks</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10 mt-8">
        {items.map((p, i) => (
          <div key={p.roomSlug + p.number} className="flex flex-col gap-2">
            <ProductCard product={{ ...p, number: i + 1 }} gripTag={TOOL_TAG} hideNumber stack />
            <a href={`/room/${p.roomSlug}/`} className="text-xs leading-4 min-h-8 line-clamp-2 text-ink-2 hover:text-ink underline underline-offset-2">
              See it styled in: {p.roomTitle}
            </a>
          </div>
        ))}
      </div>
      <Related path={`/picks/${r.slug}/`} />
      <div className="mt-10 panel p-5">
        <p className="text-xs text-ink-2 leading-relaxed">
          <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases. Every item was a budget find when we
          checked; tap any item for today&apos;s price on Amazon.
        </p>
      </div>
      <nav className="mt-8 flex flex-wrap gap-2" aria-label="More budget picks">
        {ROUNDUPS.filter((x) => x.slug !== r.slug).map((x) => (
          <a key={x.slug} href={`/picks/${x.slug}/`} className="px-3 py-1 rounded-btn bg-surface border border-line text-ink-2 text-xs font-semibold hover:border-muted">
            {x.title}
          </a>
        ))}
      </nav>
    </section>
  );
}
