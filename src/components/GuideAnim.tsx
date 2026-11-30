"use client";

// Playful guide-card icons and self-drawing guide diagrams.
// - Icons rest in their finished state (tape out, curtains open, lamp on), so without JS or with
//   reduced motion they still read well. The animation plays from the start to that state:
//   on hover (desktop) and once when the card scrolls into view (phones have no hover).
// - Diagrams: pieces appear one after another the first time the figure scrolls into view.
// prefers-reduced-motion: nothing moves (globals.css also shortens every animation).
import { useEffect, useRef, type ReactNode } from "react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Restart the CSS animations inside el by toggling the ga-play class */
function play(el: HTMLElement | null) {
  if (!el || reduced()) return;
  el.classList.remove("ga-play");
  void el.offsetWidth; // reflow so the same animation can start again
  el.classList.add("ga-play");
}

/** Plays once when at least half of el is visible */
function useOnceInView(ref: React.RefObject<HTMLElement | null>, onView: () => void, threshold = 0.5) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          onView();
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, onView, threshold]);
}

export function AnimatedGuideCard({ href, className, children, delay = 0 }: { href: string; className?: string; children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useOnceInView(ref, () => window.setTimeout(() => play(ref.current), delay));
  return (
    <a ref={ref} href={href} className={className} onMouseEnter={() => play(ref.current)}>
      {children}
    </a>
  );
}

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Small animated icon per guide; finished state is the resting state */
export function GuideIcon({ slug }: { slug: string }) {
  const box = { viewBox: "0 0 64 40", className: "ga h-10 w-16 text-accent shrink-0", "aria-hidden": true } as const;
  switch (slug) {
    case "rug-size": // tape measure unrolls
      return (
        <svg {...box}>
          <g className="ga-tape">
            <rect x={14} y={22} width={46} height={9} rx={1.5} fill="currentColor" fillOpacity={0.18} stroke="currentColor" strokeWidth={1.6} />
            {[20, 26, 32, 38, 44, 50, 56].map((x, i) => (
              <line key={x} x1={x} y1={22} x2={x} y2={i % 2 ? 26 : 28} stroke="currentColor" strokeWidth={1.4} />
            ))}
          </g>
          <g className="ga-case">
            <circle cx={12} cy={22} r={10} {...S} fill="var(--surface)" />
            <circle cx={12} cy={22} r={3} fill="currentColor" />
          </g>
        </svg>
      );
    case "curtain-size": // curtains open
      return (
        <svg {...box}>
          <line x1={6} y1={6} x2={58} y2={6} {...S} strokeWidth={3} />
          <rect x={22} y={10} width={20} height={24} rx={1.5} {...S} strokeWidth={1.6} />
          <path className="ga-left" d="M8 7 h12 v29 q-6 2 -12 0 z" fill="currentColor" fillOpacity={0.25} stroke="currentColor" strokeWidth={1.6} />
          <path className="ga-right" d="M44 7 h12 v29 q-6 2 -12 0 z" fill="currentColor" fillOpacity={0.25} stroke="currentColor" strokeWidth={1.6} />
        </svg>
      );
    case "hang-art": // frame swings, then hangs straight
      return (
        <svg {...box}>
          <circle cx={32} cy={4} r={1.8} fill="currentColor" />
          <g className="ga-frame">
            <path d="M32 4 L20 14 M32 4 L44 14" {...S} strokeWidth={1.4} />
            <rect x={16} y={14} width={32} height={22} rx={1.5} {...S} />
            <path d="M21 31 l7 -8 5 5 4 -4 6 7" {...S} strokeWidth={1.6} />
          </g>
        </svg>
      );
    case "lighting": // lamp switches on
      return (
        <svg {...box}>
          <line x1={32} y1={0} x2={32} y2={10} {...S} strokeWidth={1.6} />
          <path d="M20 22 L25 10 H39 L44 22 Z" {...S} fill="var(--surface)" />
          <ellipse className="ga-glow" cx={32} cy={29} rx={13} ry={5} fill="currentColor" fillOpacity={0.35} />
          <g className="ga-rays" {...S} strokeWidth={1.6}>
            <line x1={16} y1={30} x2={11} y2={34} />
            <line x1={32} y1={33} x2={32} y2={39} />
            <line x1={48} y1={30} x2={53} y2={34} />
          </g>
        </svg>
      );
    case "color-palette": // swatches fill one by one
      return (
        <svg {...box}>
          {[
            ["#ece2d2", 8],
            ["#c39a74", 22],
            ["#6b7d5f", 36],
            ["#4a3a30", 50],
          ].map(([c, x], i) => (
            <rect key={c} className={`ga-sw ga-sw${i + 1}`} x={x as number} y={8} width={10} height={26} rx={2.5} fill={c as string} stroke="var(--line)" strokeWidth={1} />
          ))}
        </svg>
      );
    default:
      return null;
  }
}

/** Wraps a guide diagram; its pieces appear in order the first time it scrolls into view */
export function DrawIn({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!reduced() && ref.current) ref.current.dataset.anim = "wait";
  }, []);
  useOnceInView(ref, () => {
    if (ref.current && ref.current.dataset.anim === "wait") ref.current.dataset.anim = "go";
  }, 0.35);
  return <div ref={ref}>{children}</div>;
}
