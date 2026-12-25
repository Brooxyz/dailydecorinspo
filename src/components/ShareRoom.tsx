"use client";

import { useState } from "react";

/** Two small share buttons under the room title: save the room to a Pinterest board, or copy the
 *  short /r/NN link to send to a partner or roommate. */
export function ShareRoom({ pageUrl, imageUrl, title, shortUrl, copyLabel = "Copy room link", className = "mt-4 flex flex-wrap items-center gap-2" }: { pageUrl: string; imageUrl: string; title: string; shortUrl: string; copyLabel?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const pinUrl =
    "https://pinterest.com/pin/create/button/?url=" +
    encodeURIComponent(`${pageUrl}?utm_source=pinterest&utm_medium=save_button`) +
    "&media=" +
    encodeURIComponent(imageUrl) +
    "&description=" +
    encodeURIComponent(title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
    } catch {
      // older browsers: a hidden textarea does the same job
      const t = document.createElement("textarea");
      t.value = shortUrl;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const btn =
    "inline-flex items-center gap-1.5 rounded-btn border border-line bg-surface px-4 min-h-11 text-sm font-semibold text-ink hover:text-ink hover:border-muted transition-colors";
  return (
    <div className={className}>
      <a href={pinUrl} target="_blank" rel="noopener noreferrer" className={btn}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.5 2 2 6.5 2 12c0 4.2 2.6 7.8 6.3 9.3-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.7 1.3 1.4 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.9 0-2.6-1.8-4.4-4.5-4.4-3 0-4.8 2.3-4.8 4.6 0 .9.4 1.9.8 2.4.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.3-.6-2.2-2.6-2.2-4.2 0-3.4 2.5-6.6 7.2-6.6 3.8 0 6.7 2.7 6.7 6.3 0 3.8-2.4 6.8-5.7 6.8-1.1 0-2.2-.6-2.5-1.3l-.7 2.6c-.2 1-.9 2.2-1.4 2.9 1 .3 2.1.5 3.3.5 5.5 0 10-4.5 10-10S17.5 2 12 2z" />
        </svg>
        Save to Pinterest
      </a>
      <button type="button" onClick={copy} className={btn} aria-live="polite">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
          <path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
        </svg>
        {copied ? "Copied! Share with your partner or roommate" : copyLabel}
      </button>
    </div>
  );
}
