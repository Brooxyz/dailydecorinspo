import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

// Article Rich Pins (Pinterest) and link previews read these Open Graph tags: og:type=article, og:site_name,
// og:url, og:title, og:description, article:published_time / article:author. Next.js replaces the layout's
// openGraph object as a whole, so every page that sets its own openGraph must repeat type + siteName.
// The room pages set the same fields inline (src/app/room/[slug]/page.tsx).
export const SITE_NAME = "Daily Decor Inspo";

type ArticleInput = {
  path: string; // "/guides/rug-size/" (trailing slash, as next.config trailingSlash)
  title: string; // og:title + JSON-LD headline
  description: string;
  image: string; // site-relative image path
  published: string; // ISO date "2026-11-29"
  modified?: string;
  sources?: { url: string }[]; // outside pages listed under "Sources"
};

export function articleMeta(a: ArticleInput): Pick<Metadata, "alternates" | "openGraph"> {
  return {
    alternates: { canonical: a.path },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url: a.path,
      title: a.title,
      description: a.description,
      images: [{ url: a.image, alt: a.title }],
      publishedTime: `${a.published}T12:00:00Z`,
      ...(a.modified ? { modifiedTime: `${a.modified}T12:00:00Z` } : {}),
      authors: [SITE_NAME],
    },
  };
}

/** schema.org Article for the same page (rendered with <ArticleJsonLd>); no prices or ratings, ever */
export function articleJsonLd(a: ArticleInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    image: [`${SITE_URL}${a.image}`],
    datePublished: `${a.published}T12:00:00Z`,
    dateModified: `${a.modified ?? a.published}T12:00:00Z`,
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}${a.path}`,
    ...(a.sources?.length ? { citation: a.sources.map((s) => s.url) } : {}),
  };
}
