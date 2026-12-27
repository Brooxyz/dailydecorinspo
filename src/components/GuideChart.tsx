import { GUIDE_CHARTS } from "@/lib/guideCharts";

/** The guide's size chart as a picture that can be opened, saved and found in image search */
export function GuideChart({ slug }: { slug: string }) {
  const c = GUIDE_CHARTS[slug];
  return (
    <figure className="mt-10">
      <a href={c.src} aria-label={`Open the chart in full size: ${c.caption}`} className="block max-w-xl">
        <img src={c.src} width={c.width} height={c.height} alt={c.alt} loading="lazy" className="w-full h-auto border border-line" />
      </a>
      <figcaption className="mt-2 text-sm text-ink-2">{c.caption}</figcaption>
    </figure>
  );
}
