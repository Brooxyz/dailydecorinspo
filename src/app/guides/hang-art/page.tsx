import type { Metadata } from "next";
import { GuideChart } from "@/components/GuideChart";
import { GuidePin } from "@/components/GuidePin";
import { EmailSignup } from "@/components/EmailSignup";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { ArtCalculator } from "@/components/ArtCalculator";
import { MatchList } from "@/components/MatchList";
import { artMatches } from "@/lib/matches";
import { GuideDisclosure, GuideFaq, GuideList, GuideRooms, GuideMore, GuideSources, type GuideSource } from "@/components/GuideParts";
import { ArtHeightDiagram, ArtSizeDiagram, GalleryDiagram, MirrorDiagram } from "@/components/GuideDiagrams";
import { Related } from "@/components/Related";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const SOURCES: GuideSource[] = [
  { title: "Apartment Therapy, the 57-Inch Rule", url: "https://www.apartmenttherapy.com/how-to-hang-artwork-properly-57-inches-from-the-floor-6174", says: "the center of the picture at 57 inches, about average eye level." },
];

const ART = {
  path: "/guides/hang-art/",
  title: "How High to Hang Art (Nail Height Calculator)",
  description: "Eye level, above a sofa or bed, art size and gallery wall spacing.",
  image: "/images/guides/hang-art-pin.jpg",
  published: "2026-11-29",
  modified: "2026-12-28",
  sources: SOURCES,
};

export const metadata: Metadata = {
  title: "How High to Hang Art: Nail Height Calculator + Gallery Wall Spacing",
  description:
    "Hang art at eye level (57-60 in or 145-152 cm to the center), 8 in (20 cm) above a sofa, at 2/3 of the furniture width. Nail height calculator and gallery wall spacing.",
  ...articleMeta(ART),
};

const FAQ = [
  {
    q: "How high should you hang art?",
    a: "Put the center of the art 57 to 60 inches (145-152 cm) from the floor, the eye-level height galleries use. In a room with very high ceilings you can go a little higher, but keep every piece in the room on the same center line.",
  },
  {
    q: "How high should art be above a sofa?",
    a: "About 8 inches (20 cm) above the back of the sofa (anywhere from 6 to 10 inches, or 15-25 cm, works), so the art and the sofa read as one group instead of two separate things.",
  },
  {
    q: "What size art goes over a sofa?",
    a: "About two-thirds of the sofa's width (60 to 75 percent). An 84-inch sofa takes art, or a group of frames, about 50 to 63 inches (127-160 cm) wide.",
  },
  {
    q: "How far apart should frames be in a gallery wall?",
    a: "2 to 3 inches (5-8 cm) between frames. Keep the gap the same everywhere; even spacing matters more than matching frames.",
  },
];

export default function HangArtGuide() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(ART)) }} />
      <Breadcrumbs trail={[["Decorating guides", "/guides/"], ["How high to hang art", ART.path]]} />
      <a href="/guides/" className="text-sm text-muted hover:text-ink transition-colors">
        ← All guides
      </a>
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight mt-4 leading-[1.05]">
        How high to hang art (and where the nail goes)
      </h1>
      {/* Disclosure above the first affiliate link (site audit 2026-12-08) */}
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <p className="text-ink-2 mt-4 text-lg leading-relaxed">
        Hang art with its center 57 to 60 inches from the floor, which is about eye level. Most art is hung too high.
        Keep it close to the furniture below it and size it to that furniture. The calculator turns that into one
        number: how high to put the nail.
      </p>

      <div className="mt-8">
        <ArtCalculator />
        <div className="mt-6"><EmailSignup compact /></div>
        <MatchList title="Art and mirrors from our rooms" note="Sizes are on each listing; use the calculator above to place them." items={artMatches()} />
        <Related path={ART.path} className="mt-4 text-ink-2 leading-relaxed" />
      </div>

      <GuideChart slug="hang-art" />
      <GuidePin path={ART.path} image={ART.image} title={ART.title} description={ART.description} />
      <GuideList
        title="Height"
        figure={<ArtHeightDiagram />}
        items={[
          "Center of the art 57 to 60 inches (145-152 cm) from the floor, whatever the ceiling height.",
          "Above a sofa, bed, dresser or console: the bottom of the frame 6 to 10 inches (15-25 cm) above it.",
          "Use the same center line for every piece in the room so walls look planned.",
          "To find the drop: pull the hanging wire up tight with one finger and measure from it to the top of the frame.",
        ]}
      />
      <GuideList
        title="Size"
        figure={<ArtSizeDiagram />}
        items={[
          "About two-thirds of the width of the furniture below it (60 to 75 percent).",
          "On an open wall, leave at least a hand's width of wall on each side of a large piece.",
          "Too small is the common mistake: if in doubt, go bigger or add pieces to make a group.",
        ]}
      />
      <GuideList
        title="Gallery walls"
        figure={<GalleryDiagram />}
        items={[
          "2 to 3 inches (5-8 cm) between frames, the same gap everywhere.",
          "Plan it on the floor first, or cut paper templates and tape them to the wall.",
          "Treat the whole group as one piece: its center goes at 57 to 60 inches (145-152 cm).",
          "Start with the largest piece in the middle and build out.",
        ]}
      />
      <GuideList
        title="Mirrors"
        figure={<MirrorDiagram />}
        items={[
          "Same rules as art: center at eye level, or 6 to 10 inches (15-25 cm) above a console or vanity.",
          "Heavy mirrors go on two hooks or a French cleat, screwed into studs or rated anchors.",
        ]}
      />

      <GuideRooms
        match={/(wall art|framed .*art|canvas|wall mirror|bathroom mirror|arched black mirror)/i}
        intro="Each room links the exact art or mirror shown in it, with its size."
      />
      <GuideFaq items={FAQ} />
      <GuideSources items={SOURCES} />
      <GuideMore current="/guides/hang-art/" />
      <GuideDisclosure updated="December 28, 2026" />
    </article>
  );
}
