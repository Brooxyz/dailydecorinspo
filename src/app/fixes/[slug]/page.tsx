import { notFound } from "next/navigation";
import { FIX_LISTS, fixItems, fixShareImage, FIXES_PUBLISHED, type FixList } from "@/lib/fixes";
import { GuideFaq } from "@/components/GuideParts";
import { FixCard } from "@/components/FixCard";
import { RoomCart } from "@/components/RoomCart";
import { ShareRoom } from "@/components/ShareRoom";
import { EmailSignup } from "@/components/EmailSignup";
import { SITE_URL, seoTitle, metaDescription } from "@/lib/site";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { fillTitle } from "@/lib/seoTitle";
import { Related } from "@/components/Related";
import { Breadcrumbs } from "@/components/Breadcrumbs";

// h1 / <title> / JSON-LD use the AI-search title when a list has one (seoTitle); cards, pins and emails keep `title`
const pageTitle = (l: FixList) => (l.seoTitle ? fillTitle(l.seoTitle, { count: l.items.length }) : l.title);

const fixArticle = (l: FixList) => ({
  path: `/fixes/${l.slug}/`,
  title: pageTitle(l),
  description: l.intro,
  image: fixShareImage(l.slug),
  published: l.published || FIXES_PUBLISHED,
  modified: l.modified,
});

export function generateStaticParams() {
  return FIX_LISTS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = FIX_LISTS.find((x) => x.slug === slug);
  if (!l) return {};
  const meta = articleMeta(fixArticle(l));
  return {
    title: l.seoTitle ? seoTitle(pageTitle(l)) : seoTitle(l.title, " — ", "(Amazon Finds)"),
    description: metaDescription(l.intro),
    ...meta,
    openGraph: { ...meta.openGraph, images: [{ url: fixShareImage(l.slug), width: 1200, height: 630, alt: l.title }] },
    twitter: { card: "summary_large_image", images: [fixShareImage(l.slug)] },
  };
}

export default async function FixListPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = FIX_LISTS.find((x) => x.slug === slug);
  if (!l) notFound();
  const items = fixItems(l);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: pageTitle(l),
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      description: p.problem,
      url: p.amazonUrl,
      image: `${SITE_URL}${p.image}`,
    })),
  };
  const pageUrl = `${SITE_URL}/fixes/${l.slug}/`;
  // Next-step links: the list's own `more` line (fixes.json), then the one from related.ts. Under the advice when there is
  // some, else right under the picks (until 2026-12-28 a list without advice lost its `more` link).
  const more = (
    <div className={`max-w-2xl space-y-2 text-ink-2 leading-relaxed ${l.advice ? "mt-4" : "mt-10"}`}>
      {l.more && (
        <p>
          {l.more.lead}{" "}
          <a href={l.more.href} className="underline underline-offset-2 text-ink">{l.more.label}</a>.
        </p>
      )}
      <Related path={`/fixes/${l.slug}/`} className="" />
    </div>
  );
  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(fixArticle(l))) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs trail={[["Renter & small-space fixes", "/fixes/"], [l.title, `/fixes/${l.slug}/`]]} />
      <a href="/fixes/" className="text-sm text-muted hover:text-ink">All renter &amp; small-space fixes</a>
      <p className="mt-4 text-ink-2">{l.kicker}</p>
      <h1 className="font-display text-3xl max-sm:text-[1.75rem] max-sm:leading-tight sm:text-4xl font-medium text-ink mt-1">{pageTitle(l)}</h1>
      <p className="text-ink-2 mt-3 max-w-2xl md:max-w-[34rem] leading-relaxed">{l.intro}</p>
      <p className="mt-4 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.{" "}
        <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
      </p>
      <ShareRoom pageUrl={pageUrl} imageUrl={`${SITE_URL}${fixShareImage(l.slug)}`} title={`${l.title} (#ad)`} shortUrl={pageUrl} copyLabel="Copy link" />
      <div className="mt-6 max-w-xl">
        <RoomCart items={items.map((p) => ({ number: p.number, name: p.name, asin: p.asin as string, image: p.image }))} mode="fix" />
      </div>
      <h2 className="sr-only">The {items.length} fixes</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 gap-6 mt-8">
        {items.map((p) => (
          <FixCard key={p.asin} item={p} />
        ))}
      </div>
      {l.advice && (
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl text-ink mt-12">{l.advice.title}</h2>
          <ul className="mt-3 space-y-2 text-ink-2 leading-relaxed list-disc pl-5">
            {l.advice.items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {more}
        </div>
      )}
      {!l.advice && more}
      {l.faq && (
        <div className="max-w-2xl">
          <GuideFaq items={l.faq} />
        </div>
      )}
      <div className="mt-10 panel p-5">
        <p className="text-xs text-ink-2 leading-relaxed">
          <strong>#ad</strong> — As an Amazon Associate, I earn from qualifying purchases. Every pick was live on Amazon
          when we checked; tap any item for today&apos;s price and delivery date.
        </p>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2 items-start">
        <nav className="flex flex-wrap gap-2" aria-label="More fixes">
          {FIX_LISTS.filter((x) => x.slug !== l.slug).map((x) => (
            <a key={x.slug} href={`/fixes/${x.slug}/`} className="px-3 py-2 rounded-btn bg-surface border border-line text-ink-2 text-xs font-semibold hover:border-muted">
              {x.title}
            </a>
          ))}
          <a href="/guides/" className="px-3 py-2 rounded-btn bg-surface border border-line text-ink-2 text-xs font-semibold hover:border-muted">
            Size guides
          </a>
        </nav>
        <EmailSignup compact />
      </div>
    </section>
  );
}
