import type { Metadata } from "next";
import { GUIDES } from "@/lib/guides";
import { ROUNDUPS } from "@/lib/roundups";
import { PrintableCard } from "@/components/GuideParts";
import { EmailSignup } from "@/components/EmailSignup";

export const metadata: Metadata = {
  title: "Decorating Guides: Size Calculators & Color Palettes — Daily Decor Inspo",
  description:
    "Rug, curtain, art and lighting size calculators, a color palette checker and a free printable room planner, each linked to real rooms you can shop.",
};

export default function GuidesPage() {
  return (
    <>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight">Decorating guides</h1>
        <p className="text-ink-2 mt-3 text-lg leading-relaxed">
          The measurements and rules of thumb behind our rooms, so you can get the same look to fit your own space.
        </p>
        <PrintableCard />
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
        <h2 className="font-display text-2xl text-ink mt-10">Budget picks</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {ROUNDUPS.map((r) => (
            <a
              key={r.slug}
              href={`/picks/${r.slug}/`}
              className="px-4 py-2 rounded-full border border-line bg-surface text-sm font-medium text-ink-2 hover:text-ink hover:border-muted transition-colors"
            >
              {r.title}
            </a>
          ))}
        </div>
      </div>
      <EmailSignup />
    </>
  );
}
