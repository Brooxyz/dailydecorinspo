import type { Metadata } from "next";
import { GUIDES } from "@/lib/guides";
import { ROUNDUPS } from "@/lib/roundups";
import { PrintableCard } from "@/components/GuideParts";
import { PlannerCard } from "@/components/PlannerCard";
import { EmailSignup } from "@/components/EmailSignup";
import { AnimatedGuideCard, GuideIcon } from "@/components/GuideAnim";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Decorating Guides: Size Calculators & Color Palettes",
  description:
    "Rug, curtain, art and lighting size calculators, a color palette checker and a free printable room planner, each linked to styled rooms you can shop.",
  alternates: { canonical: "/guides/" },
};

export default function GuidesPage() {
  return (
    <>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <Breadcrumbs trail={[["Decorating guides", "/guides/"]]} />
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight">Decorating guides</h1>
        <p className="text-ink-2 mt-3 text-lg leading-relaxed">
          The measurements and rules of thumb behind our rooms, so you can get the same look to fit your own space.
        </p>
        <PlannerCard className="mt-8" />
        <ul className="mt-4 space-y-4">
          {GUIDES.map((g, i) => (
            <li key={g.slug}>
              <AnimatedGuideCard
                href={`/guides/${g.slug}/`}
                delay={i * 120}
                className="flex items-start gap-4 panel p-5"
              >
                <GuideIcon slug={g.slug} />
                <span>
                  <span className="block font-display text-2xl text-ink">{g.title}</span>
                  <span className="block text-ink-2 mt-2 leading-relaxed">{g.summary}</span>
                </span>
              </AnimatedGuideCard>
            </li>
          ))}
        </ul>
        <h2 className="font-display text-2xl text-ink mt-10">Budget picks</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {ROUNDUPS.map((r) => (
            <a
              key={r.slug}
              href={`/picks/${r.slug}/`}
              className="px-4 py-2 rounded-btn border border-line bg-surface text-sm font-medium text-ink-2 hover:text-ink hover:border-muted transition-colors"
            >
              {r.title}
            </a>
          ))}
        </div>
        <PrintableCard />
      </div>
      <EmailSignup />
    </>
  );
}
