import type { Metadata } from "next";
import { GuidePin } from "@/components/GuidePin";
import { EmailSignup } from "@/components/EmailSignup";
import { articleMeta, articleJsonLd } from "@/lib/article";
import { BUILD_YEAR } from "@/lib/seoTitle";
import roomsData from "@/data/rooms.json";
import { RugCalculator } from "@/components/RugCalculator";
import { GuideList, GuideMore, GuideSources, type GuideSource } from "@/components/GuideParts";
import { RugGripTip } from "@/components/RugGripTip";
import { rugMatches } from "@/lib/matches";
import { priceTier } from "@/lib/price";
import { RugLivingDiagram, RugScaleDiagram, RugBedroomDiagram, RugDiningDiagram, RunnerDiagram } from "@/components/GuideDiagrams";
import { RoomImg } from "@/components/RoomImg";

const SOURCES: GuideSource[] = [
  { title: "Houzz, 11 Area Rug Rules and How to Break Them", url: "https://www.houzz.com/magazine/11-area-rug-rules-and-how-to-break-them-stsetivw-vs~222609", says: "front legs of the seating on the rug, and about 18 inches of bare floor to the walls, or about 8 inches in a small room." },
  { title: "Ruggable, Rug Under Dining Table Size Guide", url: "https://ruggable.com/blogs/rug-under-dining-table-size-guide", says: "at least 24 inches of rug past the table on every side." },
];

const ART = {
  path: "/guides/rug-size/",
  title: "Rug Size Guide + Calculator",
  description: "Living room, bedroom, dining and hallway rug sizes in one place.",
  image: "/images/guides/rug-size-pin.jpg",
  published: "2026-11-29",
  modified: "2026-12-23",
  sources: SOURCES,
};

export const metadata: Metadata = {
  title: `What Size Rug Do I Need? Living Room, Bedroom & Dining Rug Size Guide (${BUILD_YEAR}) — Daily Decor Inspo`,
  description:
    "Rug sizes for living rooms, bedrooms, dining rooms and hallways, plus what 2x4, 2x6, 4x6 and 5x8 rugs measure in inches and cm. Chart and free calculator.",
  ...articleMeta(ART),
};

const CHART: { space: string; size: string; rule: string }[] = [
  { space: "Small living room / apartment", size: "5' x 8' (152 x 244 cm) or 6' x 9' (183 x 274 cm)", rule: "Front legs of sofa and chairs on the rug" },
  { space: "Most living rooms", size: "8' x 10' (244 x 305 cm)", rule: "Front legs on, 12-18 in (30-46 cm) of floor to the walls" },
  { space: "Large or open-plan living room", size: "9' x 12' (274 x 366 cm) or 10' x 14' (305 x 427 cm)", rule: "All seating fully on the rug" },
  { space: "Twin bed", size: "5' x 8' (152 x 244 cm)", rule: "Sideways under the lower two-thirds of the bed" },
  { space: "Full bed", size: "6' x 9' (183 x 274 cm)", rule: "About 2 ft (60 cm) of rug on each side" },
  { space: "Queen bed", size: "8' x 10' (244 x 305 cm)", rule: "About 30 in (76 cm) of rug on each side" },
  { space: "King bed", size: "9' x 12' (274 x 366 cm)", rule: "Nightstands can sit off the rug" },
  { space: "Dining table for 4", size: "8' round (244 cm) or 8' x 8' (244 x 244 cm)", rule: "Table + 24 in (61 cm) on every side" },
  { space: "Dining table for 6", size: "8' x 10' (244 x 305 cm)", rule: "Chairs stay on the rug when pulled out" },
  { space: "Hallway or entry", size: "2'-3' (60-90 cm) wide runner", rule: "8-12 in (20-30 cm) narrower than the hall, 1-2 ft (30-60 cm) shorter" },
];

// Rug sizes by name (2026-12-22): Search Console shows this page for "2x4 rug size", "2x6 rug size", "4x6 rug in cm",
// "4x6 vs 5x8 rug", which the page did not answer before.
const SIZES: { size: string; inches: string; cm: string; fits: string }[] = [
  { size: "2x3", inches: "24 x 36 in", cm: "61 x 91 cm", fits: "Inside a front door, in front of a sink" },
  { size: "2x4", inches: "24 x 48 in", cm: "61 x 122 cm", fits: "Kitchen sink, double vanity, laundry machines" },
  { size: "2x6", inches: "24 x 72 in", cm: "61 x 183 cm", fits: "Short hallway, galley kitchen, open side of a bed" },
  { size: "2x8", inches: "24 x 96 in", cm: "61 x 244 cm", fits: "Longer hallway or galley kitchen" },
  { size: "3x5", inches: "36 x 60 in", cm: "91 x 152 cm", fits: "Entryway, small home office, foot of a twin bed" },
  { size: "4x6", inches: "48 x 72 in", cm: "122 x 183 cm", fits: "Reading nook, entryway, foot of a bed, loveseat with a small table" },
  { size: "5x8", inches: "60 x 96 in", cm: "152 x 244 cm", fits: "Small living room, twin bed" },
  { size: "6x9", inches: "72 x 108 in", cm: "183 x 274 cm", fits: "Apartment living room, full bed" },
  { size: "8x10", inches: "96 x 120 in", cm: "244 x 305 cm", fits: "Most living rooms, queen bed, table for 6" },
  { size: "9x12", inches: "108 x 144 in", cm: "274 x 366 cm", fits: "Large living room, king bed" },
];

const roomHref = (n: number) => `/room/${roomsData.rooms.find((r) => r.slug.endsWith(`-${String(n).padStart(2, "0")}`))?.slug}/`;

const FAQ = [
  {
    q: "What size rug do I need for my living room?",
    a: "For most living rooms an 8' x 10' (244 x 305 cm) rug works: it is big enough for the front legs of the sofa and chairs and still leaves 12 to 18 inches (30-46 cm) of floor around the edges. Use 5' x 8' (152 x 244 cm) or 6' x 9' (183 x 274 cm) in a small apartment and 9' x 12' (274 x 366 cm) in a large room.",
  },
  {
    q: "What size rug goes under a queen bed?",
    a: "An 8' x 10' (244 x 305 cm) rug, turned sideways and placed under the lower two-thirds of the bed, so about 30 inches (76 cm) of rug shows on each side.",
  },
  {
    q: "How big should a dining room rug be?",
    a: "At least 24 inches (61 cm) bigger than the table on every side, so chairs stay on the rug when someone pulls one out. A 72 x 40 inch (183 x 102 cm) table needs about 8' x 10' (244 x 305 cm).",
  },
  {
    q: "How much floor should show around a rug?",
    a: "12 to 18 inches (30-46 cm) in most rooms; in a small room 8 to 12 inches (20-30 cm) is fine. A rug that touches the walls looks like wall-to-wall carpet that does not fit.",
  },
  {
    q: "How big is a 4x6 rug?",
    a: "A 4x6 rug measures about 48 x 72 inches (4 x 6 feet), or 122 x 183 cm, and covers 24 square feet. That is shorter than most sofas, so it suits a reading nook, an entryway or the foot of a bed better than a full seating area.",
  },
  {
    q: "4x6 vs 5x8 rug: which one should I buy?",
    a: "Buy the 5x8 for a small living room or a twin bed: it covers 40 square feet against 24, so the front legs of a sofa can sit on it. Buy the 4x6 for one chair, an entryway, a loveseat with a small table, or to layer on top of a larger rug.",
  },
  {
    q: "What are 2x4 and 2x6 rugs used for?",
    a: "A 2x4 rug (24 x 48 inches, 61 x 122 cm) fits in front of a kitchen sink, a double vanity or the laundry machines. A 2x6 (24 x 72 inches, 61 x 183 cm) is a short runner for a hallway, a galley kitchen or the open side of a bed.",
  },
];

// Rooms on the site that use a floor rug or runner (bath mats excluded)
const RUG_ROOMS = roomsData.rooms
  .map((r) => ({ room: r, rug: r.products.find((p) => /\b(rug|runner)\b/i.test(p.name) && !/bath mat/i.test(p.name)) }))
  .filter((x): x is { room: (typeof roomsData.rooms)[number]; rug: (typeof roomsData.rooms)[number]["products"][number] } => Boolean(x.rug));

export default function RugSizeGuide() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <article className="max-w-3xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(ART)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="/guides/" className="text-sm text-muted hover:text-ink transition-colors">
        ← All guides
      </a>
      <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-tight mt-4 leading-[1.05]">
        What size rug do I need?
      </h1>
      {/* Disclosure above the first affiliate link (site audit 2026-12-08) */}
      <p className="mt-3 text-xs text-muted">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
      </p>
      <p className="text-ink-2 mt-4 text-lg leading-relaxed">
        {/* answer first: AI search quotes the opening line (reports-private/ai-search/2026-12-16-chatgpt-5-prompts.md) */}
        Most living rooms need an 8&apos; x 10&apos; rug, so the front legs of the sofa and chairs sit on it; a small
        living room takes a 5&apos; x 8&apos; or 6&apos; x 9&apos;. The most common mistake is a rug that is too small and floats
        in the middle of the floor. Measure the space, then use the chart or the calculator below.
      </p>

      <div className="mt-8">
        <RugCalculator rugs={rugMatches()} />
        <RugGripTip where="guide" />
        <div className="mt-6"><EmailSignup compact /></div>
      </div>

      <h2 className="font-display text-3xl text-ink mt-12">Rug size chart</h2>
      {/* Phones: stacked cards (no sideways scroll); sm and up: the real table */}
      <ul className="mt-4 space-y-3 sm:hidden" aria-label="Rug size chart">
        {CHART.map((c) => (
          <li key={c.space} className="rounded-2xl border border-line p-4 text-sm">
            <p className="font-semibold text-ink">{c.space}</p>
            <dl className="mt-2 space-y-1.5 text-ink-2">
              <div><dt className="inline font-semibold text-ink">Rug size: </dt><dd className="inline">{c.size}</dd></div>
              <div><dt className="inline font-semibold text-ink">Placement: </dt><dd className="inline">{c.rule}</dd></div>
            </dl>
          </li>
        ))}
      </ul>
      <div className="mt-4 hidden sm:block overflow-x-auto rounded-2xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-surface-2 text-left text-ink">
            <tr>
              <th className="p-3 font-semibold">Space</th>
              <th className="p-3 font-semibold">Rug size</th>
              <th className="p-3 font-semibold">Placement</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-ink-2">
            {CHART.map((c) => (
              <tr key={c.space}>
                <td className="p-3 text-ink">{c.space}</td>
                <td className="p-3 whitespace-nowrap font-semibold text-ink">{c.size}</td>
                <td className="p-3">{c.rule}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <GuidePin path={ART.path} image={ART.image} title={ART.title} description={ART.description} />

      <h2 id="rug-sizes" className="font-display text-3xl text-ink mt-12 scroll-mt-24">2x4, 2x6, 4x6 and 5x8 rugs: how big are they?</h2>
      <p className="text-ink-2 mt-3 leading-relaxed">
        Rug names are in feet, so a 4x6 rug is about 48 x 72 inches (122 x 183 cm). Real rugs often run an inch or two
        smaller or larger than the name, so check the exact measurements on the listing.
      </p>
      <div className="mt-4 max-w-md">
        <RugScaleDiagram />
      </div>
      <div className="mt-4 rounded-2xl border border-line overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-2 text-left text-ink">
            <tr>
              <th className="p-3 font-semibold">Size</th>
              <th className="p-3 font-semibold">Inches and cm</th>
              <th className="p-3 font-semibold">Good for</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-ink-2">
            {SIZES.map((s) => (
              <tr key={s.size}>
                <th scope="row" className="p-3 text-left align-top font-semibold text-ink">{s.size}</th>
                <td className="p-3 align-top whitespace-nowrap">
                  {s.inches}
                  <span className="block text-muted">{s.cm}</span>
                </td>
                <td className="p-3 align-top">{s.fits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-ink-2 mt-4 leading-relaxed">
        See them in a room: a <a href={roomHref(15)} className="underline text-ink">4x6 jute rug</a>, a{" "}
        <a href={roomHref(1)} className="underline text-ink">5x8 shag rug</a> and a{" "}
        <a href={roomHref(28)} className="underline text-ink">2x6 hallway runner</a>. By a door, pick a low pile so the
        door clears it.
      </p>

      <GuideList
        title="Living room"
        figure={<RugLivingDiagram />}
        items={[
          "Put at least the front legs of the sofa and every chair on the rug. That one rule fixes most layouts.",
          "Leave 12 to 18 inches (30-46 cm) of bare floor between the rug and the walls (8 to 12 inches, or 20-30 cm, in a small room).",
          "The rug should be at least as long as the sofa; about 6 inches (15 cm) extra on each end looks best.",
          "Mark the size on the floor with painter's tape before you buy. It takes two minutes and saves a return.",
        ]}
      />

      <GuideList
        title="Bedroom"
        figure={<RugBedroomDiagram />}
        items={[
          "Turn the rug sideways and slide it under the lower two-thirds of the bed, stopping just before the nightstands.",
          "Aim for 18 to 30 inches (46-76 cm) of rug on each side, so your feet land on it when you get up.",
          "Small room or bed against a wall? Two runners, one on each side, or a single runner on the open side work too.",
        ]}
      />

      <GuideList
        title="Dining room"
        figure={<RugDiningDiagram />}
        items={[
          "Add 24 inches (61 cm) to every side of the table (48 inches, or 122 cm, added to its length and width). Chairs then stay on the rug when pulled out.",
          "Match the shape: round rug under a round table, rectangle under a rectangle.",
          "Pick a low, flat weave. Chairs catch on shag and food is harder to clean out of it.",
        ]}
      />

      <GuideList
        title="Hallway, entry and kitchen"
        figure={<RunnerDiagram />}
        items={[
          "A runner should be 8 to 12 inches (20-30 cm) narrower than the hall, so floor shows on both sides.",
          "Keep it 1 to 2 feet shorter than the hall, and clear of doors that swing over it.",
          "Choose washable and non-slip for entries, kitchens and laundry rooms.",
        ]}
      />

      <h2 className="font-display text-3xl text-ink mt-10">Common mistakes</h2>
      <ul className="mt-3 space-y-2 text-ink-2 leading-relaxed list-disc pl-5">
        <li>A small rug floating in the middle of the seating area, touching no furniture.</li>
        <li>A rug that runs into the walls or under a door.</li>
        <li>A dining rug where the back chair legs fall off the edge.</li>
        <li>No rug pad: rugs slide, corners curl and the floor can scratch.</li>
      </ul>

      {RUG_ROOMS.length > 0 && (
        <>
          <h2 className="font-display text-3xl text-ink mt-12">See it in our rooms</h2>
          <p className="text-ink-2 mt-2">Each room lists the exact rug we used, with its size.</p>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {RUG_ROOMS.map(({ room, rug }) => (
              <a key={room.slug} href={`/room/${room.slug}/`} className="group block">
                <RoomImg
                  src={room.roomImage}
                  sizes="(min-width: 640px) 240px, 50vw"
                  alt={room.title}
                  loading="lazy"
                  className="w-full aspect-[2/3] object-cover rounded-xl border border-line group-hover:opacity-90 transition-opacity"
                />
                <span className="block text-sm font-semibold text-ink mt-2 leading-snug">{room.title}</span>
                <span className="block text-xs text-muted mt-0.5 leading-snug">
                  {rug.name} · {priceTier(rug.priceRange)}
                </span>
              </a>
            ))}
          </div>
        </>
      )}

      <h2 className="font-display text-3xl text-ink mt-12">Quick answers</h2>
      <div className="mt-4 space-y-5">
        {FAQ.map((f) => (
          <div key={f.q}>
            <h3 className="font-semibold text-ink">{f.q}</h3>
            <p className="text-ink-2 mt-1 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>

      <GuideSources items={SOURCES} />
      <GuideMore current="/guides/rug-size/" />
      <p className="mt-12 rounded-2xl border border-line p-5 text-xs text-muted leading-relaxed">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases. Room photos
        are AI-styled; the products in them are real Amazon listings. Sizes here are common design rules of thumb, so
        measure your own space before you buy. Updated December 23, 2026.
      </p>
    </article>
  );
}
