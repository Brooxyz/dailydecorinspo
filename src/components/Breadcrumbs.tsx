import { SITE_URL } from "@/lib/site";

/** Google's BreadcrumbList data for a page below the home page: [name, path] from the section down to the page itself.
 *  Data only; the visible way back is the link above the page title. */
export function Breadcrumbs({ trail }: { trail: [name: string, path: string][] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />;
}
