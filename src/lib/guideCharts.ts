// Size charts of the guides as real picture files, for Google Images and for saving (2026-12-28). The drawings inside the
// guides are part of the page code, which an image search cannot list. Drawn by scripts/make-guide-charts.mjs from those
// same drawings: when a number changes in a guide, change it there and here, build, draw again, build again.
// File name and alt text use the words people search. rug-size gets its chart after the Jan 5, 2027 comparison.
export type GuideChartInfo = { src: string; width: number; height: number; alt: string; caption: string };
export const GUIDE_CHARTS: Record<string, GuideChartInfo> = {
  "hang-art": {
    src: "/images/guides/how-high-to-hang-art-chart.png",
    width: 1200,
    height: 1320,
    alt: "How high to hang art chart: center of the art 57 to 60 inches from the floor, art about two-thirds of the sofa width, 2 to 3 inches between gallery wall frames, mirror 6 to 10 inches above a console",
    caption: "How high to hang art, a gallery wall and a mirror, in one chart",
  },
};
