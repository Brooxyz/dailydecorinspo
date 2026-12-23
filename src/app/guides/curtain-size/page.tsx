import type { Metadata } from "next";
import { GuidePin } from "@/components/GuidePin";
import { EmailSignup } from "@/components/EmailSignup";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { CurtainCalculator } from "@/components/CurtainCalculator";
import { curtainMatches } from "@/lib/matches";
import { GuideDisclosure, GuideFaq, GuideList, GuideRooms, SizeTable, GuideMore, GuideSources, type GuideSource } from "@/components/GuideParts";
import { CurtainHeightDiagram, CurtainWidthDiagram, CurtainLengthDiagram, CurtainFullnessDiagram } from "@/components/GuideDiagrams";

const SOURCES: GuideSource[] = [
  { title: "This Old House, How to Hang a Curtain Rod", url: "https://www.thisoldhouse.com/house-one/how-to-hang-a-curtain-rod", says: "the rod about 4 inches above the window or higher, 8 to 15 inches past the frame on each side for full daylight, and panels about twice the window width." },
  { title: "Homes & Gardens, How High Should I Hang My Curtains?", url: "https://www.homesandgardens.com/interior-design/how-high-should-i-hang-my-curtains", says: "4 to 6 inches above the window trim, or halfway to the ceiling." },
];

const ART = {
  path: "/guides/curtain-size/",
  title: "How to Hang Curtains: Rod Height, Width & Length",
  description: "Rod height, rod width, panel length and panel count for your window.",
  image: "/images/guides/curtain-size-pin.jpg",
  published: "2026-11-29",
  modified: "2026-12-23",
  sources: SOURCES,
};

export const metadata: Metadata = {
  title: "How to Hang Curtains: Rod Height, Width & Length Calculator — Daily Decor Inspo",
  description:
    "Hang curtains high and wide: what size curtain rod you need by window width, which panel length to buy and how many panels. Free calculator.",
  ...articleMeta(ART),
};

// Curtain rod by window width (2026-12-22, Search Console: "what size curtain rod do i need", "how wide should a curtain
// rod be"). Same rules as CurtainCalculator: 8-12 in past the frame per side; panels = 2x rod / 52 in, rounded up to pairs.
const cm = (i: number) => Math.round(i * 2.54);
const ROD_ROWS = [24, 30, 36, 48, 60, 72, 96].map((w): [string, string?][] => {
  const n = Math.ceil(((w + 20) * 2) / 52);
  return [
    [`${w} in`, `${cm(w)} cm`],
    [`${w + 16} to ${w + 24} in`, `${cm(w + 16)} to ${cm(w + 24)} cm`],
    [`${n + (n % 2)} panels`],
  ];
});

const FAQ = [
  {
    q: "What size curtain rod do I need?",
    a: "Measure the outside width of the window frame and add 16 to 24 inches (41-61 cm): 8 to 12 inches for each side. A 36-inch window needs a rod of 52 to 60 inches (132-152 cm), a 48-inch window 64 to 72 inches (163-183 cm) and a 72-inch window 88 to 96 inches (224-244 cm). Adjustable rods list a range, so check that your number falls inside it.",
  },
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
    a: "The total width of the panels should be about twice the rod width so they look full when closed. A 68-inch rod needs about 136 inches (345 cm) of fabric. That is more than two 52-inch panels, and curtains look even in pairs, so buy four: two on each side.",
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
        Hang the rod at least 4 inches above the window frame and 8 to 12 inches past it on each side, and buy panels
        that reach the floor. Hung just above the frame on a rod the width of the window, the same curtains make a room
        look smaller and darker.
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
      <h2 id="rod-size" className="font-display text-3xl text-ink mt-10 scroll-mt-24">What size curtain rod do I need?</h2>
      <p className="text-ink-2 mt-3 leading-relaxed">
        Find the outside width of your window frame. The rod is the length between the two finials, without the finials.
      </p>
      <SizeTable head={["Window width", "Curtain rod", "52 in panels"]} rows={ROD_ROWS} />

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
      <GuideSources items={SOURCES} />
      <GuideMore current="/guides/curtain-size/" />
      <GuideDisclosure updated="December 23, 2026" />
    </article>
  );
}
