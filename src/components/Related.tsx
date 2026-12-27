import { RELATED, linkParts } from "@/lib/related";

/** One line of text with links to the next useful pages (texts in src/lib/related.ts) */
export function Related({ path, line = path ? RELATED[path] : undefined, className = "mt-10 max-w-2xl text-ink-2 leading-relaxed" }: { path?: string; line?: string; className?: string }) {
  if (!line) return null;
  return (
    <p className={className}>
      {linkParts(line).map((s, i) =>
        typeof s === "string" ? s : <a key={i} href={s.href} className="underline underline-offset-2 text-ink">{s.label}</a>,
      )}
    </p>
  );
}
