import type { Metadata } from "next";
import { RoomPlanner } from "@/components/RoomPlanner";
import { SITE_URL } from "@/lib/site";

const SITE_NAME = "Daily Decor Inspo";
// Free room planner, all in the visitor's browser: nothing about their home is sent to us (rule 2026-12-24).
const title = "Free Room Planner: Furniture Layout for Your Exact Room";
const description = "Plan a living room, bedroom, dining room, home office or studio. Set its size and doors, get a layout that fits, then shuffle colors and real pieces. No sign-up.";
const path = "/room-planner/";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: path },
  openGraph: { type: "website", siteName: SITE_NAME, url: path, title, description, images: [{ url: "/images/og-default.jpg", width: 1200, height: 630, alt: "Styled rooms with linked Amazon products" }] },
};

const RULES: [string, string][] = [
  ["Doors come first", "No furniture stands where a door swings, and every big piece can be reached on a path at least 24 in wide."],
  ["Couch and TV face each other", "The TV goes 7 to 11 ft from the couch when the room allows it, and not in front of a window if another wall is free."],
  ["Coffee table within reach", "16 in from the seat: close enough for a cup, wide enough for legs."],
  ["Beds you can get into", "A queen bed gets about 2 ft of free floor on both sides, a twin on one side. A dresser gets 30 in in front, so the drawers open."],
  ["Chairs that can move", "About 30 in around a dining table, and 34 in behind a desk, so people can sit down and get up."],
  ["The rug holds the seats together", "It runs under the front of the couch, or under the lower part of the bed. Under a dining table it reaches about 2 ft past the edge, so chairs stay on it."],
  ["Doors and windows keep their own wall", "They never cover each other. A door can open into the room or outward, and then the floor behind it is free."],
  ["Pieces that go together", "Each color has hand-picked sets, so the big pieces, rug, wood and metal suit each other. They are picked to fit the sizes in your plan."],
  ["You have the last word", "Turn a chair to any angle, stretch a couch, lock what you like. It only tells you when something is in the way."],
];

export default function RoomPlannerPage() {
  const ld = {
    "@context": "https://schema.org", "@type": "WebApplication", name: "Room Planner", url: `${SITE_URL}${path}`, description,
    applicationCategory: "DesignApplication", operatingSystem: "Any", isAccessibleForFree: true,
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };
  return (
    <section className="max-w-6xl page-wrap mx-auto px-4 py-5 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1 className="font-display text-[1.7rem] sm:text-5xl font-medium text-ink tracking-tight leading-tight">Room planner</h1>
      <p className="mt-1.5 mb-3 text-[0.95rem] sm:mt-3 sm:mb-6 max-w-[38rem] sm:text-lg leading-relaxed text-ink-2">Pick a room, set its size and doors. It fills the room with real pieces. You change the rest.</p>
      <RoomPlanner />
      <h2 className="mt-16 font-display text-2xl sm:text-3xl text-ink">How it decides</h2>
      <dl className="mt-5 grid gap-x-12 gap-y-6 sm:grid-cols-2">
        {RULES.map(([a, b]) => <div key={a}><dt className="font-medium text-ink">{a}</dt><dd className="mt-1 text-ink-2 leading-relaxed">{b}</dd></div>)}
      </dl>
      <p className="mt-8 max-w-[36rem] text-ink-2 leading-relaxed">
        It is a plan from above, so check heights yourself: window sills, sloped ceilings and outlets are not in it. Measure the door and the hallway too before you order anything big.
        Every room type keeps its own plan. Your rooms stay in this browser. One is only in a link if you copy it.
      </p>
      <p className="mt-4 text-ink-2">
        One size at a time: <a className="underline underline-offset-2 text-ink" href="/guides/rug-size/">rug size</a>, <a className="underline underline-offset-2 text-ink" href="/guides/curtain-size/">curtain size</a>, <a className="underline underline-offset-2 text-ink" href="/guides/hang-art/">art height</a>.
      </p>
    </section>
  );
}
