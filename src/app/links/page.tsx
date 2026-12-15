import type { Metadata } from "next";
import roomsData from "@/data/rooms.json";
import { RoomCodeSearch } from "@/components/RoomCodeSearch";
import { EmailSignup } from "@/components/EmailSignup";
import { GIFT_GUIDES } from "@/lib/gifts";
import { SOCIAL_LINKS, roomCode } from "@/lib/site";
import { categoryLabel } from "@/lib/categories";
import { RoomImg } from "@/components/RoomImg";

export const metadata: Metadata = {
  title: "Links — Daily Decor Inspo",
  description: "Find any room from our videos by its code, the newest rooms, gift guides and all our social channels.",
  alternates: { canonical: "/links/" },
};

// The list is made for phones (bio links, ManyChat DMs). A desktop visitor (wide screen + mouse) goes to the
// full home page instead, query kept, so src/utm still set the Amazon channel tag and GA4 source there.
// Runs inline before the list paints; location.replace so Back does not loop. ?view=list forces the list.
const DESKTOP_REDIRECT = `(function(){try{var q=new URLSearchParams(location.search);if(q.get('view')==='list')return;
if(window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches){document.documentElement.style.visibility='hidden';
location.replace('/'+location.search+location.hash);}}catch(e){}})();`;

// Our own link-in-bio page (instead of Linktree): room code search first, because most visitors
// arrive from a video that says "room 04".
export default function LinksPage() {
  const newest = [...roomsData.rooms].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 4);
  return (
    <div className="max-w-md mx-auto px-4 py-10 space-y-8">
      <script dangerouslySetInnerHTML={{ __html: DESKTOP_REDIRECT }} />
      <header className="text-center">
        <h1 className="font-display text-3xl text-ink">Daily Decor Inspo</h1>
        <p className="mt-2 text-sm text-ink-2 leading-relaxed">
          Shop curated Amazon rooms piece by piece.
        </p>
      </header>

      <section aria-label="Find a room">
        <RoomCodeSearch />
      </section>

      <a
        href="/fixes/"
        className="flex items-center justify-between gap-3 rounded-2xl border border-accent bg-surface px-4 py-3.5 hover:bg-surface-2 transition-colors"
      >
        <span>
          <span className="block font-semibold text-ink">Renter &amp; small-space fixes</span>
          <span className="block text-xs text-ink-2 mt-0.5">No-drill, small kitchen and winter draft fixes</span>
        </span>
        <span aria-hidden="true" className="text-accent font-semibold">→</span>
      </a>

      <section aria-labelledby="newest">
        <h2 id="newest" className="text-sm font-semibold text-ink mb-3">Newest rooms</h2>
        <ul className="space-y-3">
          {newest.map((r) => (
            <li key={r.slug}>
              <a
                href={`/room/${r.slug}/`}
                className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-2.5 pr-4 hover:border-muted transition-colors"
              >
                <RoomImg src={r.roomImage} sizes="56px" alt="" loading="lazy" width={56} height={80} className="w-14 h-20 rounded-xl object-cover shrink-0" />
                <span className="min-w-0">
                  <span className="inline-block rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-ink-2">Room #{roomCode(r.slug)}</span>
                  <span className="block font-medium text-ink leading-snug mt-1">{r.title}</span>
                  <span className="block text-xs text-muted mt-0.5">{categoryLabel(r.category)}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label="Shortcuts" className="grid grid-cols-2 gap-2">
        {[
          { href: "/#rooms", label: `Browse all ${roomsData.rooms.length} rooms` },
          { href: "#planner", label: "Free room planner" },
          { href: "/#shop-by-piece", label: "Shop by piece" },
          { href: "/guides/", label: "Size guides" },
          { href: "/budget-finds/", label: "Budget finds" },
          { href: "/quiz/", label: "Find your room style" },
          { href: "/gift-quiz/", label: "Gift finder quiz" },
        ].map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="flex items-center justify-center text-center rounded-2xl border border-line bg-surface px-3 py-3 text-sm font-medium text-ink hover:border-muted transition-colors"
          >
            {l.label}
          </a>
        ))}
      </nav>

      {GIFT_GUIDES.length > 0 && (
        <a
          href="/gifts/"
          className="block text-center rounded-full bg-accent text-accent-ink py-3 font-semibold text-sm hover:bg-accent-hover transition-colors"
        >
          Gift guides
        </a>
      )}

      <section aria-labelledby="follow">
        <h2 id="follow" className="text-sm font-semibold text-ink mb-3">Follow us</h2>
        <div className="grid grid-cols-2 gap-2">
          {SOCIAL_LINKS.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="last:odd:col-span-2 text-center rounded-full border border-line bg-surface py-2.5 text-sm font-medium text-ink-2 hover:text-ink hover:border-muted transition-colors"
            >
              {s.name}
            </a>
          ))}
        </div>
      </section>

      <div id="planner" className="scroll-mt-20">
        <EmailSignup compact />
      </div>

      <p className="text-xs text-muted text-center leading-relaxed">
        <strong className="text-ink-2">#ad</strong> As an Amazon Associate, I earn from qualifying purchases.{" "}
        <a href="/disclosure/" className="underline underline-offset-2">Disclosure</a>
      </p>
    </div>
  );
}
