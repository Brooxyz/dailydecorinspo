import type { Metadata, Viewport } from "next";
import { Besley, Figtree } from "next/font/google";
import "./globals.css";
import { liveFindTypes } from "@/lib/finds";
import { FIX_LISTS } from "@/lib/fixes";
import { ROUNDUPS } from "@/lib/roundups";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NavLink } from "@/components/NavLink";
import { MobileMenu } from "@/components/MobileMenu";
import { HeaderSearch } from "@/components/HeaderSearch";
import { SavedLink } from "@/components/SaveButton";
import { KeepHandy } from "@/components/KeepHandy";
import { ChannelTag } from "@/components/ChannelTag";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { SOCIALS } from "@/components/SocialIcons";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Daily Decor Inspo — Shop the Room",
  description:
    "Curated room designs with budget-friendly Amazon finds. Shop the exact items from our styled rooms.",
  keywords: [
    "room decor",
    "amazon finds",
    "budget decor",
    "bedroom ideas",
    "desk setup",
    "interior design",
    "shop the look",
  ],
  openGraph: {
    title: "Daily Decor Inspo — Shop the Room",
    description:
      "Curated room designs with budget-friendly Amazon finds. Shop the exact items from our styled rooms.",
    type: "website",
    siteName: "Daily Decor Inspo",
    // Default share image for pages without their own (Facebook/Pinterest/X previews); pages with openGraph set their own
    images: [{ url: "/images/og-default.jpg", width: 1200, height: 630, alt: "Styled rooms with linked Amazon products" }],
  },
  twitter: { card: "summary_large_image", images: ["/images/og-default.jpg"] },
  // Large image previews in Google Search / Discover (ideas report 2026-12-15, item 6)
  robots: { index: true, follow: true, "max-image-preview": "large", googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  // Google Search Console ownership (keep it, Google re-checks)
  verification: { google: "LT8aprsiHA1NiYDKkI2QVjEA0LpztWQO4D-IMMGCFkc" },
  other: {
    // Pinterest domain verification
    "p:domain_verify": "63275721639a1ac70a4eedda202d5668",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

// Self-hosted at build time (no Google Fonts request on page load); Next adds size-matched fallbacks so text does not
// jump when the fonts arrive. Both are SIL OFL. Headings: Besley, a Clarendon like old store catalogs; text: Figtree.
const besley = Besley({ subsets: ["latin"], display: "swap", variable: "--font-besley" });
const figtree = Figtree({ subsets: ["latin"], display: "swap", variable: "--font-figtree" });

// Runs before paint. White for everyone, also on a device in dark mode; only the visitor's own saved choice turns it dark.
const THEME_SCRIPT = `(function(){try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${besley.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <meta
          name="p:domain_verify"
          content="63275721639a1ac70a4eedda202d5668"
        />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Daily Decor Inspo RSS Feed"
          href={`${SITE_URL}/feed.xml`}
        />
      </head>
      <body className="bg-canvas text-ink-2 font-body antialiased">
        {/* Skip link: first Tab stop, jumps past the header (2026-12-08) */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-btn focus:bg-ink focus:text-canvas focus:px-5 focus:py-3 focus:font-semibold focus:shadow-lg"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="min-h-screen focus:outline-none">{children}</main>
        <Footer />
        <ChannelTag />
        <GoogleAnalytics />
      </body>
    </html>
  );
}

/* ─── Header ─── */
// Two rows, like most home shops checked: the brand row stays on screen, the links scroll away with the page.
// The links are visible on phones too (a swipe row): hidden menus get used far less (NN/g 2016: 57% against 86%).
const NAV: { href: string; label: string; match?: string[] }[] = [
  { href: "/#rooms", label: "Rooms", match: ["/room/"] },
  { href: "/#shop-by-piece", label: "Shop by piece", match: ["/finds/"] },
  { href: "/gifts/", label: "Gifts", match: ["/gifts/", "/gift-quiz/"] },
  { href: "/room-planner/", label: "Room planner" },
  { href: "/guides/", label: "Size guides" },
  { href: "/fixes/", label: "Fixes" },
  { href: "/budget-finds/", label: "Budget finds", match: ["/budget-finds/", "/picks/"] },
  { href: "/quiz/", label: "Style quiz" },
  { href: "/about/", label: "About" },
];

function Header() {
  return (
    <>
      <header className="sticky top-0 z-50 bg-canvas border-b border-line lg:border-b-0">
        <div className="max-w-6xl page-wrap mx-auto px-4 h-14 sm:h-16 lg:h-[4.5rem] flex items-center gap-1 lg:gap-6">
          <MobileMenu pieces={liveFindTypes().map(({ slug, label }) => ({ slug, label }))} />
          <a href="/" className="shrink-0 py-2" aria-label="Daily Decor Inspo home">
            <span className="font-display text-[1.3rem] max-[339px]:text-[1.15rem] sm:text-2xl lg:text-[1.7rem] text-ink whitespace-nowrap">Daily Decor Inspo</span>
          </a>
          <div className="ml-auto flex items-center lg:gap-4">
            <HeaderSearch />
            <SavedLink />
            <div className="hidden lg:block"><ThemeToggle /></div>
          </div>
        </div>
      </header>
      <nav aria-label="Main" data-site-nav className="bg-canvas border-b border-line">
        <div className="max-w-6xl page-wrap mx-auto px-4 scroll-px-4 scroll-row gap-6 xl:gap-8">
          {NAV.map((l) => (
            <NavLink
              key={l.href}
              href={l.href}
              match={l.match}
              current="shadow-[inset_0_-2px_0_var(--ink)]"
              className="flex items-center min-h-11 whitespace-nowrap text-[0.95rem] font-medium text-ink hover:shadow-[inset_0_-2px_0_var(--line-strong)]"
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}

/* ─── Footer ─── */
const footLink = "inline-flex items-center min-h-8 py-1 leading-snug text-sm text-ink-2 hover:text-ink hover:underline underline-offset-4";

function Footer() {
  return (
    <footer className="bg-surface-2 mt-20">
      <div className="max-w-6xl page-wrap mx-auto px-4 pt-14 pb-10">
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-[1.25fr_1.4fr_1fr_1fr]">
          <div className="space-y-4">
            <p className="font-display text-2xl text-ink">Daily Decor Inspo</p>
            <p className="text-sm text-ink-2 max-w-sm leading-relaxed">
              Styled rooms built only from real products, each piece linked so you can
              copy the whole look or just the part you love.
            </p>
            {/* Amazon Associates Disclosure — REQUIRED */}
            <p className="text-sm text-ink-2 leading-relaxed max-w-sm">
              <strong className="text-ink">#ad</strong> As an Amazon Associate, I earn from
              qualifying purchases. This means if you click on a link and make a purchase, I may
              receive a small commission at no extra cost to you. All product recommendations are
              based on personal curation and aesthetic fit.
            </p>
            <KeepHandy />
          </div>

          <div>
            <p className="font-semibold text-ink mb-2">Shop by piece</p>
            <nav className="grid grid-cols-2 gap-x-6" aria-label="Shop by product">
              {liveFindTypes().map((t) => (
                <a key={t.slug} href={`/finds/${t.slug}/`} className={footLink}>{t.label}</a>
              ))}
            </nav>
          </div>
          <div>
            <p className="font-semibold text-ink mb-2">Renter &amp; small-space fixes</p>
            <nav className="grid" aria-label="Renter and small-space fixes">
              {[{ slug: "", title: "All fixes" }, ...FIX_LISTS].map((f) => (
                <a key={f.slug || "all"} href={f.slug ? `/fixes/${f.slug}/` : "/fixes/"} className={footLink}>{f.title}</a>
              ))}
            </nav>
          </div>
          <div>
            <p className="font-semibold text-ink mb-2">Budget picks</p>
            <nav className="grid" aria-label="Budget picks">
              {ROUNDUPS.map((r) => (
                <a key={r.slug} href={`/picks/${r.slug}/`} className={footLink}>{r.title}</a>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-line-strong/40 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
          <nav className="flex flex-wrap items-center gap-x-6" aria-label="Follow Daily Decor Inspo">
            {SOCIALS.map((s) => (
              <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" className={`${footLink} gap-2 min-h-11`}>
                <s.Icon />
                {s.name}
              </a>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-x-6 lg:ml-auto">
            <a href="/room-planner/" className={footLink}>Room planner</a>
            <a href="/guides/" className={footLink}>Decorating guides</a>
            <a href="/about/" className={footLink}>About</a>
            <a href="/disclosure/" className={footLink}>Affiliate disclosure</a>
            <a href="/privacy/" className={footLink}>Privacy Policy</a>
            <ThemeToggle variant="label" />
          </div>
          <p className="w-full text-muted">© {new Date().getFullYear()} Daily Decor Inspo</p>
        </div>
      </div>
    </footer>
  );
}
