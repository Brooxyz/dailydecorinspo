import type { Metadata } from "next";
import { GuidePin } from "@/components/GuidePin";
import { EmailSignup } from "@/components/EmailSignup";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { LightCalculator } from "@/components/LightCalculator";
import { MatchList } from "@/components/MatchList";
import { lightMatches } from "@/lib/matches";
import { GuideDisclosure, GuideFaq, GuideList, GuideRooms, SizeTable, GuideMore, GuideSources, type GuideSource } from "@/components/GuideParts";
import { PendantDiningDiagram, IslandDiagram, LayersDiagram, BulbColorBar } from "@/components/GuideDiagrams";

const SOURCES: GuideSource[] = [
  { title: "Visual Comfort, How to Pick the Right Chandelier Size", url: "https://www.visualcomfort.com/inspiration/how-to-pick-the-right-chandelier-size-for-your-room/", says: "one-half to two-thirds of the table width, hung 30 to 36 inches above the table." },
  { title: "U.S. Department of Energy, Purchasing Energy-Efficient Light Bulbs", url: "https://www.energy.gov/cmei/femp/purchasing-energy-efficient-light-bulbs", says: "2,700 K is the warm light listed for homes; 3,000 K is a little less warm." },
];

const ART = {
  path: "/guides/lighting/",
  title: "Light Fixture Size & Height Guide",
  description: "Chandeliers, island pendants, ceiling lights and bulb colors.",
  image: "/images/guides/lighting-pin.jpg",
  published: "2026-11-29",
  modified: "2026-12-23",
  sources: SOURCES,
};

export const metadata: Metadata = {
  title: "What Size Light Fixture Do I Need? Room Size Chart, Chandeliers & Pendants — Daily Decor Inspo",
  description:
    "Ceiling light size by room, chandelier and pendant width, hanging height over tables and islands, and the right bulb color for each room.",
  ...articleMeta(ART),
};

const BULBS: { k: string; look: string; use: string }[] = [
  { k: "2700K", look: "Warm white, like a classic incandescent", use: "Living rooms, bedrooms, dining rooms, reading lamps" },
  { k: "3000K", look: "Soft white, a little crisper", use: "Kitchens, bathrooms, entries" },
  { k: "4000K", look: "Neutral, bright", use: "Desks, laundry rooms, garages, closets" },
  { k: "5000K+", look: "Cool, bluish daylight", use: "Workshops; too harsh for living spaces" },
];

// Ceiling light by room size (2026-12-22, Search Console: "what size light fixture for bedroom", "ceiling light size
// guide"). Same rule as LightCalculator: length + width in feet = fixture width in inches.
const ROOM_ROWS = ([[8, 10, "Small bedroom, home office"], [10, 12, "Bedroom, kitchen"], [12, 12, "Bedroom, dining room"], [12, 14, "Bedroom, living room"], [14, 16, "Primary bedroom"], [16, 20, "Large living room"]] as const).map(
  ([w, l, use]): [string, string?][] => [
    [`${w} x ${l} ft`, `${(w * 0.3048).toFixed(1)} x ${(l * 0.3048).toFixed(1)} m`],
    [`${w + l} in`, `${Math.round((w + l) * 2.54)} cm`],
    [use],
  ],
);

const FAQ = [
  {
    q: "What size light fixture do I need for a bedroom?",
    a: "Add the bedroom's length and width in feet and use the total in inches. A 10 x 12-foot (3 x 3.7 m) bedroom takes a fixture about 22 inches (56 cm) wide, a 12 x 12-foot (3.7 x 3.7 m) bedroom about 24 inches (61 cm). With an 8-foot (2.4 m) ceiling choose a flush or semi-flush mount.",
  },
  {
    q: "How big should a chandelier be over a dining table?",
    a: "Half to two-thirds of the table's width. A 40-inch-wide table takes a fixture about 20 to 27 inches (51-69 cm) across.",
  },
  {
    q: "How high should a chandelier hang over a table?",
    a: "The bottom of the fixture 30 to 36 inches (76-91 cm) above the tabletop with an 8-foot (2.4 m) ceiling; add about 3 inches (8 cm) for every extra foot of ceiling height.",
  },
  {
    q: "How many pendants over a kitchen island?",
    a: "Usually two for islands up to about 9 feet (2.7 m) and three for longer ones, hung 30 to 36 inches (76-91 cm) above the counter with at least 6 inches (15 cm) between the shades and the island ends.",
  },
  {
    q: "What size ceiling light for a room?",
    a: "Add the room's length and width in feet; the total is roughly the fixture width in inches. A 12 x 14-foot (3.7 x 4.3 m) room takes a fixture about 26 inches (66 cm) wide.",
  },
  {
    q: "What color light bulb is best for a living room?",
    a: "2700K (warm white) for living rooms, bedrooms and dining rooms; 3000K for kitchens and bathrooms. Keep one color temperature per room so the light looks even.",
  },
];

export default function LightingGuide() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(ART)) }} />
      <a href="/guides/" className="text-sm text-muted hover:text-ink transition-colors">
        ← All guides
      </a>
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight mt-4 leading-[1.05]">
        Light fixture size and height, without guessing
      </h1>
      {/* Disclosure above the first affiliate link (site audit 2026-12-08) */}
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <p className="text-ink-2 mt-4 text-lg leading-relaxed">
        Add the room&apos;s length and width in feet: the total is about how wide the light fixture should be in inches.
        Over a dining table, pick one half to two-thirds of the table&apos;s width and hang it 30 to 36 inches above the
        top. Bulb colors for each room are further down.
      </p>

      <div className="mt-8">
        <LightCalculator />
        <div className="mt-6"><EmailSignup compact /></div>
        <MatchList title="Lamps and fixtures from our rooms" note="Check the fixture width and cord length on each listing against the numbers above." items={lightMatches()} />
      </div>

      <GuidePin path={ART.path} image={ART.image} title={ART.title} description={ART.description} />
      <h2 id="ceiling-light-size" className="font-display text-3xl text-ink mt-10 scroll-mt-24">Ceiling light size by room</h2>
      <p className="text-ink-2 mt-3 leading-relaxed">
        Room length plus width in feet gives the fixture width in inches. It is a starting point: lamps let you go a size
        smaller. Keep at least 7 feet (2.1 m) clear under a fixture people walk beneath.
      </p>
      <SizeTable head={["Room", "Fixture width", "Typical room"]} rows={ROOM_ROWS} />

      <GuideList
        title="Over a dining table"
        figure={<PendantDiningDiagram />}
        items={[
          "Fixture width: half to two-thirds of the table's width.",
          "Bottom of the fixture 30 to 36 inches (76-91 cm) above the table (with an 8-foot or 2.4 m ceiling); add 3 inches (8 cm) per extra foot.",
          "Long table? Use two smaller fixtures or one linear fixture about two-thirds of the table's length.",
        ]}
      />
      <GuideList
        title="Kitchen island"
        figure={<IslandDiagram />}
        items={[
          "Two pendants for most islands, three for islands over about 9 feet.",
          "30 to 36 inches (76-91 cm) from the counter to the bottom of the shade.",
          "At least 6 inches (15 cm) between each end of the island and the nearest shade.",
        ]}
      />
      <GuideList
        title="Lamps and layers"
        figure={<LayersDiagram />}
        items={[
          "Every room needs three kinds of light: ceiling or ambient, task (reading, cooking, desk) and accent (lamps, sconces, string lights).",
          "Table lamp next to a sofa or bed: the bottom of the shade at about eye level when seated, so you see light, not the bulb.",
          "Put lamps on dimmers or smart plugs: one switch for the whole evening look.",
        ]}
      />

      <h2 className="font-display text-3xl text-ink mt-10">Bulb color by room</h2>
      <BulbColorBar />
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-surface-2 text-left text-ink">
            <tr>
              <th className="p-3 font-semibold">Color</th>
              <th className="p-3 font-semibold">Looks like</th>
              <th className="p-3 font-semibold">Use it in</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-ink-2">
            {BULBS.map((b) => (
              <tr key={b.k}>
                <td className="p-3 font-semibold text-ink whitespace-nowrap">{b.k}</td>
                <td className="p-3">{b.look}</td>
                <td className="p-3">{b.use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-ink-2 mt-3 leading-relaxed">
        Look for CRI 90 or higher on the box: colors of wood, fabric and skin look natural instead of flat.
      </p>

      <GuideRooms
        match={/(lamp|pendant|sconce|string lights|light bar|lantern)/i}
        exclude={/duvet|vanity mirror/i}
        intro="Each room lists the exact lamp or fixture we used."
      />
      <GuideFaq items={FAQ} />
      <GuideSources items={SOURCES} />
      <GuideMore current="/guides/lighting/" />
      <GuideDisclosure updated="December 23, 2026" />
    </article>
  );
}
