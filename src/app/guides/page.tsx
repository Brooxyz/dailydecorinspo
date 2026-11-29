import type { Metadata } from "next";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Decorating Guides — Daily Decor Inspo",
  description: "Practical decorating guides: rug sizes, measurements and layouts, each linked to real rooms you can shop.",
};

export default function GuidesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight">Decorating guides</h1>
      <p className="text-ink-2 mt-3 text-lg leading-relaxed">
        The measurements and rules of thumb behind our rooms, so you can get the same look to fit your own space.
      </p>
      <ul className="mt-8 space-y-4">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <a
              href={`/guides/${g.slug}/`}
              className="block rounded-2xl border border-line bg-surface p-5 hover:border-muted transition-colors"
            >
              <span className="block font-display text-2xl text-ink">{g.title}</span>
              <span className="block text-ink-2 mt-2 leading-relaxed">{g.summary}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
