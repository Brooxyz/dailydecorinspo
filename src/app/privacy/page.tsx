import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Daily Decor Inspo",
  description: "Privacy Policy and Affiliate Disclosure for Daily Decor Inspo.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      {/* Back button */}
      <div className="mb-8">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors"
        >
          ← Back to Rooms
        </a>
      </div>

      <div className="bg-surface rounded-2xl p-8 sm:p-12 border border-line space-y-8">
        <div className="border-b border-line pb-6">
          <span className="text-xs font-semibold text-ink-2">
            Legal &amp; Compliance
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink mt-2">
            Privacy Policy for Daily Decor Inspo
          </h1>
          <p className="text-sm text-muted mt-2">
            Effective Date: November 4, 2026
          </p>
        </div>

        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            1. Information We Collect
          </h2>
          <p className="text-ink-2 leading-relaxed text-sm sm:text-base">
            Daily Decor Inspo (
            <a
              href="https://thedailydecorinspo.com"
              className="text-ink underline underline-offset-4"
            >
              https://thedailydecorinspo.com
            </a>
            ) is an interior design inspiration and curated home decor catalog.
            We do not require user registration or collect personal identity
            data from visitors. We use Google Analytics 4 and Vercel Web Analytics to
            count visits and taps on product links (which page, which product and which channel
            the visit came from). Google Analytics uses cookies and does not tell us who you are;
            you can opt out with Google&apos;s browser add-on at
            tools.google.com/dlpage/gaoptout.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            2. Pinterest API Usage
          </h2>
          <p className="text-ink-2 leading-relaxed text-sm sm:text-base">
            Our internal publishing application connects to the official
            Pinterest API v5 solely to manage our own account (
            <a
              href="https://pinterest.com/dailydecorinspo_"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline underline-offset-4"
            >
              @dailydecorinspo_
            </a>
            ), create boards, and publish original home decor inspiration Pins.
            We do not access, store, or share private data of other Pinterest
            users.
          </p>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            3. Affiliate Disclosure &amp; Third-Party Links
          </h2>
          <div className="bg-surface-2 border-l-4 border-accent p-4 rounded-r-lg">
            <p className="text-ink font-medium text-sm leading-relaxed">
              This website contains curated product links to Amazon.com. As an
              Amazon Associate, we earn from qualifying purchases.
            </p>
          </div>
          <p className="text-ink-2 leading-relaxed text-sm sm:text-base">
            When you click on an external merchant link or purchase products
            through our curated links, Amazon&apos;s own Privacy Policy, terms of
            service, and cookie rules apply. We do not process payments, store
            credit card details, or manage product shipping and fulfillment.
          </p>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            4. Email Updates & Saved Items
          </h2>
          <p className="text-ink-2 leading-relaxed text-sm sm:text-base">
            If you sign up for our email (new rooms and renter fixes, at most once a week), your email address is stored by our email provider, Kit
            (kit.com), and used only to send you that email. You confirm your address before
            anything is sent, every email has an unsubscribe link, and we never sell or share the list. The
            rooms and pieces you save with the heart button, and the rooms you have already seen, are kept only
            in your own browser (local storage) and are never sent to us.
          </p>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            5. Contact Us
          </h2>
          <p className="text-ink-2 leading-relaxed text-sm sm:text-base">
            For any privacy-related questions, requests, or inquiries regarding
            our content, please contact us at:{" "}
            <a
              href="mailto:dailydecorinspo@gmail.com"
              className="text-ink font-semibold underline underline-offset-4"
            >
              dailydecorinspo@gmail.com
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
