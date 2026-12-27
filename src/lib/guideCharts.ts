// Size charts of the guides as real picture files, for Google Images and for saving (2026-12-28). The drawings inside the
// guides are part of the page code, which an image search cannot list. Drawn by scripts/make-guide-charts.mjs from those
// same drawings: when a number changes in a guide, change it there and here, build, draw again, build again.
// File name and alt text use the words people search. rug-size gets its chart after the Jan 5, 2027 comparison.
/** `guide`: the guide that shows it, when the key is not that guide's own name (a second chart) */
export type GuideChartInfo = { src: string; width: number; height: number; alt: string; caption: string; guide?: string };
export const GUIDE_CHARTS: Record<string, GuideChartInfo> = {
  "hang-art": {
    src: "/images/guides/how-high-to-hang-art-chart.png",
    width: 1200,
    height: 1320,
    alt: "How high to hang art chart: center of the art 57 to 60 inches from the floor, art about two-thirds of the sofa width, 2 to 3 inches between gallery wall frames, mirror 6 to 10 inches above a console",
    caption: "How high to hang art, a gallery wall and a mirror, in one chart",
  },
  "curtain-size": {
    src: "/images/guides/how-to-hang-curtains-rod-size-chart.png",
    width: 1200,
    height: 1320,
    alt: "How to hang curtains chart: rod at least 4 inches above the window frame and 8 to 12 inches past it on each side, panels 1/2 inch above the floor and together about twice as wide as the rod",
    caption: "Curtain rod height and width, panel length and fullness, in one chart",
  },
  lighting: {
    src: "/images/guides/what-size-light-fixture-chart.png",
    width: 1200,
    height: 1320,
    alt: "What size light fixture chart: room length plus width in feet gives the fixture width in inches, a pendant 30 to 36 inches above a dining table, island pendants at least 6 inches in from each end, three layers of light",
    caption: "Ceiling light size and hanging heights, in one chart",
  },
  "vanity-light": {
    guide: "lighting",
    src: "/images/guides/what-size-light-for-60-inch-vanity-chart.png",
    width: 1200,
    height: 1880,
    alt: "What size light for a 60 inch vanity: 38 to 52 inches wide over one mirror, or two lights of 17 to 23 inches over two mirrors. For a 36 inch vanity 20 to 29 inches, 42 inch 24 to 34 inches, 48 inch 28 to 40 inches",
    caption: "Bathroom vanity light width for 36, 42, 48 and 60 inch vanities",
  },
};
