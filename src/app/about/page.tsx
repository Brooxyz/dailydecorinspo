import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Daily Decor Inspo",
  description:
    "Daily Decor Inspo shows AI-styled room ideas where each linked piece goes to its exact listing, almost always on Amazon, checked by hand.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <a href="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors">
        ← Back to rooms
      </a>
      <div className="mt-8 bg-surface rounded-2xl p-8 sm:p-12 border border-line space-y-8">
        <div className="border-b border-line pb-6">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">About Daily Decor Inspo</h1>
          <p className="mt-3 text-ink-2 leading-relaxed">
            <strong className="text-ink">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">What this site is</h2>
          <p className="text-ink-2 leading-relaxed">
            Daily Decor Inspo is a collection of styled room ideas. Each piece listed with a room links to
            its exact listing (on Amazon, except two marble sinks from an Etsy maker), so you can copy a look one item at a time or the whole room at once.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">How pieces are chosen</h2>
          <p className="text-ink-2 leading-relaxed">
            We pick well-reviewed items and check the exact color and size by hand before a room goes live. Each
            piece is shown on a plain white background so it is easy to compare; the Amazon listing has the
            seller&apos;s own photos and today&apos;s price and availability.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">What AI is used for</h2>
          <p className="text-ink-2 leading-relaxed">
            The room photos are AI-styled scenes meant to show how the pieces look together, and the white-background
            product images are our own AI renders of each piece. The products themselves are real listings.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">How the site earns</h2>
          <p className="text-ink-2 leading-relaxed">
            We are an Amazon Associate: if you buy after tapping a link, Amazon pays us a small commission at no extra
            cost to you. Every page carries the #ad line, and nobody pays to be placed in a room. Details are on the{" "}
            <a href="/disclosure/" className="underline underline-offset-2 hover:text-ink">affiliate disclosure</a> page.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">Contact</h2>
          <p className="text-ink-2 leading-relaxed">
            Found a wrong link or a piece that is out of stock? Write to{" "}
            <a href="mailto:dailydecorinspo@gmail.com" className="underline underline-offset-2 hover:text-ink">
              dailydecorinspo@gmail.com
            </a>
            , or find us on the <a href="/links/" className="underline underline-offset-2 hover:text-ink">links page</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
