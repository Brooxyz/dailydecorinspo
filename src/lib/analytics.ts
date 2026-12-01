// Tiny GA4 helper for client components: sends an event when gtag is on the page (src/components/GoogleAnalytics.tsx).
export function track(event: string, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === "undefined") return;
  const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  if (g) g("event", event, params);
}
