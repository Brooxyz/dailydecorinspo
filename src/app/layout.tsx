import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { liveFindTypes } from "@/lib/finds";
import { FIX_LISTS } from "@/lib/fixes";
import { ROUNDUPS } from "@/lib/roundups";
import { Analytics } from "@vercel/analytics/next";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NavLink } from "@/components/NavLink";
import { MobileMenu } from "@/components/MobileMenu";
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#11181c" },
  ],
};

// Self-hosted at build time (2026-12-06, Modern Web Guidance): no Google Fonts request on page load, and Next adds a
// size-matched fallback so text does not jump when the font arrives. Width axis kept for the wide headings.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap", variable: "--font-archivo" });

// Runs before paint: saved choice wins, otherwise follow the system setting (no light flash at night).
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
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
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-full focus:bg-accent focus:text-accent-ink focus:px-5 focus:py-3 focus:font-semibold focus:shadow-lg"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="min-h-screen focus:outline-none">{children}</main>
        <Footer />
        {/* Vercel Web Analytics (free Hobby tier: collection pauses at the limit, never billed) */}
        <Analytics />
        <ChannelTag />
        <GoogleAnalytics />
      </body>
    </html>
  );
}

/* ─── Header ─── */
function Header() {
  return (
    <header className="sticky top-0 z-50 bg-surface dark:bg-canvas border-b border-line">
      {/* Full-width bar: brand + main links on the left, tools on the far right */}
      <div className="max-w-6xl page-wrap mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center gap-4 lg:gap-6 xl:gap-10">
        <a href="/" className="shrink-0 py-2" aria-label="Daily Decor Inspo home">
          <span className="font-display text-lg sm:text-2xl font-semibold text-ink tracking-tight whitespace-nowrap">
            Daily Decor Inspo
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-6 xl:gap-8" aria-label="Main">
          {/* Gift guides first and in the accent color */}
          <NavLink href="/gifts/" match={["/gifts/", "/gift-quiz/"]} current="underline underline-offset-8 decoration-2 decoration-accent" className="whitespace-nowrap text-sm font-semibold text-accent hover:text-accent-hover transition-colors">
            Gifts
          </NavLink>
          <NavLink href="/#rooms" match={["/room/"]} current="underline underline-offset-8 decoration-2 decoration-accent" className="whitespace-nowrap text-sm font-medium text-ink hover:text-accent transition-colors">
            Rooms
          </NavLink>
          <NavLink href="/#shop-by-piece" match={["/finds/"]} current="underline underline-offset-8 decoration-2 decoration-accent" className="whitespace-nowrap text-sm font-medium text-ink hover:text-accent transition-colors">
            Shop by piece
          </NavLink>
          <NavLink href="/fixes/" current="underline underline-offset-8 decoration-2 decoration-accent" className="whitespace-nowrap text-sm font-medium text-ink hover:text-accent transition-colors">
            Fixes
          </NavLink>
          <NavLink href="/guides/" current="underline underline-offset-8 decoration-2 decoration-accent" className="whitespace-nowrap text-sm font-medium text-ink hover:text-accent transition-colors">
            Size guides
          </NavLink>
          <NavLink href="/room-planner/" current="underline underline-offset-8 decoration-2 decoration-accent" className="hidden xl:inline whitespace-nowrap text-sm font-medium text-ink hover:text-accent transition-colors">
            Room planner
          </NavLink>
          <NavLink href="/budget-finds/" match={["/budget-finds/", "/picks/"]} current="underline underline-offset-8 decoration-2 decoration-accent" className="whitespace-nowrap text-sm font-medium text-ink hover:text-accent transition-colors">
            Budget finds
          </NavLink>
          <NavLink href="/quiz/" current="underline underline-offset-8 decoration-2 decoration-accent" className="whitespace-nowrap text-sm font-medium text-ink hover:text-accent transition-colors">
            Style quiz
          </NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-2 max-[374px]:gap-3 sm:gap-5">
          <a href="/gifts/" className="lg:hidden text-accent hover:text-accent-hover transition-colors flex flex-col items-center justify-center min-h-11 -my-1" aria-label="Gift guides" title="Gifts">
            {/* gift box */}
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="8" width="18" height="4" rx="1" />
              <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
              <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
            </svg>
            <span className="sm:hidden max-[374px]:hidden text-xs leading-none mt-1">Gifts</span>
          </a>
          {/* below lg: Rooms, Shop by piece, Style quiz, Size guides live in this menu (2026-12-08) */}
          <MobileMenu />
          {/* phones: no room for this icon next to Gifts; the email box is on the home page */}
          <a href="/#newsletter" className="hidden sm:inline lg:hidden text-ink-2 hover:text-ink transition-colors" aria-label="Get new rooms by email">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 7l9 6 9-6" />
            </svg>
          </a>
          <SavedLink />
          {/* lg..2xl: the page links take this room, so the icons step aside (they are in the footer too) */}
          <nav className="hidden sm:flex lg:hidden 2xl:flex items-center gap-3" aria-label="Daily Decor Inspo on social media">
            {SOCIALS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Daily Decor Inspo on ${s.name}`}
                title={s.name}
                className="text-ink-2 hover:text-ink transition-colors"
              >
                <s.Icon />
              </a>
            ))}
          </nav>
          {/* phones: labeled theme toggle and bookmark button, like the links next to them */}
          <div className="sm:hidden"><ThemeToggle variant="label" /></div>
          <KeepHandy variant="label" className="sm:hidden" />
          <div className="hidden sm:block"><ThemeToggle /></div>
          <span className="hidden md:block w-px h-6 bg-line" aria-hidden="true" />
          <KeepHandy variant="header" className="hidden sm:block lg:hidden" />
        </div>
      </div>
    </header>
  );
}

/* ─── Footer ─── */
function Footer() {
  return (
    <footer className="bg-surface-2 border-t border-line mt-20">
      <div className="max-w-6xl page-wrap mx-auto px-4 py-12 grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <p className="font-display text-2xl text-ink">Daily Decor Inspo</p>
          <p className="text-sm text-ink-2 max-w-md leading-relaxed">
            Styled rooms built only from real products, each piece linked so you can
            copy the whole look or just the part you love.
          </p>
          {/* Amazon Associates Disclosure — REQUIRED */}
          <p className="text-xs text-muted leading-relaxed max-w-md border-l-2 border-line pl-3">
            <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from
            qualifying purchases. This means if you click on a link and make a purchase, I may
            receive a small commission at no extra cost to you. All product recommendations are
            based on personal curation and aesthetic fit.
          </p>
        </div>

        <div className="space-y-4">
          <p className="text-sm font-semibold text-ink">Shop by piece</p>
          <nav className="flex flex-wrap gap-2" aria-label="Shop by product">
            {liveFindTypes().map((t) => (
              <a
                key={t.slug}
                href={`/finds/${t.slug}/`}
                className="px-3 py-1.5 rounded-full bg-surface border border-line text-ink-2 text-xs font-medium hover:text-ink hover:border-muted transition-colors"
              >
                {t.label}
              </a>
            ))}
          </nav>
          <p className="text-sm font-semibold text-ink pt-2">Renter &amp; small-space fixes</p>
          <nav className="flex flex-wrap gap-2" aria-label="Renter and small-space fixes">
            {[{ slug: "", title: "All fixes" }, ...FIX_LISTS].map((f) => (
              <a
                key={f.slug || "all"}
                href={f.slug ? `/fixes/${f.slug}/` : "/fixes/"}
                className="px-3 py-1.5 rounded-full bg-surface border border-line text-ink-2 text-xs font-medium hover:text-ink hover:border-muted transition-colors"
              >
                {f.title}
              </a>
            ))}
          </nav>
          <p className="text-sm font-semibold text-ink pt-2">Budget picks</p>
          <nav className="flex flex-wrap gap-2" aria-label="Budget picks">
            {ROUNDUPS.map((r) => (
              <a
                key={r.slug}
                href={`/picks/${r.slug}/`}
                className="px-3 py-1.5 rounded-full bg-surface border border-line text-ink-2 text-xs font-medium hover:text-ink hover:border-muted transition-colors"
              >
                {r.title}
              </a>
            ))}
          </nav>
          <KeepHandy />
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-ink-2" aria-label="Follow Daily Decor Inspo">
            {SOCIALS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-6 hover:text-ink transition-colors flex items-center gap-1.5"
              >
                <s.Icon />
                {s.name}
              </a>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <a href="/room-planner/" className="hover:text-ink underline underline-offset-2 transition-colors">
              Room planner
            </a>
            <a href="/guides/" className="hover:text-ink underline underline-offset-2 transition-colors">
              Decorating guides
            </a>
<a href="/about/" className="hover:text-ink underline underline-offset-2 transition-colors">
              About
            </a>
<a href="/disclosure/" className="hover:text-ink underline underline-offset-2 transition-colors">
              Affiliate disclosure
            </a>
            <a href="/privacy/" className="hover:text-ink underline underline-offset-2 transition-colors">
              Privacy Policy
            </a>
            <span>© {new Date().getFullYear()} Daily Decor Inspo</span>
          </div>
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
