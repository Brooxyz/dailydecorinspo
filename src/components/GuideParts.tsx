import type { ReactNode } from "react";
import { roomsData } from "@/lib/catalog";
import { priceLabel } from "@/lib/price";
import { RoomImg } from "@/components/RoomImg";

type Room = (typeof roomsData.rooms)[number];

/** Rooms on the site whose products match `match` (and not `exclude`), with the first matching product. */
export function GuideRooms({ match, exclude, intro }: { match: RegExp; exclude?: RegExp; intro: string }) {
  const rows = roomsData.rooms
    .map((room: Room) => ({ room, item: room.products.find((p) => match.test(p.name) && !(exclude && exclude.test(p.name))) }))
    .filter((x) => x.item);
  if (!rows.length) return null;
  return (
    <>
      <h2 className="font-display text-3xl text-ink mt-12">See it in our rooms</h2>
      <p className="text-ink-2 mt-2">{intro}</p>
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
        {rows.map(({ room, item }) => (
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
              {item!.name} · {priceLabel(item!)}
            </span>
          </a>
        ))}
      </div>
    </>
  );
}

/** Small measurement table (3 columns fit a 360 px phone). Each cell: main text, optional second line in cm. */
/** `wrap`: long cells may break, otherwise the last column is cut off on phones */
export function SizeTable({ head, rows, wrap = false }: { head: string[]; rows: [string, string?][][]; wrap?: boolean }) {
  return (
    <div className="mt-4 rounded-2xl border border-line overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-surface-2 text-left text-ink">
          <tr>{head.map((h) => <th key={h} className="p-3 font-semibold align-top">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line text-ink-2">
          {rows.map((r) => (
            <tr key={r[0][0]}>
              {r.map(([main, sub], i) => (
                <td key={i} className={`p-3 align-top ${i < 2 && !wrap ? "whitespace-nowrap" : ""} ${i === 0 ? "font-semibold text-ink" : ""}`}>
                  {main}
                  {sub && <span className="block font-normal text-muted">{sub}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function GuideFaq({ items }: { items: { q: string; a: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h2 className="font-display text-3xl text-ink mt-12">Quick answers</h2>
      <div className="mt-4 space-y-5">
        {items.map((f) => (
          <div key={f.q}>
            <h3 className="font-semibold text-ink">{f.q}</h3>
            <p className="text-ink-2 mt-1 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>
    </>
  );
}

/** Free printable (public/printables/room-planner.pdf, made by scripts/make-printable.mjs) */
export function PrintableCard() {
  return (
    <section className="mt-10 panel p-5 sm:p-6" aria-labelledby="printable-title">
      <div className="grid gap-5 sm:grid-cols-[minmax(0,15rem)_1fr] items-start">
        <a href="/printables/room-planner.pdf" download className="block" tabIndex={-1} aria-hidden="true">
          <img
            src="/printables/room-planner-preview.jpg"
            alt=""
            width={616}
            height={388}
            loading="lazy"
            className="w-full h-auto rounded-lg border border-line shadow-sm"
          />
        </a>
        <div>
          <h2 id="printable-title" className="font-display text-2xl text-ink leading-snug">Free printable room planner</h2>
          <p className="text-sm text-ink-2 mt-2 leading-relaxed">
            A two-page sheet to fill in by hand before you shop, so you buy the right sizes the first time.
            Rather do it on screen? Use the <a href="/room-planner/" className="text-ink underline underline-offset-2">room planner</a>.
            It is just for you: nothing to send back or upload.
          </p>
          <ol className="mt-3 space-y-1.5 text-sm text-ink-2 list-decimal pl-5">
            <li>Print it (US Letter or A4).</li>
            <li>Measure your room, windows and furniture and write the numbers in.</li>
            <li>Tape your paint chip or fabric samples onto the palette card.</li>
            <li>Take it shopping, or keep it next to you while you use our size calculators.</li>
          </ol>
          <a
            href="/printables/room-planner.pdf"
            download
            className="mt-4 inline-flex items-center gap-2 rounded-btn bg-ink px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-ink-2 transition-colors"
          >
            Download the PDF (free)
          </a>
          <p className="text-xs text-muted mt-2">Page 1: room measuring sheet. Page 2: color palette card.</p>
        </div>
      </div>
    </section>
  );
}

/** Outside pages that state the same measurement (checked by opening each page, 2026-12-23). No affiliate links here. */
export type GuideSource = { title: string; url: string; says: string };
export function GuideSources({ items }: { items: GuideSource[] }) {
  return (
    <>
      <h2 className="font-display text-2xl text-ink mt-12">Sources</h2>
      <ul className="mt-3 space-y-2 text-sm text-ink-2 list-disc pl-5 leading-relaxed">
        {items.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
              {s.title}
            </a>
            : {s.says}
          </li>
        ))}
      </ul>
    </>
  );
}

const GUIDES = [
  { href: "/room-planner/", label: "Plan your whole room" },
  { href: "/guides/rug-size/", label: "What size rug you need" },
  { href: "/guides/curtain-size/", label: "How high and wide to hang curtains" },
  { href: "/guides/hang-art/", label: "How high to hang art" },
  { href: "/guides/lighting/", label: "What size light fixture you need" },
  { href: "/guides/color-palette/", label: "How to pick a room color palette" },
  { href: "/fixes/", label: "Small fixes for common room problems" },
];

/** Links between the guides, so a reader (and a crawler) can go from one to the next */
export function GuideMore({ current }: { current: string }) {
  return (
    <nav aria-labelledby="more-guides" className="mt-12">
      <h2 id="more-guides" className="font-display text-2xl text-ink">More guides</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {GUIDES.filter((g) => g.href !== current).map((g) => (
          <li key={g.href}>
            <a href={g.href} className="block rounded-xl border border-line px-4 py-3 text-sm text-ink hover:border-muted transition-colors">
              {g.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function GuideDisclosure({ updated }: { updated: string }) {
  return (
    <>
    <PrintableCard />
    <p className="mt-12 rounded-2xl border border-line p-5 text-xs text-muted leading-relaxed">
      <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases. Room photos
      are AI-styled; the products in them are real Amazon listings. The measurements here are common design rules of
      thumb, so measure your own space before you buy. Updated {updated}.
    </p>
    </>
  );
}

export function GuideList({ title, items, figure }: { title: string; items: string[]; figure?: ReactNode }) {
  const list = (
    <ul className="space-y-2 text-ink-2 leading-relaxed list-disc pl-5">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
  return (
    <>
      <h2 className="font-display text-3xl text-ink mt-10">{title}</h2>
      {figure ? (
        // Diagram beside the list on wider screens, above it on phones (kept narrow so it never dominates)
        <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_240px] md:grid-cols-[1fr_270px] sm:items-start">
          <div className="max-w-[300px] w-full mx-auto sm:max-w-none sm:order-last">{figure}</div>
          {list}
        </div>
      ) : (
        <div className="mt-3">{list}</div>
      )}
    </>
  );
}
