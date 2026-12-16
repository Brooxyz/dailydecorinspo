// Page titles in the AI-search style (reports-private/ai-search/2026-12-16-chatgpt-5-prompts.md): the shopper's own
// words + a count + the year, e.g. "Small Kitchen Storage Fixes (2026): 5 Amazon Finds That Add Space".
// `{year}` is the build year (every deploy rebuilds, so the year rolls over with the first build in January);
// `{count}` and `{label}` come from the page so they stay right when items are added (gift_sync.py).
export const BUILD_YEAR = new Date().getFullYear();

export function fillTitle(t: string, vars: { count?: number; label?: string } = {}): string {
  return t
    .replaceAll("{year}", String(BUILD_YEAR))
    .replaceAll("{count}", String(vars.count ?? ""))
    .replaceAll("{label}", vars.label ?? "");
}
