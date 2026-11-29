import roomsData from "@/data/rooms.json";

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
            <img
              src={room.roomImage}
              alt={room.title}
              loading="lazy"
              className="w-full aspect-[2/3] object-cover rounded-xl border border-line group-hover:opacity-90 transition-opacity"
            />
            <span className="block text-sm font-semibold text-ink mt-2 leading-snug">{room.title}</span>
            <span className="block text-xs text-muted mt-0.5 leading-snug">
              {item!.name} · {item!.priceRange}
            </span>
          </a>
        ))}
      </div>
    </>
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
    <a
      href="/printables/room-planner.pdf"
      download
      className="mt-10 flex items-center gap-4 rounded-2xl border border-line bg-surface-2 p-5 hover:border-muted transition-colors"
    >
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-accent">
        <path d="M6 2h9l5 5v15H6z" />
        <path d="M14 2v6h6M9 13h8M9 17h6" />
      </svg>
      <span>
        <span className="block font-semibold text-ink">Free printable: room measuring sheet + palette card</span>
        <span className="block text-sm text-ink-2 mt-0.5">Two pages (PDF, US Letter). Fill in your room, tape in your swatches, take it shopping.</span>
      </span>
    </a>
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

export function GuideList({ title, items }: { title: string; items: string[] }) {
  return (
    <>
      <h2 className="font-display text-3xl text-ink mt-10">{title}</h2>
      <ul className="mt-3 space-y-2 text-ink-2 leading-relaxed list-disc pl-5">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </>
  );
}
