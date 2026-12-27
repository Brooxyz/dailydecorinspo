import type { Metadata } from "next";
import { MOVE_OUT, MOVE_IN_PHOTOS, KEEP_BOX, MOVE_OUT_BAG, MOVE_OUT_ORDER, MOVE_OUT_FAQ } from "@/lib/moveOut";
import { fixShareImage } from "@/lib/fixes";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { SITE_URL } from "@/lib/site";
import { PieceLink } from "@/components/PieceLink";
import { PrintButton } from "@/components/PrintButton";
import { GuideFaq } from "@/components/GuideParts";
import { ShareRoom } from "@/components/ShareRoom";
import { EmailSignup } from "@/components/EmailSignup";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const article = {
  path: "/fixes/move-out/",
  title: "The Move-Out Page: How Renter Fixes Come Off",
  description:
    "How to remove adhesive hooks, picture strips, peel-and-stick tile, window film and more from a rental, what each can leave behind, and a checklist to print.",
  image: fixShareImage("move-out"),
  published: "2026-12-23",
};
const meta = articleMeta(article);
export const metadata: Metadata = {
  title: "How to Remove Renter Fixes Without Losing Your Deposit",
  description: article.description,
  ...meta,
  openGraph: { ...meta.openGraph, images: [{ url: article.image, width: 1200, height: 630, alt: "The Move-Out Page" }] },
  twitter: { card: "summary_large_image", images: [article.image] },
};

function CheckList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="break-inside-avoid">
      <h3 className="font-semibold text-ink text-lg">{title}</h3>
      <ul className="mt-2 space-y-1.5 text-ink-2 leading-snug">
        {items.map((t) => (
          <li key={t} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-0.5 w-4 h-4 shrink-0 rounded-sm border border-line-strong" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function MoveOutPage() {
  const pageUrl = `${SITE_URL}${article.path}`;
  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-10">
      <Breadcrumbs trail={[["Renter & small-space fixes", "/fixes/"], ["The move-out page", "/fixes/move-out/"]]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(article)) }} />
      <a href="/fixes/" className="text-sm text-muted hover:text-ink">All renter &amp; small-space fixes</a>
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight mt-4">The move-out page</h1>
      <p className="text-ink-2 mt-3 max-w-[36rem] text-lg leading-relaxed">
        &ldquo;Damage-free&rdquo; is about how you take it off, not how you put it up. Here is how our renter fixes come
        down, and what each can leave behind.
      </p>
      <p className="mt-3 text-sm text-ink-2 max-w-[36rem] leading-relaxed">
        Your lease and the instructions in the package win over anything here. Test one hidden spot first.
      </p>
      <nav aria-label="On this page" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {[...MOVE_OUT.map((g) => ({ id: g.id, label: g.title })), { id: "checklist", label: "Printable checklist" }].map((x) => (
            <li key={x.id}>
              <a href={`#${x.id}`} className="inline-flex items-center min-h-11 px-4 rounded-btn border border-line bg-surface text-sm font-semibold text-ink">{x.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-5 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.{" "}
        <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
      </p>

      {MOVE_OUT.map((g) => (
        <div key={g.id} id={g.id} className="scroll-mt-20 mt-12">
          <h2 className="font-display text-2xl sm:text-3xl text-ink leading-tight">{g.title}</h2>
          <p className="mt-2 text-ink-2 leading-relaxed max-w-[38rem]">{g.lead}</p>
          <ul className="mt-5 border-t border-line divide-y divide-line">
            {g.rows.map((r) => (
              <li key={r.asin} className="py-4 grid gap-3 md:grid-cols-[16rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8 md:items-start">
                <PieceLink asin={r.asin} label={r.short} />
                <p className="text-ink-2 leading-relaxed"><strong className="block text-sm text-ink">How it comes off</strong>{r.off}</p>
                <p className="text-ink-2 leading-relaxed"><strong className="block text-sm text-ink">What it can leave</strong>{r.leaves}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div id="checklist" data-print-sheet className="scroll-mt-20 mt-14 panel p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl text-ink">Move-in and move-out checklist</h2>
          <PrintButton label="Print the checklist" />
        </div>
        <div className="mt-6 grid gap-8 sm:grid-cols-2 print:grid-cols-2">
          <CheckList title="Photograph on move-in day" items={MOVE_IN_PHOTOS} />
          <CheckList title="Pack in the move-out bag" items={MOVE_OUT_BAG} />
          <CheckList title="Keep in one labeled box" items={KEEP_BOX} />
          <CheckList title="Do it in this order" items={MOVE_OUT_ORDER} />
        </div>
        <p className="hidden print:block mt-6 text-sm">thedailydecorinspo.com/fixes/move-out</p>
      </div>

      <div className="max-w-2xl"><GuideFaq items={MOVE_OUT_FAQ} /></div>
      <p className="mt-10 text-ink-2 leading-relaxed max-w-2xl">
        Still choosing? <a href="/fixes/renter-friendly-no-drill-fixes/" className="underline underline-offset-2 text-ink">Start with the no-drill fixes</a>, or{" "}
        <a href="/fixes/ugly-things/" className="underline underline-offset-2 text-ink">start from the ugly thing</a>.
      </p>
      <ShareRoom pageUrl={pageUrl} imageUrl={`${SITE_URL}${article.image}`} title="The Move-Out Page (#ad)" shortUrl={pageUrl} copyLabel="Copy link" />
      <div className="mt-8 max-w-xl"><EmailSignup compact /></div>
    </section>
  );
}
