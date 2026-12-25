import type { Metadata } from "next";
import { ProductImg, RoomImg } from "@/components/RoomImg";
import { SOCIALS } from "@/components/SocialIcons";
import type { Product } from "@/components/ProductCard";
import { roomsData } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "About Daily Decor Inspo",
  description:
    "Daily Decor Inspo shows AI-styled room ideas where each linked piece goes to its exact listing, almost always on Amazon, checked by hand.",
  alternates: { canonical: "/about/" },
};

// Rooms that fit any time of the year: the first one is the big photo and the example in the steps
const ROOMS = ["cozy-boucle-reading-nook-03", "warm-farmhouse-entryway-09", "warm-cafe-dining-nook-12"];

const WHAT: Record<(typeof SOCIALS)[number]["name"], string> = {
  Pinterest: "Room ideas and size guides to save to your boards",
  Instagram: "Short room tours and stories",
  YouTube: "Short room tours, piece by piece",
  Facebook: "Room tours and new rooms",
  TikTok: "Short room videos",
  Threads: "Decor questions and quick ideas",
};

const START = [
  { href: "/room-planner/", label: "Room planner", text: "Lay out your own room with real pieces, to scale" },
  { href: "/gifts/", label: "Gift guides", text: "Ideas by person, or a short quiz" },
  { href: "/guides/", label: "Size guides", text: "Rug, curtain, wall art and light sizes" },
  { href: "/fixes/", label: "Fixes", text: "No-drill and small-space fixes for renters" },
  { href: "/quiz/", label: "Style quiz", text: "A few questions, then rooms in your style" },
];

const link = "underline underline-offset-4 decoration-line-strong text-ink hover:decoration-ink";
const h2 = "font-display text-2xl sm:text-3xl text-ink";

export default function AboutPage() {
  const rooms = ROOMS.map((slug) => roomsData.rooms.find((r) => r.slug === slug)).filter((r) => r !== undefined);
  const room = rooms[0] ?? roomsData.rooms[0];
  const pieces = room.products as Product[];
  return (
    <div className="max-w-6xl page-wrap mx-auto px-4 pt-6 sm:pt-12 pb-6">
      <div className="grid gap-x-14 gap-y-6 lg:grid-cols-[1fr_26rem] lg:items-center">
        <div>
          <h1 className="font-display text-[1.9rem] leading-tight sm:text-5xl text-ink max-w-[34rem]">Daily Decor Inspo styles rooms you can shop</h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-ink-2 max-w-[34rem]">
            Each piece listed with a room links to its exact listing: on Amazon, except the handmade marble sinks from our own Etsy shop.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="/#rooms" className="grid place-items-center min-h-12 px-5 sm:px-6 rounded-btn bg-ink text-canvas font-semibold hover:bg-ink-2 transition-colors">Browse the rooms</a>
            <a href="/finds/" className="grid place-items-center min-h-12 px-5 sm:px-6 rounded-btn border border-ink text-ink font-semibold hover:bg-surface-2 transition-colors">Shop by piece</a>
          </div>
          <ul className="mt-3 -ml-3 flex" aria-label="Our profiles">
            {SOCIALS.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name} className="grid place-items-center w-11 h-11 text-ink hover:text-ink-2 [&_svg]:w-[1.35rem] [&_svg]:h-[1.35rem]">
                  <s.Icon />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-ink-2">
            <strong className="text-ink">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.
          </p>
        </div>
        <a href={`/room/${room.slug}/`} className="block max-sm:-mx-4 overflow-hidden bg-surface-2">
          <RoomImg src={room.roomImage} sizes="(min-width: 1024px) 416px, 100vw" alt={room.title} width={1000} height={1500} fetchPriority="high" className="w-full aspect-[4/5] object-cover" />
        </a>
      </div>

      <section className="mt-14 sm:mt-20" aria-labelledby="follow">
        <h2 id="follow" className={h2}>Find us here</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SOCIALS.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="panel h-full flex items-center gap-4 px-5 py-4 text-ink [&_svg]:w-7 [&_svg]:h-7 [&_svg]:shrink-0">
                <s.Icon />
                <span>
                  <span className="block font-display text-xl">{s.name}</span>
                  <span className="block text-sm text-ink-2 leading-snug">{WHAT[s.name]}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 sm:mt-20" aria-labelledby="how">
        <h2 id="how" className={h2}>How it works</h2>
        <ol className="mt-5 grid gap-x-8 gap-y-10 md:grid-cols-3">
          <li>
            <a href="/#rooms" className="grid grid-cols-3 gap-1 aspect-[4/3]" aria-label="See all rooms">
              {rooms.map((r) => (
                <span key={r.slug} className="relative">
                  <RoomImg src={r.roomImage} sizes="(min-width: 768px) 130px, 33vw" alt="" width={400} height={600} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                </span>
              ))}
            </a>
            <h3 className="mt-4 font-semibold text-lg text-ink">1. Pick a room</h3>
            <p className="mt-1 text-ink-2 leading-relaxed">Browse by room, or by the piece you are looking for.</p>
          </li>
          <li>
            <a href={`/room/${room.slug}/`} className="relative block aspect-[4/3] overflow-hidden" aria-label="See this room with its numbers">
              {/* the middle half of the 2:3 photo, so a spot at y% sits at (y - 25) * 2 */}
              <RoomImg src={room.roomImage} sizes="(min-width: 768px) 400px, 100vw" alt="" width={1000} height={1500} loading="lazy" className="w-full h-full object-cover" />
              {pieces.filter((p) => p.hotspot && p.hotspot.y > 30 && p.hotspot.y < 70).map((p) => (
                <span key={p.number} className="piece-no absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-sm ring-2 ring-white" style={{ left: `${p.hotspot!.x}%`, top: `${(p.hotspot!.y - 25) * 2}%` }}>{p.number}</span>
              ))}
            </a>
            <h3 className="mt-4 font-semibold text-lg text-ink">2. Tap a number</h3>
            <p className="mt-1 text-ink-2 leading-relaxed">Each number on the photo is one piece. Tap it to see what it is.</p>
          </li>
          <li>
            <a href={`/room/${room.slug}/#shop-items`} className="grid grid-cols-3 aspect-[4/3] bg-well" aria-label="See the pieces of this room">
              {pieces.slice(0, 6).map((p) => (
                <span key={p.number} className="relative">
                  <ProductImg src={p.image} sizes="(min-width: 768px) 130px, 33vw" alt="" width={400} height={400} loading="lazy" className="absolute inset-0 w-full h-full object-contain p-2 mix-blend-multiply" />
                  <span className="piece-no absolute left-2 top-2 w-6 h-6 text-xs">{p.number}</span>
                </span>
              ))}
            </a>
            <h3 className="mt-4 font-semibold text-lg text-ink">3. Open the exact listing</h3>
            <p className="mt-1 text-ink-2 leading-relaxed">Same color, same size. Add one piece or the whole room to your Amazon cart.</p>
          </li>
        </ol>
      </section>

      <section className="mt-14 sm:mt-20" aria-labelledby="start">
        <h2 id="start" className={h2}>Where to start</h2>
        <ul className="mt-4 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {START.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="group block py-3">
                <span className={`text-lg font-semibold ${link}`}>{l.label}</span>
                <span className="mt-1 block text-ink-2">{l.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 sm:mt-20" aria-labelledby="facts">
        <h2 id="facts" className={h2}>Good to know</h2>
        <dl className="mt-5 grid gap-x-14 gap-y-7 md:grid-cols-2 leading-relaxed text-ink-2 [&_dt]:font-semibold [&_dt]:text-ink [&_dt]:text-lg [&_dd]:mt-1 [&_dd]:max-w-[36rem]">
          <div>
            <dt>How pieces are chosen</dt>
            <dd>
              We choose each piece for the room and check the exact color and size by hand before it goes live. Each
              piece is shown on a plain white background so it is easy to compare; the Amazon listing has the
              seller&apos;s own photos and today&apos;s price and availability.
            </dd>
          </div>
          <div>
            <dt>What AI is used for</dt>
            <dd>
              The room photos are AI-styled scenes meant to show how the pieces look together, and the white-background
              product images are our own AI renders of each piece. The products themselves are real listings.
            </dd>
          </div>
          <div>
            <dt>How the site earns</dt>
            <dd>
              We are an Amazon Associate: if you buy after tapping a link, Amazon pays us a small commission at no extra
              cost to you. Every page carries the #ad line, and nobody pays to be placed in a room. Details are on the{" "}
              <a href="/disclosure/" className={link}>affiliate disclosure</a> page.
            </dd>
          </div>
          <div>
            <dt>Contact</dt>
            <dd>
              Found a wrong link or a piece that is out of stock? Write to{" "}
              <a href="mailto:dailydecorinspo@gmail.com" className={link}>dailydecorinspo@gmail.com</a>.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
