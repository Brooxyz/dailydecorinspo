// Generic 404 (2026-12-08): any missing URL lands here, not only rooms, so it points to the main ways in
// Own title: without it a missing page shows the home page title in the tab and in GA4
import { SearchField } from "@/components/HeaderSearch";

export const metadata = { title: "Page not found | Daily Decor Inspo" };

export default function NotFound() {
  const links = [
    { href: "/#rooms", label: "Browse all rooms" },
    { href: "/gifts/", label: "Gift guides" },
    { href: "/finds/", label: "Shop by piece" },
    { href: "/quiz/", label: "Style quiz" },
  ];
  return (
    <section className="max-w-3xl mx-auto px-4 py-24 text-center">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink mb-4">Page not found</h1>
      <p className="text-ink-2 mb-8 mx-auto max-w-[32em]">
        This page moved or never existed. Search for a piece, a room or a room number, or try one of these.
      </p>
      <SearchField className="mx-auto mb-8 max-w-md text-left" />
      <nav aria-label="Popular pages" className="flex flex-wrap justify-center gap-3">
        {links.map((l, i) => (
          <a
            key={l.href}
            href={l.href}
            className={
              i === 0
                ? "inline-block px-6 py-3 bg-ink text-canvas rounded-btn font-semibold hover:bg-ink-2 transition-colors"
                : "inline-block px-6 py-3 border border-line text-ink rounded-btn font-semibold hover:border-muted transition-colors"
            }
          >
            {l.label}
          </a>
        ))}
      </nav>
    </section>
  );
}
