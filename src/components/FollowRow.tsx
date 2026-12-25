import { SOCIALS } from "@/components/SocialIcons";

/** Small follow row at the very end of the home page and the room pages, after everything there is to shop */
export function FollowRow() {
  const [first, ...rest] = SOCIALS; // Pinterest leads
  return (
    <section aria-label="Follow Daily Decor Inspo" className="max-w-6xl page-wrap mx-auto px-4">
      <div className="border-t border-line pt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <p className="font-display text-xl text-ink">See our new rooms where you already scroll.</p>
        <a href={first.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 min-h-11 px-5 rounded-btn border border-ink font-semibold text-ink hover:bg-surface-2 transition-colors">
          <first.Icon />
          Follow on {first.name}
        </a>
        <ul className="flex flex-wrap gap-x-5">
          {rest.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-11 text-sm text-ink-2 hover:text-ink hover:underline underline-offset-4">
                <s.Icon />
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
