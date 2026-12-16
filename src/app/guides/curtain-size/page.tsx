import type { Metadata } from "next";
import { GuidePin } from "@/components/GuidePin";
import { EmailSignup } from "@/components/EmailSignup";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { CurtainCalculator } from "@/components/CurtainCalculator";
import { curtainMatches } from "@/lib/matches";
import { GuideDisclosure, GuideFaq, GuideList, GuideRooms } from "@/components/GuideParts";
import { CurtainHeightDiagram, CurtainWidthDiagram, CurtainLengthDiagram, CurtainFullnessDiagram } from "@/components/GuideDiagrams";

const ART = {
  path: "/guides/curtain-size/",
  title: "How to Hang Curtains: Rod Height, Width & Length",
  description: "Rod height, rod width, panel length and panel count for your window.",
  image: "/images/guides/curtain-size-pin.jpg",
  published: "2026-11-29",
};

export const metadata: Metadata = {
  title: "How to Hang Curtains: Rod Height, Width & Length Calculator — Daily Decor Inspo",
  description:
    "Hang curtains high and wide: rod height, rod width, which panel length to buy and how many panels, with a calculator for your window.",
  ...articleMeta(ART),
};

const FAQ = [
  {
    q: "How high should I hang curtains?",
    a: "At least 4 inches (10 cm) above the window frame, and higher if you can: halfway to the ceiling or just under it makes the window and the ceiling look taller. Leave 1 to 2 inches (3-5 cm) under the ceiling or crown molding for the brackets.",
  },
  {
    q: "How wide should a curtain rod be?",
    a: "8 to 12 inches (20-30 cm) wider than the window frame on each side. Open panels then rest on the wall instead of covering the glass, so the room gets all the daylight.",
  },
  {
    q: "What length curtains do I need?",
    a: "Measure from the rod (or the bottom of the ring clips) to the floor. For a tailored look the hem should just kiss the floor, about 1/2 inch (1 cm) above it. 84-inch panels are usually too short once the rod is hung high; 90, 95 or 96 inches (244 cm) fit most 8-foot (2.4 m) ceilings.",
  },
  {
    q: "How many curtain panels do I need?",
    a: "The total width of the panels should be about twice the rod width so they look full when closed. A 68-inch rod needs about 136 inches (345 cm) of fabric: three 52-inch panels, or four for a fuller look.",
  },
];

export default function CurtainGuide() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(ART)) }} />
      <a href="/guides/" className="text-sm text-muted hover:text-ink transition-colors">
        ← All guides
      </a>
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight mt-4 leading-[1.05]">
        How to hang curtains: high, wide and the right length
      </h1>
      {/* Disclosure above the first affiliate link (site audit 2026-12-08) */}
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <p className="text-ink-2 mt-4 text-lg leading-relaxed">
        Curtains hung just above the frame, on a rod the width of the window, make a room look smaller and darker. Two
        small changes fix it: hang the rod higher and wider, and buy panels long enough to reach the floor.
      </p>

      <div className="mt-8">
        <CurtainCalculator curtains={curtainMatches()} />
        <div className="mt-6"><EmailSignup compact /></div>
      </div>

      <GuidePin path={ART.path} image={ART.image} title={ART.title} description={ART.description} />
      <GuideList
        title="Rod height"
        figure={<CurtainHeightDiagram />}
        items={[
          "At least 4 inches (10 cm) above the window frame; halfway to the ceiling or just below it looks taller.",
          "Leave 1 to 2 inches (3-5 cm) under the ceiling or crown molding for the brackets.",
          "Hang every rod in the room at the same height, even over windows of different sizes.",
        ]}
      />
      <GuideList
        title="Rod width"
        figure={<CurtainWidthDiagram />}
        items={[
          "8 to 12 inches (20-30 cm) past the frame on each side, so open panels cover the wall, not the glass.",
          "Rods longer than about 5 feet need a center bracket, or they sag.",
        ]}
      />
      <GuideList
        title="Panel length"
        figure={<CurtainLengthDiagram />}
        items={[
          "Kiss the floor (about 1/2 inch (1 cm) above it) for a tailored look that is easy to clean under.",
          "A 1 to 2 inch break on the floor looks relaxed; skip it in kitchens, entries and homes with pets.",
          "Never stop at the window sill or just below it unless it is a short café curtain.",
          "Common lengths: 63, 84, 90, 95, 96, 108 and 120 inches (160, 213, 229, 241, 244, 274 and 305 cm). Hang the rod to suit the length you can buy.",
        ]}
      />
      <GuideList
        title="Fullness"
        figure={<CurtainFullnessDiagram />}
        items={[
          "Total panel width about 2x the rod width (2.5x for sheers).",
          "Linen and linen-look panels hang best with ring clips or back tabs; grommets suit heavier fabrics.",
          "Blackout lining in bedrooms; light-filtering linen in living and dining rooms.",
        ]}
      />

      <GuideRooms
        match={/curtain/i}
        intro="Each room lists the exact curtains we used, with their length."
      />
      <GuideFaq items={FAQ} />
      <GuideDisclosure updated="November 29, 2026" />
    </article>
  );
}
