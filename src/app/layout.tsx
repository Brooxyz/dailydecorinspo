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
import { SITE_URL, SOCIAL_LINKS } from "@/lib/site";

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

const ICONS = { Pinterest: PinterestIcon, Instagram: InstagramIcon, TikTok: TikTokIcon, YouTube: YouTubeIcon, Facebook: FacebookIcon };

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}
const SOCIALS = SOCIAL_LINKS.map((s) => ({ ...s, Icon: ICONS[s.name] }));

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg width="20" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function PinterestIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
    </svg>
  );
}
