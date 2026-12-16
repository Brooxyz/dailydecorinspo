import { SITE_URL } from "@/lib/site";

/** "Save to Pinterest" button for a size guide's chart or diagram. Uses the guide's own pin image
 *  (public/images/guides/*-pin.jpg) and its canonical URL. Plain link, no JS needed. */
export function GuidePin({ path, image, title, description }: { path: string; image: string; title: string; description: string }) {
  const href =
    "https://pinterest.com/pin/create/button/?url=" +
    encodeURIComponent(`${SITE_URL}${path}?utm_source=pinterest&utm_medium=save_button`) +
    "&media=" +
    encodeURIComponent(`${SITE_URL}${image}`) +
    "&description=" +
    encodeURIComponent(`${title}: ${description} #ad As an Amazon Associate, I earn from qualifying purchases.`);
  return (
    <p className="mt-4">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-2 hover:text-ink hover:border-muted transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.5 2 2 6.5 2 12c0 4.2 2.6 7.8 6.3 9.3-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.7 1.3 1.4 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.9 0-2.6-1.8-4.4-4.5-4.4-3 0-4.8 2.3-4.8 4.6 0 .9.4 1.9.8 2.4.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.3-.6-2.2-2.6-2.2-4.2 0-3.4 2.5-6.6 7.2-6.6 3.8 0 6.7 2.7 6.7 6.3 0 3.8-2.4 6.8-5.7 6.8-1.1 0-2.2-.6-2.5-1.3l-.7 2.6c-.2 1-.9 2.2-1.4 2.9 1 .3 2.1.5 3.3.5 5.5 0 10-4.5 10-10S17.5 2 12 2z" />
        </svg>
        Save this chart to Pinterest
      </a>
    </p>
  );
}
