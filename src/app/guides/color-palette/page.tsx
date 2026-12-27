import type { Metadata } from "next";
import { GuidePin } from "@/components/GuidePin";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { roomsData } from "@/lib/catalog";
import { PaletteChecker, type PaletteExample } from "@/components/PaletteChecker";
import { PaletteStrip, paletteOf, paletteSummary, type PaletteData } from "@/components/RoomPalette";
import { GuideDisclosure, GuideFaq, GuideList, GuideMore } from "@/components/GuideParts";
import { hexToLab } from "@/lib/color";
import { colorMatches } from "@/lib/matches";
import { SixtyThirtyTenBar } from "@/components/GuideDiagrams";
import { RoomImg } from "@/components/RoomImg";
import { Related } from "@/components/Related";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const ART = {
  path: "/guides/color-palette/",
  title: "How to Choose a Room Color Palette (What the Research Says)",
  description: "Related hues, light-to-dark contrast, muted saturation and 60-30-10, measured on our styled rooms.",
  image: "/images/guides/color-palette-pin.jpg",
  published: "2026-11-29",
};

export const metadata: Metadata = {
  title: "How to Choose a Room Color Palette: What the Research Says + Palette Checker",
  description:
    "Why some room palettes look calm and put together: related hues, light-to-dark contrast, muted saturation and the 60-30-10 split, with the palettes of our rooms measured and a palette checker.",
  ...articleMeta(ART),
};

const rooms = roomsData.rooms;
const roomBy = (n: string) => rooms.find((r) => r.slug.endsWith(`-${n}`))!;

// Main = biggest color; secondary = the palette color most different in lightness from it (so the trio
// keeps the room's light-to-dark range); accent = the detected accent, else the smallest palette color
function trio(p: PaletteData): [string, string, string] {
  const L = (hex: string) => hexToLab(hex).L;
  const main = p.colors[0].hex;
  const rest = p.colors.slice(1);
  const second = [...rest].sort((a, b) => Math.abs(L(b.hex) - L(main)) - Math.abs(L(a.hex) - L(main)))[0].hex;
  const accent = p.accent?.hex ?? rest.filter((c) => c.hex !== second).sort((a, b) => a.share - b.share)[0].hex;
  return [main, second, accent];
}

// Rooms offered as starting points in the checker, picked 2026-12-06 so no two look alike (from palettes.json):
// light airy (15), greys + navy (02), dark moody (26), rich warm wood (27), red holiday (24), blue accent (11),
// plum accent (16), cool greys (20), sage (10), pink accent (31), black marble (08), terracotta + olive (36)
const EXAMPLES: PaletteExample[] = ["15", "02", "26", "27", "24", "11", "16", "20", "10", "31", "08", "36"].map((n) => {
  const r = roomBy(n);
  const p = paletteOf(r.slug)!;
  return {
    slug: r.slug,
    label: r.title,
    image: r.roomImage,
    summary: paletteSummary(p),
    colors: trio(p),
    swatches: [...p.colors, ...(p.accent ? [p.accent] : [])].map(({ hex, share, name }) => ({ hex, share, name })),
  };
});

const COMPARE: { title: string; a: string; b: string; text: string }[] = [
  {
    title: "All warm neutrals vs. neutrals with one cool accent",
    a: "13",
    b: "02",
    text: "The guest room keeps every color in the same warm family, so nothing competes. The earth-tone bedroom adds one cool color, navy bedding, on top of greys and dark wood: a small, muted dose of a contrasting hue, which is how designers use contrast without losing calm.",
  },
  {
    title: "Light and airy vs. dark and moody",
    a: "15",
    b: "04",
    text: "The Japandi office is mostly cream with wood and a little olive, so it reads bright and open. The WFH desk is almost all dark: black, walnut and a deep sage wall. Its light-to-dark range is low, which is why it feels enclosed and cozy rather than crisp. Both work; they just do different jobs.",
  },
  {
    title: "Rich warm vs. soft warm",
    a: "03",
    b: "18",
    text: "Both rooms use the same warm beige-tan-wood family. The reading nook pushes saturation up (deeper tans and caramel), the Christmas corner keeps it softer. Same hues, different energy: saturation changes the mood more than the hue does.",
  },
];

const stats = (() => {
  const ps = rooms.map((r) => paletteOf(r.slug)).filter(Boolean) as PaletteData[];
  return {
    total: ps.length,
    warm: ps.filter((p) => p.temperature === "warm").length,
    related: ps.filter((p) => p.scheme === "related hues" || p.scheme === "neutral").length,
    muted: ps.filter((p) => p.saturation !== "rich").length,
  };
})();

const FAQ = [
  {
    q: "What makes a room color palette look good?",
    a: "Colors with related hues (close together on the color wheel), a clear range from light to dark, and mostly muted saturation. In studies of color pairs, people rate similar hues as the most harmonious, and lightness contrast makes a combination more preferred.",
  },
  {
    q: "What is the 60-30-10 rule?",
    a: "A designer's rule of thumb, not a scientific law: about 60% of the room in a main color (walls, rug, large furniture), 30% in a secondary color (textiles, wood, cabinets) and 10% in an accent (pillows, art, plants, metal).",
  },
  {
    q: "Do colors really change how you feel?",
    a: "Less reliably than popular color-psychology charts claim. The better-supported finding is about saturation and lightness: muted, light colors tend to feel calmer and saturated colors more energetic, whatever the hue. Effects also fade as people get used to a color, and preferences differ from person to person.",
  },
  {
    q: "Should paint undertones match?",
    a: "Yes. Pick whites, beiges and greys whose undertones lean the same way (warm, toward yellow or red, or cool, toward blue or green). Mixed undertones are the most common reason a neutral room looks slightly off.",
  },
];

const SOURCES: [string, string][] = [
  ["Schloss & Palmer (2011), Aesthetic response to color combinations: preference, harmony, and similarity", "https://link.springer.com/article/10.3758/s13414-010-0027-0"],
  ["Palmer & Schloss (2010), An ecological valence theory of human color preference (PNAS)", "https://pubmed.ncbi.nlm.nih.gov/20421475/"],
  ["Effects of interior colors on mood and preference: comparisons of two living rooms (2011)", "https://pubmed.ncbi.nlm.nih.gov/21667759/"],
  ["Color preferences in residence halls (2018)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6120989"],
  ["Behr: the 60-30-10 rule", "https://www.behr.com/colorfullybehr/tried-and-true-color-combinations/"],
  ["Homes & Gardens: what light reflectance value (LRV) means", "https://www.homesandgardens.com/interior-design/what-is-light-reflective-value"],
  ["Mental Health America: color psychology explained", "https://mhanational.org/resources/how-do-colors-in-my-home-change-my-mood-color-psychology-explained/"],
];

function Compare({ c }: { c: (typeof COMPARE)[number] }) {
  return (
    <div className="panel p-5">
      <h3 className="font-display text-xl text-ink">{c.title}</h3>
      <div className="mt-4 grid grid-cols-2 gap-4">
        {[c.a, c.b].map((n) => {
          const r = roomBy(n);
          const p = paletteOf(r.slug)!;
          return (
            <a key={n} href={`/room/${r.slug}/`} className="group block">
              <RoomImg src={r.roomImage} sizes="(min-width: 768px) 360px, 45vw" alt={r.title} loading="lazy" className="w-full aspect-[2/3] object-cover rounded-xl border border-line group-hover:opacity-90 transition-opacity" />
              <span className="block text-sm font-semibold text-ink mt-2 leading-snug">{r.title}</span>
              <div className="mt-2">
                <PaletteStrip p={p} compact />
              </div>
              <span className="block text-xs text-muted mt-1.5 leading-snug">{paletteSummary(p)}</span>
            </a>
          );
        })}
      </div>
      <p className="text-sm text-ink-2 mt-4 leading-relaxed">{c.text}</p>
    </div>
  );
}

export default function ColorPaletteGuide() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(ART)) }} />
      <Breadcrumbs trail={[["Decorating guides", "/guides/"], ["How to choose a room color palette", ART.path]]} />
      <a href="/guides/" className="text-sm text-muted hover:text-ink transition-colors">
        ← All guides
      </a>
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight mt-4 leading-[1.05]">
        How to choose a room color palette
      </h1>
      {/* Disclosure above the first affiliate link (site audit 2026-12-08) */}
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <p className="text-ink-2 mt-4 text-lg leading-relaxed">
        Why do some rooms look calm and finished while others look busy, with the same furniture? Mostly it is the
        palette. Here is what color research actually supports, what is designer rule of thumb, and how the palettes of
        our own rooms measure up.
      </p>

      <div className="mt-8">
        <PaletteChecker examples={EXAMPLES} products={colorMatches()} />
      </div>

      <h2 className="font-display text-3xl text-ink mt-10">The short version</h2>
      <ol className="mt-3 space-y-2 text-ink-2 leading-relaxed list-decimal pl-5">
        <li>Keep hues related: neighbors on the color wheel, or neutrals that share an undertone.</li>
        <li>Spread the lightness: light walls or rug, mid-tone textiles, a few dark pieces.</li>
        <li>Mute the colors for calm rooms; save saturated color for small accents.</li>
        <li>Split it roughly 60-30-10: main color, secondary color, accent.</li>
        <li>Check paint and fabric under your own bulbs: 2700K warm light shifts every color.</li>
      </ol>
      <SixtyThirtyTenBar />
      <Related path={ART.path} className="mt-4 text-ink-2 leading-relaxed" />
      <GuidePin path={ART.path} image={ART.image} title={ART.title} description={ART.description} />

      <h2 className="font-display text-3xl text-ink mt-12">What the research says</h2>
      <div className="mt-4 space-y-5 text-ink-2 leading-relaxed">
        <div>
          <h3 className="font-semibold text-ink">Similar hues look harmonious; lightness contrast adds appeal</h3>
          <p className="mt-1">
            In studies where people rated pairs of colors, combinations with similar hues were judged the most harmonious,
            and strongly contrasting hues were not rated as more harmonious, despite the old color-wheel idea that
            opposites go together. Contrast in lightness (one light, one dark) made combinations more liked.
            For a room: one color family, many shades of light and dark.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-ink">We like the colors of things we like</h3>
          <p className="mt-1">
            One well-known theory explains average color preferences by how people feel about objects of that color:
            clear sky and clean water, plants, wood. That is one reason nature-based palettes (linen, wood, sage, sky
            blue, terracotta) are so widely liked.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-ink">Saturation matters more than hue for mood</h3>
          <p className="mt-1">
            Claims like "blue is calming" are only partly supported. Room studies found cool colors rated more restful
            and spacious, but results depend on the person, familiarity with the color, and they fade over time as people
            adapt. The more consistent pattern is that muted, light colors feel calmer and saturated, deep colors feel
            more energetic, whatever the hue.
          </p>
        </div>
      </div>

      <GuideList
        title="Designer tools (rules of thumb, not science)"
        items={[
          "60-30-10: about 60% main color, 30% secondary, 10% accent. A starting point, not a law.",
          "Color wheel schemes: monochromatic (one hue, many shades), analogous (neighbors, e.g. beige, tan, terracotta), complementary accent (a small dose of the opposite hue, e.g. navy against warm wood).",
          "Undertones: warm neutrals lean yellow or red, cool ones lean blue or green. Keep them leaning the same way.",
          "LRV (light reflectance value, 0 to 100, printed on paint chips): above about 60 bounces light around a small or dark room; below about 20 absorbs it for a moody look.",
          "Light: the same paint looks warmer under 2700K bulbs and greyer in north light. See the lighting guide for bulb colors.",
        ]}
      />

      <h2 className="font-display text-3xl text-ink mt-12">Our rooms, measured</h2>
      <p className="text-ink-2 mt-2 leading-relaxed">
        We measured the colors in every room photo (the whole frame, including floor and windows). {stats.related} of{" "}
        {stats.total} rooms use related hues or neutrals, {stats.warm} lean warm, and {stats.muted} keep saturation muted or
        soft: the same patterns the research points to. Three comparisons:
      </p>
      <div className="mt-6 space-y-6">
        {COMPARE.map((c) => (
          <Compare key={c.title} c={c} />
        ))}
      </div>

      <h2 className="font-display text-3xl text-ink mt-12">Every room's palette</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {rooms.map((r) => {
          const p = paletteOf(r.slug);
          if (!p) return null;
          return (
            <a key={r.slug} href={`/room/${r.slug}/`} className="flex gap-3 rounded-xl border border-line bg-surface p-3 hover:border-muted transition-colors">
              <RoomImg src={r.roomImage} sizes="64px" alt="" loading="lazy" className="w-16 aspect-[2/3] object-cover rounded-lg shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink leading-snug">{r.title}</span>
                <span className="block mt-2">
                  <PaletteStrip p={p} compact />
                </span>
                <span className="block text-xs text-muted mt-1.5 leading-snug">{paletteSummary(p)}</span>
              </span>
            </a>
          );
        })}
      </div>

      <GuideFaq items={FAQ} />

      <h2 className="font-display text-2xl text-ink mt-12">Sources</h2>
      <ul className="mt-3 space-y-1.5 text-sm list-disc pl-5">
        {SOURCES.map(([t, u]) => (
          <li key={u}>
            <a href={u} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline underline-offset-2 hover:text-ink">
              {t}
            </a>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted mt-3 leading-relaxed">
        Room palettes are measured automatically from our AI-styled room photos (k-means clustering in CIELAB color space), so
        they describe the photo, not paint codes.
      </p>

      <GuideMore current="/guides/color-palette/" />
      <GuideDisclosure updated="November 29, 2026" />
    </article>
  );
}
