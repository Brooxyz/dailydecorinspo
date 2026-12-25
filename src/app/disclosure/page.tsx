import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Affiliate Disclosure — Daily Decor Inspo",
  description: "How Daily Decor Inspo earns money, how our Amazon links work, and why prices are only shown on Amazon.",
  alternates: { canonical: "/disclosure/" },
};

export default function DisclosurePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <a href="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors">
        ← Back to rooms
      </a>
      <div className="mt-8 bg-surface rounded-2xl p-8 sm:p-12 border border-line space-y-8">
        <div className="border-b border-line pb-6">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Affiliate disclosure</h1>
          <p className="mt-3 text-ink-2 leading-relaxed">
            <strong className="text-ink">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">How the links work</h2>
          <p className="text-ink-2 leading-relaxed">
            Most product links on this site go to Amazon and carry our Amazon Associates tracking ID. If you buy
            something after tapping one, Amazon pays us a small commission. You pay the same price as anyone else.
            The &quot;Add to your Amazon cart&quot; buttons work the same way: they only put the pieces in your cart, and
            nothing is bought until you check out on Amazon.
          </p>
          <p className="text-ink-2 leading-relaxed">
            A few rooms include a handmade piece from our own Etsy shop. Those are marked &quot;Handmade&quot;, and we earn
            from those sales as the seller.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">Why we don&apos;t show prices</h2>
          <p className="text-ink-2 leading-relaxed">
            Amazon prices change often, sometimes several times a day. Instead of showing a number that may already
            be out of date, each piece gets a simple label (budget find, mid-range or investment piece) and the
            current price is one tap away on Amazon. The price on Amazon at the time you buy is the one that counts.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">How we pick the pieces</h2>
          <p className="text-ink-2 leading-relaxed">
            We choose every piece for how it looks in the room and check each listing by hand: the exact color or
            size shown, live on Amazon and well reviewed when we picked it. Room photos are styled with AI so you can see
            the pieces together, and the white-background images are our own AI renders of each product. The Amazon
            listing behind each link always has the seller&apos;s current photos and details. Nobody pays us to
            include a product.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">Cookies and analytics</h2>
          <p className="text-ink-2 leading-relaxed">
            Amazon may set its own cookies when you follow one of our links, as described in Amazon&apos;s privacy
            notice. On this site we use Google Analytics, which sets cookies, and Vercel Web Analytics to count visits
            and taps on links, and your browser&apos;s local storage for things like saved rooms and the theme you picked. Details are in our{" "}
            <a href="/privacy/" className="underline underline-offset-2 hover:text-ink">privacy policy</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
