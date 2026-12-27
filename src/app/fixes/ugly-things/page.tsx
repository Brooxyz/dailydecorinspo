import type { Metadata } from "next";
import { roomsData } from "@/lib/catalog";
import { UGLY_THINGS, UGLY_FAQ } from "@/lib/uglyThings";
import { fixShareImage } from "@/lib/fixes";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { SITE_URL } from "@/lib/site";
import { RoomImg } from "@/components/RoomImg";
import { PieceLink } from "@/components/PieceLink";
import { GuideFaq } from "@/components/GuideParts";
import { ShareRoom } from "@/components/ShareRoom";
import { EmailSignup } from "@/components/EmailSignup";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const article = {
  path: "/fixes/ugly-things/",
  title: "Start From the Ugly Thing: Decorating Around What You Can't Change",
  description:
    "Beige carpet, orange oak cabinets, boob lights, vertical blinds, gray vinyl floors. Find the thing you're stuck with and see what works around it, without a remodel.",
  image: fixShareImage("ugly-things"),
  published: "2026-12-23",
};
const meta = articleMeta(article);
export const metadata: Metadata = {
  title: "Decorate Around Ugly Carpet, Cabinets & Rental Lights",
  description: article.description.slice(0, 155).replace(/\s+\S*$/, "") + "…",
  ...meta,
  openGraph: { ...meta.openGraph, images: [{ url: article.image, width: 1200, height: 630, alt: "Start From the Ugly Thing" }] },
  twitter: { card: "summary_large_image", images: [article.image] },
};

const ROOMS = new Map(roomsData.rooms.map((r) => [r.slug, r]));

export default function UglyThingsPage() {
  const pageUrl = `${SITE_URL}${article.path}`;
  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-10">
      <Breadcrumbs trail={[["Renter & small-space fixes", "/fixes/"], ["Start from the ugly thing", "/fixes/ugly-things/"]]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(article)) }} />
      <a href="/fixes/" className="text-sm text-muted hover:text-ink">All renter &amp; small-space fixes</a>
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight mt-4">Start from the ugly thing</h1>
      <p className="text-ink-2 mt-3 max-w-[36rem] text-lg leading-relaxed">
        Most decorating advice starts with a blank room. You have beige carpet. Pick what you&apos;re stuck with.
      </p>

      <nav aria-label="Pick the ugly thing" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {UGLY_THINGS.map((u) => (
            <li key={u.id}>
              <a href={`#${u.id}`} className="inline-flex items-center min-h-11 px-4 rounded-btn border border-line bg-surface text-sm font-semibold text-ink">
                {u.chip}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-5 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases. Room photos are
        AI-styled; the products in them are real. <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">How this works</a>
      </p>

      <div className="mt-6 divide-y divide-line">
        {UGLY_THINGS.map((u) => (
          <article key={u.id} id={u.id} className="scroll-mt-20 py-10 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-12">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-ink leading-tight">{u.name}</h2>
              <p className="mt-2 text-lg text-ink leading-snug max-w-[34rem]">{u.line}</p>
              <ul className="mt-4 space-y-2.5 text-ink-2 leading-relaxed list-disc pl-5 max-w-[36rem]">
                {u.steps.map((s) => <li key={s}>{s}</li>)}
              </ul>
              <p className="mt-4 text-ink-2 leading-relaxed max-w-[36rem]">
                <strong className="text-ink">Makes it worse:</strong> {u.skip}
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2 max-w-[40rem]">
                {u.pieces.map((a) => <PieceLink key={a} asin={a} />)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 content-start">
              {u.rooms.map((r) => {
                const room = ROOMS.get(r.slug);
                if (!room) throw new Error(`ugly-things: unknown room ${r.slug}`);
                return (
                  <a key={r.slug} href={`/room/${r.slug}/`} className="group block">
                    <RoomImg src={room.roomImage} sizes="(min-width: 768px) 170px, 45vw" alt={`${room.title}: ${r.note}`} width={1000} height={1500} loading="lazy" className="w-full aspect-[2/3] object-cover rounded-xl border border-line group-hover:opacity-90 transition-opacity" />
                    <span className="block text-sm font-semibold text-ink mt-2 leading-snug">{room.title}</span>
                    <span className="block text-xs text-ink-2 mt-0.5 leading-snug">{r.has ? "Has it: " : "Shows the fix: "}{r.note}</span>
                  </a>
                );
              })}
            </div>
          </article>
        ))}
      </div>

      <div className="max-w-2xl"><GuideFaq items={UGLY_FAQ} /></div>
      <p className="mt-10 text-ink-2 leading-relaxed max-w-2xl">
        Renting? <a href="/fixes/move-out/" className="underline underline-offset-2 text-ink">The move-out page</a> shows how each stick-on fix comes off again.
      </p>
      <ShareRoom pageUrl={pageUrl} imageUrl={`${SITE_URL}${article.image}`} title="Start From the Ugly Thing (#ad)" shortUrl={pageUrl} copyLabel="Copy link" />
      <div className="mt-8 max-w-xl"><EmailSignup compact /></div>
    </section>
  );
}
