// Generic 404 (2026-12-08): any missing URL lands here, not only rooms, so it points to the main ways in
// Own title: without it a missing page shows the home page title in the tab and in GA4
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
      <p className="text-ink-2 mb-8">
        This page moved or never existed. Try one of these instead, or type a room number like thedailydecorinspo.com/35.
      </p>
      <nav aria-label="Popular pages" className="flex flex-wrap justify-center gap-3">
        {links.map((l, i) => (
          <a
            key={l.href}
            href={l.href}
            className={
              i === 0
                ? "inline-block px-6 py-3 bg-accent text-accent-ink rounded-full font-semibold hover:bg-accent-hover transition-colors"
                : "inline-block px-6 py-3 border border-line text-ink rounded-full font-semibold hover:border-muted transition-colors"
            }
          >
            {l.label}
          </a>
        ))}
      </nav>
    </section>
  );
}
