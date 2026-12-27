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
  title: "Room Ideas You Can Shop, Piece by Piece | Daily Decor Inspo",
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
    title: "Room Ideas You Can Shop, Piece by Piece | Daily Decor Inspo",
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
        <div className="max-w-6xl page-wrap mx-auto px-4 scroll-px-4 scroll-row gap-6 md:max-lg:gap-5 xl:gap-8">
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

// /guides/rug-size/ joins this list after the Jan 5, 2027 comparison (no new links to it before that)
const FOOTER_GUIDES = [
  ["/guides/curtain-size/", "Curtain size"],
  ["/guides/hang-art/", "Art height"],
  ["/guides/lighting/", "Light fixture size"],
  ["/guides/color-palette/", "Color palette"],
];

function Footer() {
  return (
    <footer className="bg-surface-2 mt-20">
      <div className="max-w-6xl page-wrap mx-auto px-4 pt-10 lg:pt-14 pb-10">
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[1.15fr_1.2fr_1.7fr_1.1fr]">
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

          {/* Long link groups: closed headings on phones, open on wide screens. Native <details>, so every link is in the
              page and opens without JavaScript */}
          <div className="max-lg:border-t max-lg:border-line-strong/40 lg:contents">
            <div className="lg:space-y-6">
              <FooterGroup title="Shop by piece" list="grid-cols-2" links={liveFindTypes().map((t) => [`/finds/${t.slug}/`, t.label])} />
              <FooterGroup title="Size & color guides" list="sm:grid-cols-2" links={FOOTER_GUIDES} />
            </div>
            <FooterGroup title="Renter & small-space fixes" list="sm:grid-cols-2" links={[["/fixes/", "All fixes"], ...FIX_LISTS.map((l) => [`/fixes/${l.slug}/`, l.title.split(":")[0]])]} />
            <FooterGroup title="Budget picks" list="sm:max-lg:grid-cols-2" links={ROUNDUPS.map((r) => [`/picks/${r.slug}/`, r.title])} />
          </div>
          <script dangerouslySetInnerHTML={{ __html: `if(matchMedia("(min-width:1024px)").matches)document.querySelectorAll("footer details").forEach(function(d){d.open=true})` }} />
        </div>

        <div className="mt-6 lg:mt-10 pt-4 lg:border-t border-line-strong/40 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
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

function FooterGroup({ title, links, list }: { title: string; links: string[][]; list: string }) {
  return (
    <details className="group max-lg:border-b border-line-strong/40" suppressHydrationWarning>
      <summary className="flex items-center justify-between min-h-12 lg:min-h-8 font-semibold text-ink cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        {title}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="lg:hidden shrink-0 transition-transform group-open:rotate-180"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      <nav className={`grid gap-x-6 max-lg:pb-4 ${list}`} aria-label={title}>
        {links.map(([href, label]) => <a key={href} href={href} className={footLink}>{label}</a>)}
      </nav>
    </details>
  );
}
